from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.conversation import ConversationOut, MessageOut, SaveMessageRequest
from app.services.conversation_service import ConversationService

router = APIRouter(prefix="/conversations", tags=["conversations"])

@router.get("", response_model=list[ConversationOut])
def get_conversations(
    repo_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user:
        return []  # Guests don't have saved history
    service = ConversationService(db)
    return service.get_user_history(current_user, repo_id)

@router.post("")
def create_conversation(
    repo_id: int,
    title: str = "New Chat",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="Login required to save chats")
    service = ConversationService(db)
    conv = service.create_new_chat(current_user, repo_id, title)
    return conv

@router.get("/{conv_id}/messages", response_model=list[MessageOut])
def get_messages(
    conv_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    service = ConversationService(db)
    return service.repo.get_messages(conv_id)

@router.post("/{conv_id}/messages")
def save_message(
    conv_id: int,
    req: SaveMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="Login required to save chats")
    service = ConversationService(db)
    service.add_message(conv_id, req.role, req.content, req.sources)
    return {"status": "saved"}