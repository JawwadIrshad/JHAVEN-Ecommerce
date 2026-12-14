
import { getStoredToken } from "@/lib/auth"

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")

export interface BackendCartItem {
  id: string
  product_id: string
  quantity: number
  product: {
    id: string
    name: string
    slug: string
    price: string
    image_url: string | null
    stock_quantity: number
  }
}

export interface BackendCart {
  id: string
  items: BackendCartItem[]
  item_count: number
  subtotal: string
}

export interface CartSyncItem {
  product_id: string
  quantity: number
}

async function cartRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.")
  }

  const token = getStoredToken()

  if (!token) {
    throw new Error("Authentication required.")
  }

  const response = await fetch(`${API_URL}/api/v1/cart${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    cache: "no-store",
  })

  if (!response.ok) {
    const data = await response.json().catch(() => null)
    const detail = data?.detail

    throw new Error(
      typeof detail === "string"
        ? detail
        : `Cart request failed (${response.status}).`
    )
  }

  return response.json() as Promise<T>
}

export function getBackendCart() {
  return cartRequest<BackendCart>("/")
}

export function syncBackendCart(items: CartSyncItem[]) {
  return cartRequest<BackendCart>("/sync", {
    method: "PUT",
    body: JSON.stringify({ items }),
  })
}
