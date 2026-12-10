
import uuid
from datetime import datetime, timedelta, timezone
from uuid import UUID

import hashlib
import secrets

import jwt
from pwdlib import PasswordHash

from app.core.config import settings


password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str,
) -> bool:
    return password_hash.verify(plain_password, hashed_password)


def create_access_token(
    user_id: UUID,
) -> tuple[str, str, datetime]:
    """Generate a JWT and return its token ID and expiration."""
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    token_jti = str(uuid.uuid4())

    payload = {
        "sub": str(user_id),
        "jti": token_jti,
        "exp": expires_at,
        "type": "access",
    }

    token = jwt.encode(
        payload,
        settings.AUTH_SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )

    return token, token_jti, expires_at


def decode_access_token(token: str) -> dict:
    """Decode and validate a JWT access token."""
    return jwt.decode(
        token,
        settings.AUTH_SECRET_KEY,
        algorithms=[settings.ALGORITHM],
    )

def generate_password_reset_token() -> str:
    return secrets.token_urlsafe(32)


def hash_reset_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()



def generate_email_verification_token() -> str:
    return secrets.token_urlsafe(32)


def hash_email_verification_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
