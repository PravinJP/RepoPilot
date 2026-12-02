from app.core.database import SessionLocal, engine
from app.models import Base
from app.ai.embedder import embed_all_chunks


print("Creating tables...")
Base.metadata.create_all(bind=engine)


db = SessionLocal()
try:
    
    REPO_ID = 4
    embed_all_chunks(db, REPO_ID)
finally:
    db.close()