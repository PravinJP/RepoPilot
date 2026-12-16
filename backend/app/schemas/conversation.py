from pydantic import BaseModel
from datetime import datetime

class MessageOut(BaseModel):
    id: int
    role: str
    content: str
    sources: list | None = None
    created_at: datetime
    model_config = {"from_attributes": True}

class ConversationOut(BaseModel):
    id: int
    title: str
    repo_id: int
    created_at: datetime
    model_config = {"from_attributes": True}

class SaveMessageRequest(BaseModel):
    content: str
    role: str
    sources: list | None = None