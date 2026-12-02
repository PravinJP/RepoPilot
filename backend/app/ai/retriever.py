from google import genai
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings

client = genai.Client(api_key=settings.gemini_api_key)


def retrieve_relevant_chunks(db: Session, repository_id: int, question: str, top_k: int = 5) -> list[dict]:
    """
    Takes a user question, embeds it, and finds the top_k most similar code chunks.
    """
    
    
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

    
    query = text("""
        SELECT 
            c.file_path, 
            c.symbol_name, 
            c.line_start, 
            c.line_end, 
            c.content,
            (e.embedding <=> CAST(:query_vector AS vector)) AS distance
        FROM code_chunks c
        JOIN embeddings e ON c.id = e.chunk_id
        WHERE c.repository_id = :repo_id
        AND LENGTH(c.content) > 50
        AND c.symbol_name != ''
        ORDER BY distance ASC
        LIMIT :top_k
    """)

    
    vector_str = f"[{','.join(str(v) for v in query_vector)}]"
    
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