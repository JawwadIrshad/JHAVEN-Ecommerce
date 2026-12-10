
import type { Product, Offer } from "@/lib/types"
import type { BackendProduct, BackendOffer } from "@/lib/api"
import { products as demoProducts } from "@/data/products"

const demoProductsBySlug = new Map(
  demoProducts.map((product) => [product.slug, product])
)

function mapOffer(offer: BackendOffer): Offer {
  return {
    store: offer.store,
    price: Number(offer.price),
    currency: offer.currency,
    shipping: offer.shipping ?? "Shipping information unavailable",
    affiliateUrl: offer.affiliateUrl ?? offer.affiliate_url ?? "",
    inStock: offer.inStock ?? offer.in_stock ?? true,
  }
}

export function mapBackendProducts(
  backendProducts: BackendProduct[],
  categoryMap: Map<string, string>
): Product[] {
  return backendProducts.map((item) => {
    const legacyProduct = demoProductsBySlug.get(item.slug)

    const price = Number(item.price)
    const originalPrice = Number(
      item.compare_at_price ?? item.price
    )

    const images =
      item.images?.length > 0
        ? item.images
        : item.image_url
          ? [item.image_url]
          : legacyProduct?.images ?? []

    const offers = (item.offers ?? []).map(mapOffer)

    return {
      id: legacyProduct?.id ?? item.id,
      databaseId: item.id,
      slug: item.slug,
      name: item.name,
      brand: item.brand || legacyProduct?.brand || "",
      category:
        (item.category_id
          ? categoryMap.get(item.category_id)
          : undefined) ?? legacyProduct?.category ?? "",
      subcategory:
        item.subcategory || legacyProduct?.subcategory || "",
      description:
        item.description ?? legacyProduct?.description ?? "",
      shortDescription:
        item.short_description ??
        legacyProduct?.shortDescription ??
        "",
      price,
      originalPrice,
      discount:
        originalPrice > price
          ? Math.round(
              ((originalPrice - price) / originalPrice) * 100
            )
          : 0,
      rating: Number(item.rating),
      reviewCount: item.review_count,
      images,
      model3D: item.model_3d,
      specifications:
        item.specifications ?? legacyProduct?.specifications ?? {},
      features: item.features ?? legacyProduct?.features ?? [],
      offers:
        offers.length > 0
          ? offers
          : legacyProduct?.offers ?? [],
      featured: item.featured,
      trending: item.trending,
      bestSeller: item.best_seller,
      newArrival: item.new_arrival,
      createdAt: item.created_at,
    }
  })
}