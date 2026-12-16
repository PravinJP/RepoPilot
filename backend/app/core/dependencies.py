from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User

# This line tells Swagger to show the green "Authorize" padlock button
security = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
) -> User | None:
    """
    Returns User if a valid Bearer token is provided, else None (Guest mode).
    HTTPBearer automatically strips the 'Bearer ' prefix for us.
    """
    if credentials is None:
        return None

    token = credentials.credentials  # This is the token without "Bearer "
    payload = decode_access_token(token)
    if not payload:
        return None

    user_id = int(payload.get("sub"))
    return db.get(User, user_id)