from sqlalchemy.orm import Session
from app.models.conversation import Conversation, Message
from app.models.user import User

class ConversationRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_conversation(self, user_id: int, repo_id: int, title: str) -> Conversation:
        conv = Conversation(user_id=user_id, repo_id=repo_id, title=title)
        self.db.add(conv)
        self.db.commit()
        self.db.refresh(conv)
        return conv

    def add_message(self, conv_id: int, role: str, content: str, sources: list = None) -> Message:
        msg = Message(conversation_id=conv_id, role=role, content=content, sources=sources)
        self.db.add(msg)
        self.db.commit()
        return msg

    def get_conversations(self, user_id: int, repo_id: int) -> list[Conversation]:
        return self.db.query(Conversation).filter_by(user_id=user_id, repo_id=repo_id).all()

    def get_messages(self, conv_id: int) -> list[Message]:
        return self.db.query(Message).filter_by(conversation_id=conv_id).order_by(Message.created_at.asc()).all()