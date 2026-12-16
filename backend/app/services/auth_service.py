from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.repositories.user_repository import UserRepository
import secrets
from datetime import datetime, timedelta, timezone

from app.core.email_client import send_password_reset_email
from app.core.security import hash_password, verify_password


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repo = UserRepository(db)

    def signup(self, email: str, password: str) -> dict:
        existing = self.user_repo.get_by_email(email)
        if existing:
            raise ValueError("An account with this email already exists")

        hashed = hash_password(password)
        user = self.user_repo.create(email, hashed)

        token = create_access_token(user.id, user.email)
        return {
            "access_token": token,
            "token_type": "bearer",
            "email": user.email,
            "user_id": user.id,
        }

    def login(self, email: str, password: str) -> dict:
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise ValueError("Invalid email or password")

        token = create_access_token(user.id, user.email)
        return {
            "access_token": token,
            "token_type": "bearer",
            "email": user.email,
            "user_id": user.id,
        }

    def forgot_password(self, email: str) -> dict:
        """Generate reset token and send email. Always returns success (no enumeration)."""
        user = self.user_repo.get_by_email(email)

        if user:
            token = secrets.token_urlsafe(32)
            user.reset_token = token
            user.reset_expires = datetime.now(timezone.utc) + timedelta(hours=1)
            self.db.commit()

            send_password_reset_email(user.email, token)

        
        return {"message": "If that email is registered, a reset link has been sent."}
    def reset_password(self, token: str, new_password: str) -> dict:
        """Validate token and set new password."""
        user = self.db.query(User).filter(User.reset_token == token).first()

        if not user:
            raise ValueError("Invalid or expired reset token")

        expires = user.reset_expires
        if expires.tzinfo is None:
            expires = expires.replace(tzinfo=timezone.utc)

        if datetime.now(timezone.utc) > expires:
            raise ValueError("Reset token has expired")

        user.hashed_password = hash_password(new_password)
        user.reset_token = None
        user.reset_expires = None
        self.db.commit()

        return {"message": "Password reset successful. You can now log in."}