from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.generator import generate_answer
from app.ai.retriever import retrieve_relevant_chunks
from app.core.database import get_db
from app.schemas.repository import QueryRequest, RepositoryCreateRequest, RepositoryResponse
from app.services.repository_service import RepositoryService

router = APIRouter(prefix="/repos", tags=["repositories"])


@router.post("", response_model=RepositoryResponse)
def create_repository(
    request: RepositoryCreateRequest,
    db: Session = Depends(get_db),
):
    try:
        service = RepositoryService(db)
        result = service.ingest_from_url(request.url)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{repo_id}/query")
def query_repository(repo_id: int, request: QueryRequest, db: Session = Depends(get_db)):
    try:
        chunks = retrieve_relevant_chunks(db, repo_id, request.question, top_k=5)
        answer = generate_answer(request.question, chunks)
        return {
            "question": request.question,
            "answer": answer,
            "sources": [
                {
                    "file": c["file_path"],
                    "lines": f"{c['line_start']}-{c['line_end']}",
                    "content": c["content"],    # <--- ADD THIS
                    "distance": c["distance"]   # <--- ADD THIS
                } for c in chunks
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))