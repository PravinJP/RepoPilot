from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.ai.retriever import retrieve_relevant_chunks
from app.schemas.repository import QueryRequest

from app.core.database import get_db
from app.schemas.repository import RepositoryCreateRequest, RepositoryResponse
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
        return {"question": request.question, "results": chunks}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))