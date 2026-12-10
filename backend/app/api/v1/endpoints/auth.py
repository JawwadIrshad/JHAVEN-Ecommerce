
from datetime import datetime, timezone, timedelta
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import InvalidTokenError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy import update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    create_access_token,
    decode_access_token,
    generate_password_reset_token,
    hash_reset_token,
    hash_password,
    verify_password,
    generate_email_verification_token,
    hash_email_verification_token,
)

from app.models.password_reset_token import PasswordResetToken
from app.models.email_verification_token import EmailVerificationToken
from app.schemas.auth import PasswordResetRequest
from app.db.session import get_db
from app.models.user import User
from app.models.user_session import UserSession
from app.schemas.auth import (
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    UserResponse,
    ProfileUpdateRequest,
    ChangePasswordRequest,
    PasswordResetRequest,
    PasswordResetConfirmRequest,
    EmailVerificationRequest,
    EmailVerificationConfirmRequest,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

bearer_scheme = HTTPBearer()


async def create_user_session(
    user: User,
    db: AsyncSession,
) -> AuthResponse:
    token, token_jti, expires_at = create_access_token(user.id)

    session = UserSession(
        user_id=user.id,
        token_jti=token_jti,
        expires_at=expires_at,
    )

    db.add(session)

    return AuthResponse(
        access_token=token,
        user=user,
    )


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    user_data: RegisterRequest,
    db: AsyncSession = Depends(get_db),
):
    email = str(user_data.email).lower()

    existing_user = await db.execute(
        select(User).where(User.email == email)
    )

    if existing_user.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        phone=user_data.phone,
        hashed_password=hash_password(user_data.password),
    )

    db.add(user)

    try:
        await db.flush()

        # Generate an email verification token
        now = datetime.now(timezone.utc)
        raw_token = generate_email_verification_token()

        verification_token = EmailVerificationToken(
            user_id=user.id,
            token_hash=hash_email_verification_token(raw_token),
            expires_at=now + timedelta(hours=24),
        )

        db.add(verification_token)

        # Preserve the existing registration session behavior for now
        auth_response = await create_user_session(user, db)

        await db.commit()

    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or phone number is already registered.",
        )

    return auth_response


@router.post("/login", response_model=AuthResponse)
async def login(
    credentials: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    email = str(credentials.email).lower()

    result = await db.execute(
        select(User).where(User.email == email)
    )

    user = result.scalar_one_or_none()

    if user is None or not verify_password(
        credentials.password,
        user.hashed_password,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive.",
        )

    auth_response = await create_user_session(user, db)

    await db.commit()

    return auth_response


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    try:
        payload = decode_access_token(credentials.credentials)

        user_id = UUID(payload["sub"])
        token_jti = payload["jti"]

        if payload.get("type") != "access":
            raise ValueError("Invalid token type")

    except (InvalidTokenError, ValueError, KeyError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    result = await db.execute(
        select(UserSession).where(
            UserSession.token_jti == token_jti,
            UserSession.user_id == user_id,
            UserSession.revoked_at.is_(None),
            UserSession.expires_at > datetime.now(timezone.utc),
        )
    )

    session = result.scalar_one_or_none()

    if session is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or revoked. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    result = await db.execute(
        select(User).where(User.id == user_id)
    )

    user = result.scalar_one_or_none()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or inactive.",
        )

    return user


@router.get("/me", response_model=UserResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    return current_user


@router.patch("/me", response_model=UserResponse)
async def update_my_profile(
    profile_data: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    updates = profile_data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No profile information provided.",
        )

    for field, value in updates.items():
        if isinstance(value, str):
            value = value.strip()

        if field == "full_name" and value == "":
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Full name cannot be empty.",
            )

        if field == "phone" and value == "":
            value = None

        setattr(current_user, field, value)

    try:
        await db.commit()
        await db.refresh(current_user)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This phone number is already registered.",
        )

    return current_user


@router.post("/change-password")
async def change_password(
    password_data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not verify_password(
        password_data.current_password,
        current_user.hashed_password,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )

    if verify_password(
        password_data.new_password,
        current_user.hashed_password,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from the current password.",
        )

    current_user.hashed_password = hash_password(
        password_data.new_password
    )

    # Revoke all active sessions for security.
    await db.execute(
        update(UserSession)
        .where(
            UserSession.user_id == current_user.id,
            UserSession.revoked_at.is_(None),
        )
        .values(revoked_at=datetime.now(timezone.utc))
    )

    await db.commit()

    return {
        "message": "Password changed successfully. Please log in again."
    }

    
@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def logout(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    payload = decode_access_token(credentials.credentials)
    token_jti = payload["jti"]

    result = await db.execute(
        select(UserSession).where(
            UserSession.token_jti == token_jti,
            UserSession.user_id == current_user.id,
            UserSession.revoked_at.is_(None),
        )
    )

    session = result.scalar_one_or_none()

    if session is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session is already revoked or unavailable.",
        )

    session.revoked_at = datetime.now(timezone.utc)
    await db.commit()


@router.post("/forgot-password")
async def forgot_password(
    request: PasswordResetRequest,
    db: AsyncSession = Depends(get_db),
):
    email = str(request.email).lower()

    result = await db.execute(
        select(User).where(User.email == email)
    )
    user = result.scalar_one_or_none()

    # Use the same response whether the email exists or not.
    response = {
        "message": "If an account exists with this email, password reset instructions will be sent."
    }

    if user is None or not user.is_active:
        return response

    # Invalidate previous unused reset tokens.
    await db.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=datetime.now(timezone.utc))
    )

    raw_token = generate_password_reset_token()

    reset_record = PasswordResetToken(
        user_id=user.id,
        token_hash=hash_reset_token(raw_token),
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=30),
    )

    db.add(reset_record)
    await db.commit()

    # TEMPORARY DEVELOPMENT ONLY.
    # Remove this before production.
    response["development_token"] = raw_token

    return response



@router.post("/reset-password")
async def reset_password(
    request: PasswordResetConfirmRequest,
    db: AsyncSession = Depends(get_db),
):
    token_hash = hash_reset_token(request.token)

    result = await db.execute(
        select(PasswordResetToken).where(
            PasswordResetToken.token_hash == token_hash,
            PasswordResetToken.used_at.is_(None),
            PasswordResetToken.expires_at > datetime.now(timezone.utc),
        )
    )

    reset_record = result.scalar_one_or_none()

    if reset_record is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid, expired, or already used reset token.",
        )

    result = await db.execute(
        select(User).where(User.id == reset_record.user_id)
    )
    user = result.scalar_one_or_none()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password reset is unavailable for this account.",
        )

    user.hashed_password = hash_password(request.new_password)

    now = datetime.now(timezone.utc)

    reset_record.used_at = now

    # Invalidate every other outstanding reset token for this user.
    await db.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.id != reset_record.id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=now)
    )

    # Revoke all active login sessions.
    await db.execute(
        update(UserSession)
        .where(
            UserSession.user_id == user.id,
            UserSession.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )

    await db.commit()

    return {
        "message": "Password reset successfully. Please log in with your new password."
    }



@router.post("/verify-email")
async def verify_email(
    token_data: EmailVerificationConfirmRequest,
    db: AsyncSession = Depends(get_db),
):
    # Hash the token received from the user
    token_hash = hash_email_verification_token(token_data.token)

    result = await db.execute(
        select(EmailVerificationToken)
        .where(EmailVerificationToken.token_hash == token_hash)
        .with_for_update()
    )

    verification_token = result.scalar_one_or_none()

    if verification_token is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token.",
        )

    now = datetime.now(timezone.utc)

    if (
        verification_token.used_at is not None
        or verification_token.expires_at <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token.",
        )

    user_result = await db.execute(
        select(User).where(User.id == verification_token.user_id)
    )
    user = user_result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token.",
        )

    # Verify the user's email
    user.is_verified = True
    verification_token.used_at = now

    # Invalidate any other outstanding verification tokens
    await db.execute(
        update(EmailVerificationToken)
        .where(
            EmailVerificationToken.user_id == user.id,
            EmailVerificationToken.id != verification_token.id,
            EmailVerificationToken.used_at.is_(None),
        )
        .values(used_at=now)
    )

    await db.commit()

    return {
        "message": "Email verified successfully."
    }



@router.post("/resend-verification")
async def resend_verification(
    request: EmailVerificationRequest,
    db: AsyncSession = Depends(get_db),
):
    email = str(request.email).lower()

    result = await db.execute(
        select(User).where(User.email == email)
    )
    user = result.scalar_one_or_none()

    # Use the same response for unknown or already verified accounts.
    if user is None or user.is_verified or not user.is_active:
        return {
            "message": "If your account requires verification, instructions will be sent."
        }

    now = datetime.now(timezone.utc)

    # Invalidate previous unused verification tokens.
    await db.execute(
        update(EmailVerificationToken)
        .where(
            EmailVerificationToken.user_id == user.id,
            EmailVerificationToken.used_at.is_(None),
        )
        .values(used_at=now)
    )

    # Generate a new verification token.
    raw_token = generate_email_verification_token()

    verification_token = EmailVerificationToken(
        user_id=user.id,
        token_hash=hash_email_verification_token(raw_token),
        expires_at=now + timedelta(hours=24),
    )

    db.add(verification_token)
    await db.commit()

    # Temporary development response.
    # Remove development_token when email delivery is implemented.
    return {
        "message": "Verification token generated successfully.",
        "development_token": raw_token,
    }