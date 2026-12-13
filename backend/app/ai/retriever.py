from google import genai
from sqlalchemy import text, or_
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.code_chunk import CodeChunk
from app.models.embedding import Embedding

client = genai.Client(api_key=settings.gemini_api_key)

def retrieve_relevant_chunks(db: Session, repository_id: int, question: str, top_k: int = 5) -> list[dict]:
    # 1. Vector Search
    try:
        response = client.models.embed_content(
            model="gemini-embedding-2",
            contents=question,
            config={
                "task_type": "RETRIEVAL_QUERY",
                "output_dimensionality": 768
            }
        )
        query_vector = response.embeddings[0].values
    except Exception as e:
        raise RuntimeError(f"Failed to embed question: {e}")

    # Extract keywords from the question (simple approach)
    # Remove common words like "what", "is", "the", "how", etc.
    stop_words = {"what", "is", "the", "how", "does", "where", "are", "in", "to", "a", "an", "of", "for", "and", "or"}
    keywords = [w.strip("?,.!") for w in question.lower().split() if w.lower() not in stop_words and len(w) > 2]

    # 2. Execute Hybrid Query
    # We use pgvector for the semantic part, and a simple ILIKE for the keyword part.
    # We combine them by taking the union and sorting by distance.
    
    vector_str = f"[{','.join(str(v) for v in query_vector)}]"
    
    # If we have keywords, we search for them. Otherwise, just vector search.
    if keywords:
        # Build a dynamic OR clause for keywords
        keyword_conditions = " OR ".join([f"c.content ILIKE '%{kw}%'" for kw in keywords])
        keyword_sql = f"OR ({keyword_conditions})"
    else:
        keyword_sql = ""

    query = text(f"""
        SELECT DISTINCT
            c.file_path, 
            c.symbol_name, 
            c.line_start, 
            c.line_end, 
            c.content,
            (e.embedding <=> CAST(:query_vector AS vector)) AS distance
        FROM code_chunks c
        JOIN embeddings e ON c.id = e.chunk_id
        WHERE c.repository_id = :repo_id
        AND (
            (e.embedding <=> CAST(:query_vector AS vector)) < 0.5
            {keyword_sql}
        )
        ORDER BY distance ASC
        LIMIT :top_k
    """)

    results = db.execute(
        query,
        {
            "query_vector": vector_str,
            "repo_id": repository_id,
            "top_k": top_k
        }
    ).fetchall()

    return [
        {
            "file_path": row.file_path,
            "symbol_name": row.symbol_name,
            "line_start": row.line_start,
            "line_end": row.line_end,
            "content": row.content,
            "distance": float(row.distance)
        }
        for row in results
    ]