import { notFound } from "next/navigation"
import Link from "next/link"
import { ExternalLink, ShieldCheck, Truck, Sparkles } from "lucide-react"
import {lowestOffer } from "@/data/products"
import { getCatalog } from "@/lib/api"
import { formatPrice } from "@/lib/format"
import { ProductViewer } from "@/components/product/product-viewer"
import { ProductGrid } from "@/components/product/product-grid"
import { ProductActions } from "@/components/product/product-actions"
import { RatingStars } from "@/components/product/rating-stars"
import { Button } from "@/components/ui/button"


export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const catalog = await getCatalog()

  const product = catalog.products.find(
    (item) => item.slug === slug
  )

  if (!product) notFound()

  const best = lowestOffer(product)
  const currentPrice = best?.price ?? product.price

  const related = catalog.products
    .filter(
      (item) =>
        item.category === product.category &&
        item.id !== product.id
    )
    .slice(0, 4)

  const categoryName =
    catalog.categories.find(
      (category) => category.id === product.category
    )?.name ?? "Products"

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 text-sm text-muted-foreground"><Link href="/products" className="hover:text-brand">Products</Link> / <Link href={`/products?category=${product.category}`} className="hover:text-brand">{categoryName}</Link> / {product.name}</div>
      <div className="grid gap-9 lg:grid-cols-2">
        <ProductViewer product={product} />
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">{product.brand}</p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2"><RatingStars rating={product.rating} /><span className="text-sm text-muted-foreground">{product.rating} · {product.reviewCount.toLocaleString()} reviews</span></div>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">{product.description}</p>
          <div className="mt-6 rounded-2xl border border-brand/20 bg-brand/5 p-5">
            <p className="text-sm text-muted-foreground">
              {best ? "Best current demo offer" : "Current catalog price"}
            </p>

            <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-display text-3xl font-bold">
                  {formatPrice(currentPrice)}
                </span>

                {product.originalPrice > currentPrice && (
                  <span className="ml-2 text-sm text-muted-foreground line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}

                {best ? (
                  <p className="mt-1 text-sm">
                    at <b>{best.store}</b> · {best.shipping}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">
                    No retailer offers are available for this product yet.
                  </p>
                )}
              </div>

              {best && (
                <Button asChild size="lg" className="rounded-full">
                  <a
                    href={best.affiliateUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                  >
                    View deal
                  </a>
                </Button>
              )}
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div className="rounded-xl border border-border p-3"><Truck className="mb-2 size-5 text-brand" />Compare shipping</div><div className="rounded-xl border border-border p-3"><ShieldCheck className="mb-2 size-5 text-brand" />External checkout</div></div>
          <ProductActions productId={product.id} productName={product.name}/>
        </div>
      </div>

      <section className="mt-14"><h2 className="font-display text-2xl font-semibold">Specifications</h2><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(product.specifications).map(([k,v]) => <div key={k} className="rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5"><p className="text-xs uppercase tracking-wide text-muted-foreground">{k}</p><p className="mt-1 font-medium">{v}</p></div>)}</div></section>
      <section className="mt-12"><h2 className="font-display text-2xl font-semibold">Key features</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{product.features.map((f) => <div key={f} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4"><Sparkles className="size-5 text-brand" /><span>{f}</span></div>)}</div></section>
      <section className="mt-12">
  <h2 className="font-display text-2xl font-semibold">
    Compare store offers
  </h2>

  <div className="mt-4 overflow-hidden rounded-2xl border border-border">
    {product.offers.length > 0 ? (
      product.offers
        .slice()
        .sort((a, b) => a.price - b.price)
        .map((offer, index) => (
          <div
            key={`${offer.store}-${offer.price}`}
            className="flex flex-col gap-3 border-b border-border p-4 last:border-0 sm:flex-row sm:items-center"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <b>{offer.store}</b>

                {index === 0 && (
                  <span className="rounded-full bg-deal/15 px-2 py-0.5 text-xs font-medium text-deal">
                    Best price
                  </span>
                )}
              </div>

              <p className="text-sm text-muted-foreground">
                {offer.shipping}
              </p>
            </div>

            <div className="font-display text-xl font-semibold">
              {formatPrice(offer.price)}
            </div>

            <Button
              asChild
              variant={index === 0 ? "default" : "outline"}
              className="rounded-full"
            >
              <a
                href={offer.affiliateUrl}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
              >
                View deal
              </a>
            </Button>
          </div>
        ))
    ) : (
      <p className="p-5 text-sm text-muted-foreground">
        No retailer offers are available yet. Please check back later.
      </p>
    )}
  </div>

  <p className="mt-3 text-xs text-muted-foreground">
    Affiliate disclosure: JHAVEN may earn a commission from qualifying
    purchases at no extra cost to you. Demo links currently point to
    retailer homepages.
  </p>
</section>

{related.length > 0 && (
  <section className="mt-16">
    <h2 className="font-display text-2xl font-semibold">
      Related products
    </h2>

    <div className="mt-6">
      <ProductGrid products={related} />
    </div>
  </section>
)}
    </div>
  )
}
