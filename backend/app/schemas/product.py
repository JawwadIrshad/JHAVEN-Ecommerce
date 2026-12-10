
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ProductBase(BaseModel):
    category_id: UUID | None = None

    name: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=220)
    sku: str = Field(min_length=2, max_length=100)

    brand: str = Field(default="", max_length=150)
    subcategory: str = Field(default="", max_length=150)

    description: str | None = None
    short_description: str | None = Field(default=None, max_length=500)

    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    compare_at_price: Decimal | None = Field(
        default=None, gt=0, max_digits=10, decimal_places=2
    )

    stock_quantity: int = Field(default=0, ge=0)

    rating: Decimal = Field(default=0, ge=0, le=5)
    review_count: int = Field(default=0, ge=0)

    images: list[str] = Field(default_factory=list)
    image_url: str | None = Field(default=None, max_length=500)
    model_3d: str | None = Field(default=None, max_length=500)

    specifications: dict[str, str] = Field(default_factory=dict)
    features: list[str] = Field(default_factory=list)
    offers: list[dict] = Field(default_factory=list)

    featured: bool = False
    trending: bool = False
    best_seller: bool = False
    new_arrival: bool = False

    is_demo: bool = False
    is_active: bool = True


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    category_id: UUID | None = None

    name: str | None = Field(default=None, min_length=2, max_length=200)
    slug: str | None = Field(default=None, min_length=2, max_length=220)
    sku: str | None = Field(default=None, min_length=2, max_length=100)

    brand: str | None = Field(default=None, max_length=150)
    subcategory: str | None = Field(default=None, max_length=150)

    description: str | None = None
    short_description: str | None = Field(default=None, max_length=500)

    price: Decimal | None = Field(
        default=None, gt=0, max_digits=10, decimal_places=2
    )
    compare_at_price: Decimal | None = Field(
        default=None, gt=0, max_digits=10, decimal_places=2
    )

    stock_quantity: int | None = Field(default=None, ge=0)

    rating: Decimal | None = Field(default=None, ge=0, le=5)
    review_count: int | None = Field(default=None, ge=0)

    images: list[str] | None = None
    image_url: str | None = Field(default=None, max_length=500)
    model_3d: str | None = Field(default=None, max_length=500)

    specifications: dict[str, str] | None = None
    features: list[str] | None = None
    offers: list[dict] | None = None

    featured: bool | None = None
    trending: bool | None = None
    best_seller: bool | None = None
    new_arrival: bool | None = None

    is_demo: bool | None = None
    is_active: bool | None = None


class ProductResponse(ProductBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
