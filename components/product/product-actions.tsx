
"use client"

import { useState } from "react"
import { Heart, ShoppingCart, GitCompareArrows, Minus, Plus, Check } from "lucide-react"
import { useStore } from "@/components/providers/store-provider"
import { Button } from "@/components/ui/button"

type ProductActionsProps = {
  productId: string
  productName: string
}

export function ProductActions({
  productId,
  productName,
}: ProductActionsProps) {
  const [quantity, setQuantity] = useState(1)

    const {
  cart,
  addToCart,
  updateCartQuantity,
  toggleWishlist,
  toggleCompare,
  isWishlisted,
  isComparing,
} = useStore()


  const wished = isWishlisted(productId)
  const comparing = isComparing(productId)
  const cartItem = cart.find((item) => item.productId === productId)

    function handleAddToCart() {
        updateCartQuantity(productId, quantity)

    if (!cartItem) {
        addToCart(productId, quantity)
    }
    }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-11 items-center rounded-full border border-border">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3"
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" />
          </button>

          <span className="min-w-8 text-center font-medium">
            {quantity}
          </span>

          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3"
            aria-label="Increase quantity"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button
          size="lg"
          className="flex-1 rounded-full"
          onClick={handleAddToCart}
        >
          {cartItem ? (
            <Check className="size-4" />
          ) : (
            <ShoppingCart className="size-4" />
          )}
          {cartItem ? "Update cart" : "Add to cart"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => toggleWishlist(productId)}
        >
          <Heart
            className={`size-4 ${wished ? "fill-current text-red-500" : ""}`}
          />
          {wished ? "Wishlisted" : "Wishlist"}
        </Button>

        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => toggleCompare(productId)}
        >
          <GitCompareArrows className="size-4" />
          {comparing ? "Remove compare" : "Compare"}
        </Button>
      </div>

      {cartItem && (
        <p className="text-sm text-muted-foreground">
          {productName} is in your cart. Quantity: {cartItem.quantity}
        </p>
      )}
    </div>
  )
}
