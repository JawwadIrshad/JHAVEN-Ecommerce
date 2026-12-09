
"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { CheckCircle2, Package, ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/utils"

type Order = {
  customer: {
    name: string
    email: string
    phone: string
    address: string
    city: string
    postalCode: string
  }
  paymentMethod: string
  items: {
    productId: string
    name: string
    quantity: number
    price: number
  }[]
  subtotal: number
  shipping: number
  total: number
  createdAt: string
}

export default function ConfirmationPage() {
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    const savedOrder = sessionStorage.getItem("jhaven:pending-order")

    if (savedOrder) {
      try {
        setOrder(JSON.parse(savedOrder) as Order)
      } catch {
        setOrder(null)
      }
    }
  }, [])

  if (!order) {
    return (
      <main className="container mx-auto max-w-2xl px-4 py-20 text-center">
        <Package className="mx-auto mb-5 size-12 text-muted-foreground" />
        <h1 className="text-2xl font-bold">No order found</h1>
        <p className="mt-2 text-muted-foreground">
          Please complete checkout before viewing your confirmation.
        </p>
        <Button asChild className="mt-6">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </main>
    )
  }

  const orderNumber = `JH-${new Date(order.createdAt).getTime().toString().slice(-8)}`

  return (
    <main className="container mx-auto max-w-3xl px-4 py-12">
      <section className="rounded-2xl border p-6 text-center sm:p-10">
        <CheckCircle2 className="mx-auto size-16 text-green-600" />

        <h1 className="mt-5 text-3xl font-bold">
          Thank you, {order.customer.name}!
        </h1>

        <p className="mt-3 text-muted-foreground">
          Your order has been recorded in this browser session.
        </p>

        <div className="mt-6 rounded-xl bg-muted p-4">
          <p className="text-sm text-muted-foreground">Order Reference</p>
          <p className="mt-1 text-xl font-bold">{orderNumber}</p>
        </div>

        <div className="mt-8 space-y-4 text-left">
          <h2 className="text-lg font-semibold">Order Details</h2>

          {order.items.map((item) => (
            <div
              key={item.productId}
              className="flex justify-between gap-4 border-b pb-3"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  Quantity: {item.quantity}
                </p>
              </div>
              <p className="font-semibold">
                {formatPrice(item.price * item.quantity)}
              </p>
            </div>
          ))}

          <div className="space-y-2 pt-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{formatPrice(order.shipping)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="rounded-xl border p-4">
            <h3 className="font-semibold">Delivery Information</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {order.customer.address}, {order.customer.city}
              {order.customer.postalCode
                ? `, ${order.customer.postalCode}`
                : ""}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.customer.phone}
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <p className="font-semibold">Payment Method</p>
            <p className="mt-1 text-sm text-muted-foreground">
            {order.paymentMethod === "cod"
            ? "Cash on Delivery"
            : order.paymentMethod === "card"
                ? "Credit / Debit Card"
                : order.paymentMethod}
            </p>
          </div>
        </div>

        <Button asChild className="mt-8 w-full">
          <Link href="/products">
            <ShoppingBag className="mr-2 size-4" />
            Continue Shopping
          </Link>
        </Button>
      </section>
    </main>
  )
}
