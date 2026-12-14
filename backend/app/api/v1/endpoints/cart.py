from decimal import Decimal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.v1.endpoints.auth import get_current_user
from app.db.session import get_db
from app.models.cart import Cart, CartItem
from app.models.product import Product
from app.models.user import User
from app.schemas.cart import (
    CartItemAdd,
    CartItemResponse,
    CartItemUpdate,
    CartResponse,
    CartSyncRequest,
)

router = APIRouter(prefix="/cart", tags=["Shopping Cart"])


async def get_user_cart(
    db: AsyncSession,
    user_id: UUID,
) -> Cart | None:
    result = await db.execute(
        select(Cart)
        .options(
            selectinload(Cart.items).selectinload(CartItem.product)
        )
        .where(Cart.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def get_or_create_user_cart(
    db: AsyncSession,
    user_id: UUID,
) -> Cart:
    cart = await get_user_cart(db, user_id)

    if cart is None:
        cart = Cart(user_id=user_id)
        db.add(cart)
        await db.commit()
        cart = await get_user_cart(db, user_id)

    return cart


async def get_owned_cart_item(
    db: AsyncSession,
    user_id: UUID,
    item_id: UUID,
) -> CartItem | None:
    result = await db.execute(
        select(CartItem)
        .join(Cart, CartItem.cart_id == Cart.id)
        .options(selectinload(CartItem.product))
        .where(
            CartItem.id == item_id,
            Cart.user_id == user_id,
        )
    )
    return result.scalar_one_or_none()


def build_cart_response(cart: Cart) -> CartResponse:
    items = [
        CartItemResponse.model_validate(item)
        for item in cart.items
    ]

    item_count = sum(item.quantity for item in cart.items)

    subtotal = sum(
        (
            item.product.price * item.quantity
            for item in cart.items
        ),
        Decimal("0.00"),
    )

    return CartResponse(
        id=cart.id,
        items=items,
        item_count=item_count,
        subtotal=subtotal,
    )


@router.get("/", response_model=CartResponse)
async def get_cart(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cart = await get_or_create_user_cart(db, current_user.id)
    return build_cart_response(cart)


@router.post(
    "/items",
    response_model=CartResponse,
    status_code=status.HTTP_200_OK,
)
async def add_cart_item(
    item_data: CartItemAdd,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Product).where(
            Product.id == item_data.product_id,
            Product.is_active.is_(True),
        )
    )
    product = result.scalar_one_or_none()

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found or unavailable.",
        )

    if product.stock_quantity < 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This product is out of stock.",
        )

    cart = await get_or_create_user_cart(db, current_user.id)

    result = await db.execute(
        select(CartItem).where(
            CartItem.cart_id == cart.id,
            CartItem.product_id == product.id,
        )
    )
    cart_item = result.scalar_one_or_none()

    new_quantity = (
        cart_item.quantity + item_data.quantity
        if cart_item
        else item_data.quantity
    )

    if new_quantity > 99:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum quantity per product is 99.",
        )

    if new_quantity > product.stock_quantity:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Only {product.stock_quantity} units are available.",
        )

    if cart_item:
        cart_item.quantity = new_quantity
    else:
        db.add(
            CartItem(
                cart_id=cart.id,
                product_id=product.id,
                quantity=new_quantity,
            )
        )

    await db.commit()

    cart = await get_user_cart(db, current_user.id)
    return build_cart_response(cart)


@router.patch(
    "/items/{item_id}",
    response_model=CartResponse,
)
async def update_cart_item(
    item_id: UUID,
    item_data: CartItemUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cart_item = await get_owned_cart_item(
        db,
        current_user.id,
        item_id,
    )

    if cart_item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found.",
        )

    product = cart_item.product

    if not product.is_active:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This product is no longer available.",
        )

    if item_data.quantity > product.stock_quantity:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Only {product.stock_quantity} units are available.",
        )

    cart_item.quantity = item_data.quantity
    await db.commit()

    cart = await get_user_cart(db, current_user.id)
    return build_cart_response(cart)


@router.delete(
    "/items/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def remove_cart_item(
    item_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cart_item = await get_owned_cart_item(
        db,
        current_user.id,
        item_id,
    )

    if cart_item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found.",
        )

    await db.delete(cart_item)
    await db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.delete(
    "/",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def clear_cart(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cart = await db.execute(
        select(Cart.id).where(Cart.user_id == current_user.id)
    )
    cart_id = cart.scalar_one_or_none()

    if cart_id is not None:
        await db.execute(
            delete(CartItem).where(CartItem.cart_id == cart_id)
        )
        await db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put("/sync", response_model=CartResponse)
async def sync_cart(
    sync_data: CartSyncRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Replace the authenticated user's cart with the supplied
    absolute quantities. Repeating the same request is safe.
    """

    cart = await get_or_create_user_cart(db, current_user.id)

    product_ids = [item.product_id for item in sync_data.items]

    products = {}

    if product_ids:
        result = await db.execute(
            select(Product).where(Product.id.in_(product_ids))
        )
        products = {
            product.id: product
            for product in result.scalars().all()
        }

    # Validate everything before changing the existing cart.
    for item in sync_data.items:
        product = products.get(item.product_id)

        if product is None or not product.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="One or more products are unavailable.",
            )

        if item.quantity > product.stock_quantity:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Only {product.stock_quantity} units of "
                       f"{product.name} are available.",
            )

    # Replace existing cart items with the requested quantities.
    await db.execute(
        delete(CartItem).where(CartItem.cart_id == cart.id)
    )

    for item in sync_data.items:
        db.add(
            CartItem(
                cart_id=cart.id,
                product_id=item.product_id,
                quantity=item.quantity,
            )
        )

    await db.commit()

    updated_cart = await get_user_cart(db, current_user.id)

    return build_cart_response(updated_cart)