
"use client"

import Image from "next/image"
import Link from "next/link"
import { ShoppingBag, Trash2, Minus, Plus, ArrowRight } from "lucide-react"

import { useStore } from "@/components/providers/store-provider"
import { lowestOffer } from "@/data/products"
import { useCatalog } from "@/components/providers/catalog-provider"
import { formatPrice } from "@/lib/format"
import { Button } from "@/components/ui/button"

export default function CartPage() {
  const {
    cart,
    ready,
    removeFromCart,
    updateCartQuantity,
    clearCart,
  } = useStore()

  const { products } = useCatalog()

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Loading your cart...</p>
      </div>
    )
  }

  const cartItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)

      if (!product) return null

      const offer = lowestOffer(product)

      return {
        ...item,
        product,
        price: offer?.price ?? product.price,
        lineTotal: (offer?.price ?? product.price) * item.quantity,
      }
    })
    .filter((item) => item !== null)

  const subtotal = cartItems.reduce(
    (total, item) => total + item.lineTotal,
    0
  )

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-7xl flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-secondary">
          <ShoppingBag className="size-9 text-muted-foreground" />
        </div>

        <h1 className="font-display text-3xl font-bold">
          Your cart is empty
        </h1>

        <p className="mt-3 max-w-md text-muted-foreground">
          You haven't added any products yet. Explore our collection and find
          something you love.
        </p>

        <Button asChild className="mt-7 rounded-full">
          <Link href="/products">
            Explore products
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-brand">
          Shopping
        </p>

        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
          Your Shopping Cart
        </h1>

        <p className="mt-2 text-muted-foreground">
          {cartItems.length} {cartItems.length === 1 ? "product" : "products"} in your cart
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          {cartItems.map(({ product, quantity, price, lineTotal }) => (
            <article
              key={product.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/product/${product.slug}`}
                className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-secondary/40 sm:size-32"
              >
                <Image
                  src={product.images[0] || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  sizes="128px"
                  className="object-contain p-3"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {product.brand}
                </p>

                <Link
                  href={`/product/${product.slug}`}
                  className="mt-1 font-semibold hover:text-brand"
                >
                  {product.name}
                </Link>

                <p className="mt-2 text-sm text-muted-foreground">
                  {formatPrice(price)} each
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex h-9 items-center rounded-full border border-border">
                    <button
                      type="button"
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() => updateCartQuantity(product.id, quantity - 1)}
                      className="px-3"
                    >
                      <Minus className="size-3.5" />
                    </button>

                    <span className="min-w-8 text-center text-sm font-medium">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Increase ${product.name} quantity`}
                      onClick={() => updateCartQuantity(product.id, quantity + 1)}
                      className="px-3"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>

                  <p className="font-semibold">
                    {formatPrice(lineTotal)}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove ${product.name} from cart`}
                onClick={() => removeFromCart(product.id)}
                className="self-end text-muted-foreground hover:text-destructive sm:self-center"
              >
                <Trash2 className="size-4" />
              </Button>
            </article>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/products">
                Continue shopping
              </Link>
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={clearCart}
              className="text-muted-foreground hover:text-destructive"
            >
              Clear cart
            </Button>
          </div>
        </section>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-semibold">
            Order Summary
          </h2>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                Items ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
              </span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-muted-foreground">Calculated at checkout</span>
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex justify-between gap-4 text-base font-semibold">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
            </div>
          </div>

          <Button asChild className="w-full">
            <Link href="/checkout">
              Proceed to Checkout
            </Link>
          </Button>

          <p className="mt-3 text-center text-xs text-muted-foreground">
            Checkout and payment integration will be added later.
          </p>
        </aside>
      </div>
    </div>
  )
}
