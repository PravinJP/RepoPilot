import time
from google import genai
from google.genai import types
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.code_chunk import CodeChunk
from app.models.embedding import Embedding


client = genai.Client(api_key=settings.gemini_api_key)

def embed_all_chunks(db: Session, repository_id: int):
    
    chunks = db.query(CodeChunk).filter(CodeChunk.repository_id == repository_id).all()
    print(f"Found {len(chunks)} chunks to embed.")
    
    
    for i, chunk in enumerate(chunks):
        
        
        text_to_embed = f"File: {chunk.file_path}\nSymbol: {chunk.symbol_name}\nCode:\n{chunk.content}"
        
        try:
            
            response = client.models.embed_content(
                model="gemini-embedding-2",
                contents=text_to_embed,
                config={
                    "task_type": "RETRIEVAL_DOCUMENT",
                    "output_dimensionality": 768
                }
            )
            
            
            vector = response.embeddings[0].values
            
            
            db_embedding = Embedding(
                chunk_id=chunk.id,
                embedding=vector,
                model_name="gemini-embedding-2"
            )
            db.add(db_embedding)
            
            
            if (i + 1) % 10 == 0:
                db.commit()
                print(f"Embedded {i + 1}/{len(chunks)} chunks...")
                time.sleep(1) 
                
        except Exception as e:
            print(f"Failed to embed chunk {chunk.id}: {e}")
            db.rollback()
            time.sleep(2) 

    
    db.commit()
    print("Finished embedding all chunks!")