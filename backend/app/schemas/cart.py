from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class CartItemAdd(BaseModel):
    product_id: UUID
    quantity: int = Field(default=1, ge=1, le=99)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1, le=99)


class CartProductResponse(BaseModel):
    id: UUID
    name: str
    slug: str
    price: Decimal
    image_url: str | None
    stock_quantity: int

    model_config = ConfigDict(from_attributes=True)


class CartItemResponse(BaseModel):
    id: UUID
    product_id: UUID
    quantity: int
    product: CartProductResponse

    model_config = ConfigDict(from_attributes=True)


class CartResponse(BaseModel):
    id: UUID
    items: list[CartItemResponse]
    item_count: int
    subtotal: Decimal
