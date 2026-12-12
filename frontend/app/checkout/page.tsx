
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Image from "next/image"
import { ArrowLeft, ShoppingBag, Truck, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useStore } from "@/components/providers/store-provider"
import { lowestOffer } from "@/data/products"
import { useCatalog } from "@/components/providers/catalog-provider"
import { formatPrice } from "@/lib/utils"

export default function CheckoutPage() {
  const router = useRouter()
  const { cart } = useStore()
  const { products } = useCatalog()

  const [customer, setCustomer] = useState({
  name: "",
  email: "",
  phoneCountryCode: "+92",
  phoneNumber: "",
  address: "",
  city: "",
  postalCode: "",
})

  const [missingFields, setMissingFields] = useState<string[]>([])
  const [validationMessage, setValidationMessage] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cod")
  const [submitting, setSubmitting] = useState(false)

  const cartProducts = cart
  .map((item) => {
    const product = products.find((p) => p.id === item.productId)

    if (!product) return null

    return {
      ...item,
      product,
      price: lowestOffer(product)?.price ?? product.price,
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

  const fields = [
    { key: "name", label: "Full name" },
    { key: "email", label: "Email address" },
    { key: "phoneNumber", label: "Phone number" },
    { key: "address", label: "Street address" },
    { key: "city", label: "City" },
  ]

  const missing = fields
    .filter(({ key }) => !customer[key as keyof typeof customer].trim())
    .map(({ label }) => label)

  if (missing.length > 0) {
    setMissingFields(missing)
    setValidationMessage("Please complete the following required fields:")
    return
  }

  if (cartProducts.length === 0) {
    setValidationMessage("Your cart is empty. Please add a product first.")
    return
  }

  setMissingFields([])
  setValidationMessage("")
  setSubmitting(true)

  const order = {
    customer: {
      ...customer,
      phone: `${customer.phoneCountryCode}${customer.phoneNumber}`,
    },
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

            {validationMessage && (
            <div
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
            >
                <p className="font-semibold">{validationMessage}</p>

                {missingFields.length > 0 && (
                <ul className="mt-2 list-inside list-disc space-y-1">
                    {missingFields.map((field) => (
                    <li key={field}>{field} is required</li>
                    ))}
                </ul>
                )}
            </div>
            )}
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

            <div className="grid grid-cols-[120px_1fr] gap-3 sm:col-span-2">
            <select
                value={customer.phoneCountryCode}
                onChange={(e) =>
                updateCustomer("phoneCountryCode", e.target.value)
                }
                className="rounded-lg border bg-background px-3 py-3"
                aria-label="Country calling code"
            >
                <option value="+92">🇵🇰 +92</option>
                <option value="+1">🇺🇸 +1</option>
                <option value="+44">🇬🇧 +44</option>
                <option value="+971">🇦🇪 +971</option>
                <option value="+966">🇸🇦 +966</option>
                <option value="+91">🇮🇳 +91</option>
                <option value="+61">🇦🇺 +61</option>
                <option value="+49">🇩🇪 +49</option>
                <option value="+33">🇫🇷 +33</option>
                <option value="+81">🇯🇵 +81</option>
            </select>

            <input
                type="tel"
                placeholder="Phone number"
                value={customer.phoneNumber}
                onChange={(e) =>
                updateCustomer("phoneNumber", e.target.value)
                }
                className="min-w-0 rounded-lg border bg-background px-4 py-3"
            />
            </div>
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

            <div className="space-y-3">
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
                    <p className="font-medium">Cash on Delivery</p>
                    <p className="text-sm text-muted-foreground">
                    Pay when your order is delivered.
                    </p>
                </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4">
                <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1"
                />

                <div>
                    <p className="font-medium">Credit / Debit Card</p>
                    <p className="text-sm text-muted-foreground">
                    Pay securely using your payment card.
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                    Online card payment will be available after payment gateway integration.
                    </p>
                </div>
                </label>
            </div>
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
