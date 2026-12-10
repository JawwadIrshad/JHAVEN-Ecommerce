
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.address import Address
from app.models.user import User
from app.schemas.address import (
    AddressCreate,
    AddressUpdate,
    AddressResponse,
)
from app.api.v1.endpoints.auth import get_current_user

router = APIRouter(prefix="/addresses", tags=["Customer Addresses"])

async def get_owned_address(
    address_id: UUID,
    user_id: UUID,
    db: AsyncSession,
) -> Address:
    result = await db.execute(
        select(Address).where(
            Address.id == address_id,
            Address.user_id == user_id,
        )
    )

    address = result.scalar_one_or_none()

    if address is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found.",
        )

    return address

async def clear_default_addresses(
    user_id: UUID,
    db: AsyncSession,
) -> None:
    await db.execute(
        update(Address)
        .where(Address.user_id == user_id)
        .values(is_default=False)
    )

@router.get("", response_model=list[AddressResponse])
async def list_addresses(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Address)
        .where(Address.user_id == current_user.id)
        .order_by(Address.is_default.desc(), Address.created_at.desc())
    )

    return result.scalars().all()

@router.post(
    "",
    response_model=AddressResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_address(
    address_data: AddressCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_result = await db.execute(
        select(Address.id)
        .where(Address.user_id == current_user.id)
        .limit(1)
    )

    is_first_address = existing_result.scalar_one_or_none() is None

    if address_data.is_default or is_first_address:
        await clear_default_addresses(current_user.id, db)

    address = Address(
        user_id=current_user.id,
        **address_data.model_dump(exclude={"is_default"}),
        is_default=address_data.is_default or is_first_address,
    )

    db.add(address)
    await db.commit()
    await db.refresh(address)

    return address

@router.get("/{address_id}", response_model=AddressResponse)
async def get_address(
    address_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_owned_address(address_id, current_user.id, db)

@router.patch("/{address_id}", response_model=AddressResponse)
async def update_address(
    address_id: UUID,
    address_data: AddressUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    address = await get_owned_address(address_id, current_user.id, db)

    updates = address_data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide at least one field to update.",
        )

    required_fields = {
        "recipient_name",
        "phone",
        "address_line1",
        "city",
        "state",
        "country",
        "address_type",
        "is_default",
    }

    if any(
        field in updates and updates[field] is None
        for field in required_fields
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Required address fields cannot be null.",
        )

    if updates.get("is_default") is True:
        await clear_default_addresses(current_user.id, db)

    for field, value in updates.items():
        setattr(address, field, value)

    await db.commit()
    await db.refresh(address)

    return address

@router.delete("/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_address(
    address_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    address = await get_owned_address(address_id, current_user.id, db)

    await db.delete(address)
    await db.commit()

@router.post("/{address_id}/default", response_model=AddressResponse)
async def set_default_address(
    address_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    address = await get_owned_address(address_id, current_user.id, db)

    await clear_default_addresses(current_user.id, db)

    address.is_default = True

    await db.commit()
    await db.refresh(address)

    return address