
import asyncio
import json
from decimal import Decimal
from pathlib import Path

from sqlalchemy import select

from app.db.session import AsyncSessionLocal, engine
from app.models import Category, Product


CATALOG_PATH = (
    Path(__file__).resolve().parents[1]
    / "app"
    / "data"
    / "demo_catalog.json"
)


async def seed_catalog():
    if not CATALOG_PATH.exists():
        raise FileNotFoundError(f"Catalog file not found: {CATALOG_PATH}")

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    categories = catalog["categories"]
    products = catalog["products"]

    created_categories = 0
    existing_categories = 0
    inserted_products = 0
    skipped_products = 0

    async with AsyncSessionLocal() as session:
        try:
            category_map = {}

            # Create or reuse categories.
            for item in categories:
                category_slug = item["id"]

                result = await session.execute(
                    select(Category).where(Category.slug == category_slug)
                )
                category = result.scalar_one_or_none()

                if category is None:
                    name_result = await session.execute(
                        select(Category).where(Category.name == item["name"])
                    )
                    name_conflict = name_result.scalar_one_or_none()

                    if name_conflict is not None:
                        raise ValueError(
                            f"Category name conflict: {item['name']} "
                            f"already exists with slug {name_conflict.slug}"
                        )

                    category = Category(
                        name=item["name"],
                        slug=category_slug,
                        description=item.get("description"),
                        is_active=True,
                    )
                    session.add(category)
                    await session.flush()
                    created_categories += 1
                    print(f"Created category: {item['name']}")
                else:
                    existing_categories += 1
                    print(f"Reusing category: {item['name']}")

                category_map[category_slug] = category.id

            # Create products without overwriting existing records.
            for item in products:
                slug = item["slug"]
                sku = f"JH-DEMO-{str(item['id']).zfill(3)}"

                existing_result = await session.execute(
                    select(Product).where(Product.slug == slug)
                )
                existing_product = existing_result.scalar_one_or_none()

                if existing_product is not None:
                    skipped_products += 1
                    print(f"Skipped existing product: {item['name']}")
                    continue

                sku_result = await session.execute(
                    select(Product).where(Product.sku == sku)
                )
                sku_conflict = sku_result.scalar_one_or_none()

                if sku_conflict is not None:
                    skipped_products += 1
                    print(
                        f"Skipped SKU conflict: {sku} "
                        f"(existing product: {sku_conflict.name})"
                    )
                    continue

                category_slug = item["category"]

                if category_slug not in category_map:
                    raise ValueError(
                        f"Unknown category '{category_slug}' "
                        f"for product '{item['name']}'"
                    )

                price = Decimal(str(item["price"]))
                original_price = Decimal(str(item["originalPrice"]))

                image_list = item.get("images") or []

                product = Product(
                    category_id=category_map[category_slug],
                    name=item["name"],
                    slug=slug,
                    sku=sku,
                    brand=item.get("brand", ""),
                    subcategory=item.get("subcategory", ""),
                    description=item.get("description"),
                    short_description=item.get("shortDescription"),
                    price=price,
                    compare_at_price=(
                        original_price if original_price > price else None
                    ),
                    stock_quantity=25,
                    rating=Decimal(str(item.get("rating", 0))),
                    review_count=int(item.get("reviewCount", 0)),
                    images=image_list,
                    image_url=image_list[0] if image_list else None,
                    model_3d=item.get("model3D"),
                    specifications=item.get("specifications") or {},
                    features=item.get("features") or [],
                    offers=item.get("offers") or [],
                    featured=bool(item.get("featured", False)),
                    trending=bool(item.get("trending", False)),
                    best_seller=bool(item.get("bestSeller", False)),
                    new_arrival=bool(item.get("newArrival", False)),
                    is_demo=True,
                    is_active=True,
                )

                session.add(product)
                inserted_products += 1
                print(f"Added product: {item['name']}")

            await session.commit()

            print("\n========== SEEDING SUMMARY ==========")
            print(f"Categories created: {created_categories}")
            print(f"Categories reused: {existing_categories}")
            print(f"Products inserted: {inserted_products}")
            print(f"Products skipped: {skipped_products}")
            print("Seeding completed successfully.")

        except Exception:
            await session.rollback()
            raise


async def main():
    try:
        await seed_catalog()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
