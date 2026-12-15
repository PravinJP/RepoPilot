from app.core.database import SessionLocal
from app.ai.embedder import embed_all_chunks
from app.models.repository import Repository
from app.models.embedding import Embedding
from app.models.code_chunk import CodeChunk

db = SessionLocal()

REPO_IDS = [7]  

for repo_id in REPO_IDS:
    repo = db.query(Repository).filter(Repository.id == repo_id).first()
    if not repo:
        print(f"Repo {repo_id} not found")
        continue

    chunk_ids = [c.id for c in db.query(CodeChunk.id).filter(CodeChunk.repository_id == repo_id).all()]
    existing = db.query(Embedding).filter(Embedding.chunk_id.in_(chunk_ids)).count()
    if existing > 0:
        print(f"Repo {repo_id} already has {existing} embeddings, skipping.")
        continue

    print(f"Re-embedding repo {repo_id}: {repo.url}")
    embed_all_chunks(db, repo_id)

db.close()
print("Done.")