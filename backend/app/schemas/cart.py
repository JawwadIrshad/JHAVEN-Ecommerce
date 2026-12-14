from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class CartItemAdd(BaseModel):
    product_id: UUID
    quantity: int = Field(default=1, ge=1, le=99)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1, le=99)


class CartSyncItem(BaseModel):
    product_id: UUID
    quantity: int = Field(ge=1, le=99)


class CartSyncRequest(BaseModel):
    items: list[CartSyncItem] = Field(default_factory=list, max_length=100)

    @model_validator(mode="after")
    def validate_unique_products(self):
        product_ids = [item.product_id for item in self.items]

        if len(product_ids) != len(set(product_ids)):
            raise ValueError("Duplicate products are not allowed.")

        return self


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
