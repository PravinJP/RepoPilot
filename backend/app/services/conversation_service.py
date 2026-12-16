from sqlalchemy.orm import Session
from app.repositories.conversation_repository import ConversationRepository
from app.models.user import User

class ConversationService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ConversationRepository(db)

    def create_new_chat(self, user: User, repo_id: int, title: str):
        return self.repo.create_conversation(user.id, repo_id, title)

    def add_message(self, conv_id: int, role: str, content: str, sources: list = None):
        return self.repo.add_message(conv_id, role, content, sources)

    def get_user_history(self, user: User, repo_id: int):
        convs = self.repo.get_conversations(user.id, repo_id)
        # You can enrich this with messages if needed
        return convs