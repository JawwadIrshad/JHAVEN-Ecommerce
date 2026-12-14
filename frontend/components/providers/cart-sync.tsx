
"use client"

import { useEffect, useRef } from "react"
import { useAuth } from "@/components/providers/auth-provider"
import { useStore } from "@/components/providers/store-provider"
import { useCatalog } from "@/components/providers/catalog-provider"
import {
  getBackendCart,
  syncBackendCart,
  type CartSyncItem,
} from "@/lib/cart-api"

export function CartSync() {
  const { user, loading: authLoading } = useAuth()
  const { cart, ready, replaceCart, clearCart } = useStore()
  const { products, loading: catalogLoading } = useCatalog()

  const initializedUserId = useRef<string | null>(null)
  const previousUserId = useRef<string | null>(null)
  const initializing = useRef(false)
  const lastSynced = useRef("")
  const syncQueue = useRef<Promise<unknown>>(Promise.resolve())

  // Initial account-cart loading and guest-cart merging.
  useEffect(() => {
    if (authLoading || !ready || catalogLoading) return

    if (!user) {
      if (previousUserId.current) {
        clearCart()
        previousUserId.current = null
        initializedUserId.current = null
        lastSynced.current = ""
      }
      return
    }

    if (
      initializedUserId.current === user.id ||
      initializing.current
    ) {
      return
    }

    initializing.current = true

    async function initializeCart() {
      try {
        const remoteCart = await getBackendCart()

        const merged = new Map<string, number>()

        // Add products already saved in the user's account.
        for (const item of remoteCart.items) {
          const product = products.find(
            (p) =>
              p.databaseId === item.product_id ||
              p.id === item.product_id
          )

          if (product) {
            merged.set(
              product.id,
              Math.min(99, item.quantity)
            )
          }
        }

        // Merge the guest cart without losing its products.
        for (const item of cart) {
          const product = products.find(
            (p) => p.id === item.productId
          )

          if (!product) continue

          const existing = merged.get(product.id) ?? 0

          merged.set(
            product.id,
            Math.min(99, existing + item.quantity)
          )
        }

        const mergedCart = Array.from(merged.entries()).map(
          ([productId, quantity]) => ({
            productId,
            quantity,
          })
        )

        const backendItems: CartSyncItem[] = mergedCart
          .map((item) => {
            const product = products.find(
              (p) => p.id === item.productId
            )

            const databaseId = product?.databaseId

            if (!databaseId) return null

            return {
              product_id: databaseId,
              quantity: item.quantity,
            }
          })
          .filter((item): item is CartSyncItem => item !== null)

        await syncBackendCart(backendItems)

        replaceCart(mergedCart)

        lastSynced.current = JSON.stringify(backendItems)
        initializedUserId.current = user!.id
        previousUserId.current = user!.id
      } catch (error) {
        console.error("Initial cart synchronization failed:", error)
      } finally {
        initializing.current = false
      }
    }

    initializeCart()
  }, [
    user,
    authLoading,
    ready,
    catalogLoading,
    products,
    cart,
    replaceCart,
    clearCart,
  ])

  // Persist subsequent cart changes to the backend.
  useEffect(() => {
    if (
      !user ||
      authLoading ||
      !ready ||
      catalogLoading ||
      initializedUserId.current !== user.id
    ) {
      return
    }

    const backendItems: CartSyncItem[] = cart
      .map((item) => {
        const product = products.find(
          (p) => p.id === item.productId
        )

        if (!product?.databaseId) return null

        return {
          product_id: product.databaseId,
          quantity: item.quantity,
        }
      })
      .filter((item): item is CartSyncItem => item !== null)

    const snapshot = JSON.stringify(backendItems)

    if (snapshot === lastSynced.current) return

    const timeout = setTimeout(() => {
      lastSynced.current = snapshot

      syncQueue.current = syncQueue.current
        .then(() => syncBackendCart(backendItems))
        .catch((error) => {
          console.error("Cart synchronization failed:", error)

          if (lastSynced.current === snapshot) {
            lastSynced.current = ""
          }
        })
    }, 400)

    return () => clearTimeout(timeout)
  }, [cart, user, authLoading, ready, catalogLoading, products])

  return null
}
