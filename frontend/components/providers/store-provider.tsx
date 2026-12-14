"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

const WISHLIST_KEY = "jhaven:wishlist"
const COMPARE_KEY = "jhaven:compare"
export const COMPARE_LIMIT = 4

export type CartItem = {
  productId: string
  quantity: number
}

const CART_KEY = "jhaven:cart"
type StoreContextValue = {

  cart: CartItem[]
addToCart: (productId: string, quantity?: number) => void
removeFromCart: (productId: string) => void
updateCartQuantity: (productId: string, quantity: number) => void
clearCart: () => void
replaceCart: (items: CartItem[]) => void

  wishlist: string[]
  compare: string[]
  isWishlisted: (id: string) => boolean
  isComparing: (id: string) => boolean
  isWished: (id: string) => boolean
  isCompared: (id: string) => boolean
  toggleWishlist: (id: string) => void
  toggleWish: (id: string) => void
  toggleCompare: (id: string) => void
  removeCompare: (id: string) => void
  clearCompare: () => void
  assistantOpen: boolean
  openAssistant: () => void
  closeAssistant: () => void
  ready: boolean
}

const StoreContext = createContext<StoreContextValue | null>(null)

function readList(key: string): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function readCart(): CartItem[] {
  if (typeof window === "undefined") return []

  try {
    const raw = window.localStorage.getItem(CART_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)

    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (item): item is CartItem =>
        typeof item?.productId === "string" &&
        typeof item?.quantity === "number" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    )
  } catch {
    return []
  }
}


export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [compare, setCompare] = useState<string[]>([])
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [ready, setReady] = useState(false)

  const openAssistant = useCallback(() => setAssistantOpen(true), [])
  const closeAssistant = useCallback(() => setAssistantOpen(false), [])

  useEffect(() => {
    setWishlist(readList(WISHLIST_KEY))
    setCompare(readList(COMPARE_KEY))
    setCart(readCart())
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
  }, [wishlist, ready])

  useEffect(() => {
    if (ready) window.localStorage.setItem(COMPARE_KEY, JSON.stringify(compare))
  }, [compare, ready])

  useEffect(() => {
  if (ready) {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }
}, [cart, ready])

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }, [])

  const toggleCompare = useCallback((id: string) => {
    setCompare((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= COMPARE_LIMIT) return prev
      return [...prev, id]
    })
  }, [])

  const removeCompare = useCallback((id: string) => {
    setCompare((prev) => prev.filter((x) => x !== id))
  }, [])

  const clearCompare = useCallback(() => setCompare([]), [])

  const addToCart = useCallback(
  (productId: string, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === productId
      )

      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }

      return [...prev, { productId, quantity }]
    })
  },
  []
)

const removeFromCart = useCallback((productId: string) => {
  setCart((prev) =>
    prev.filter((item) => item.productId !== productId)
  )
}, [])

const updateCartQuantity = useCallback(
  (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity }
          : item
      )
    )
  },
  [removeFromCart]
)

const clearCart = useCallback(() => setCart([]), [])
const replaceCart = useCallback((items: CartItem[]) => {
  setCart(items)
}, [])


  const value = useMemo<StoreContextValue>(
    () => ({
      wishlist,
      compare,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      replaceCart,
      clearCart,
      isWishlisted: (id) => wishlist.includes(id),
      isComparing: (id) => compare.includes(id),
      isWished: (id) => wishlist.includes(id),
      isCompared: (id) => compare.includes(id),
      toggleWishlist,
      toggleWish: toggleWishlist,
      toggleCompare,
      removeCompare,
      clearCompare,
      assistantOpen,
      openAssistant,
      closeAssistant,
      ready,
    }),
    [
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      wishlist,
      compare,
      toggleWishlist,
      toggleCompare,
      removeCompare,
      clearCompare,
      assistantOpen,
      openAssistant,
      closeAssistant,
      ready,
      replaceCart,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}
