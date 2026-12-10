
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Product(Base):
    __tablename__ = "products"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4,
    )

    category_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("categories.id", ondelete="SET NULL"),
        nullable=True,
    )

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(220), unique=True, nullable=False)
    sku: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)

    brand: Mapped[str] = mapped_column(
        String(150), default="", nullable=False
    )
    subcategory: Mapped[str] = mapped_column(
        String(150), default="", nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    short_description: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )

    price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    compare_at_price: Mapped[Decimal | None] = mapped_column(
        Numeric(10, 2), nullable=True
    )

    stock_quantity: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    rating: Mapped[Decimal] = mapped_column(
        Numeric(3, 2), default=0, nullable=False
    )
    review_count: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    images: Mapped[list] = mapped_column(
        JSON, default=list, nullable=False
    )
    image_url: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )
    model_3d: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )

    specifications: Mapped[dict] = mapped_column(
        JSON, default=dict, nullable=False
    )
    features: Mapped[list] = mapped_column(
        JSON, default=list, nullable=False
    )
    offers: Mapped[list] = mapped_column(
        JSON, default=list, nullable=False
    )

    featured: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    trending: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    best_seller: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    new_arrival: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )

    is_demo: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    category = relationship("Category", back_populates="products")
