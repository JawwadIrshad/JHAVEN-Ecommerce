
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Image from "next/image"
import { ArrowLeft, ShoppingBag, Truck, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useStore } from "@/components/providers/store-provider"
import { getProductById, lowestOffer } from "@/data/products"
import { formatPrice } from "@/lib/utils"

export default function CheckoutPage() {
  const router = useRouter()
  const { cart } = useStore()

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  })

  const [paymentMethod, setPaymentMethod] = useState("cod")
  const [submitting, setSubmitting] = useState(false)

  const cartProducts = cart
    .map((item) => {
      const product = getProductById(item.productId)
      if (!product) return null

      return {
        ...item,
        product,
        price: lowestOffer(product).price,
      }
    })
    .filter((item) => item !== null)

  const subtotal = cartProducts.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  const shipping = 0
  const total = subtotal + shipping

  function updateCustomer(field: string, value: string) {
    setCustomer((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function handlePlaceOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (cartProducts.length === 0) {
      return
    }

    setSubmitting(true)

    // Checkout UI only. Order submission and database
    // integration will be implemented in the backend stage.
    const order = {
      customer,
      paymentMethod,
      items: cartProducts.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal,
      shipping,
      total,
      createdAt: new Date().toISOString(),
    }

    sessionStorage.setItem("jhaven:pending-order", JSON.stringify(order))

    router.push("/checkout/confirmation")
  }

  if (cartProducts.length === 0) {
    return (
      <main className="container mx-auto max-w-3xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto mb-5 size-12 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">
          Add some products before proceeding to checkout.
        </p>
        <Button asChild className="mt-6">
          <Link href="/products">Explore Products</Link>
        </Button>
      </main>
    )
  }

  return (
    <main className="container mx-auto max-w-6xl px-4 py-10">
      <Link
        href="/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to Cart
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <p className="mt-2 text-muted-foreground">
          Complete your details to place your order.
        </p>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid gap-8 lg:grid-cols-[1fr_380px]"
      >
        <div className="space-y-8">
          <section className="rounded-xl border p-6">
            <h2 className="mb-5 text-xl font-semibold">
              Customer Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Full name"
                value={customer.name}
                onChange={(e) => updateCustomer("name", e.target.value)}
                className="rounded-lg border bg-background px-4 py-3"
              />

              <input
                required
                type="email"
                placeholder="Email address"
                value={customer.email}
                onChange={(e) => updateCustomer("email", e.target.value)}
                className="rounded-lg border bg-background px-4 py-3"
              />

              <input
                required
                type="tel"
                placeholder="Phone number"
                value={customer.phone}
                onChange={(e) => updateCustomer("phone", e.target.value)}
                className="rounded-lg border bg-background px-4 py-3 sm:col-span-2"
              />
            </div>
          </section>

          <section className="rounded-xl border p-6">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-semibold">
              <Truck className="size-5" />
              Shipping Address
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Street address / House number"
                value={customer.address}
                onChange={(e) => updateCustomer("address", e.target.value)}
                className="rounded-lg border bg-background px-4 py-3 sm:col-span-2"
              />

              <input
                required
                placeholder="City"
                value={customer.city}
                onChange={(e) => updateCustomer("city", e.target.value)}
                className="rounded-lg border bg-background px-4 py-3"
              />

              <input
                placeholder="Postal code"
                value={customer.postalCode}
                onChange={(e) => updateCustomer("postalCode", e.target.value)}
                className="rounded-lg border bg-background px-4 py-3"
              />
            </div>
          </section>

          <section className="rounded-xl border p-6">
            <h2 className="mb-5 text-xl font-semibold">Payment Method</h2>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4">
              <input
                type="radio"
                name="payment"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1"
              />

              <div>
                <p className="font-medium">Cash on Delivery (COD)</p>
                <p className="text-sm text-muted-foreground">
                  Pay when your order is delivered.
                </p>
              </div>
            </label>
          </section>
        </div>

        <aside className="h-fit rounded-xl border p-6">
          <h2 className="mb-5 text-xl font-semibold">Order Summary</h2>

          <div className="max-h-80 space-y-4 overflow-y-auto">
            {cartProducts.map((item) => (
              <div
                key={item.product.id}
                className="flex gap-3"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={item.product.images[0] || "/placeholder.svg"}
                    alt={item.product.name}
                    fill
                    className="object-contain p-1"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {item.product.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Qty: {item.quantity}
                  </p>
                  <p className="text-sm font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="my-5 space-y-3 border-t pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>Free</span>
            </div>

            <div className="flex justify-between border-t pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? "Processing..." : "Place Order"}
          </Button>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" />
            Your information is handled securely.
          </div>
        </aside>
      </form>
    </main>
  )
}
