
import type { Category, Product } from "@/lib/types"
import { categories } from "@/data/categories"
import { products as demoProducts } from "@/data/products"
import { mapBackendProducts } from "@/lib/product-mapper"

const API_URL = process.env.NEXT_PUBLIC_API_URL

export interface Catalog {
  products: Product[]
  categories: Category[]
  source: "api" | "fallback"
}

async function fetchApi<T>(path: string): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured")
  }

  const response = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json() as Promise<T>
}

export async function getCatalog(): Promise<Catalog> {
  try {
    const [backendProducts, backendCategories] = await Promise.all([
      fetchApi<BackendProduct[]>("/api/v1/products/?limit=100"),
      fetchApi<BackendCategory[]>("/api/v1/categories/"),
    ])

    const categoryMap = new Map(
      backendCategories.map((category) => [
        category.id,
        category.slug,
      ])
    )

    const mappedCategories = categories.map((category) => {
      const backendCategory = backendCategories.find(
        (item) => item.slug === category.id
      )

      return backendCategory
        ? {
            ...category,
            name: backendCategory.name,
            description:
              backendCategory.description ?? category.description,
          }
        : category
    })

    return {
      products: mapBackendProducts(backendProducts, categoryMap),
      categories: mappedCategories,
      source: "api",
    }
  } catch (error) {
    console.error("JHAVEN catalog API unavailable:", error)

    return {
      products: demoProducts,
      categories,
      source: "fallback",
    }
  }
}

export interface BackendCategory {
  id: string
  name: string
  slug: string
  description: string | null
  is_active: boolean
}

export interface BackendOffer {
  store: string
  price: number | string
  currency?: string
  shipping?: string
  affiliateUrl?: string
  affiliate_url?: string
  inStock?: boolean
  in_stock?: boolean
}

export interface BackendProduct {
  id: string
  category_id: string | null
  name: string
  slug: string
  brand: string
  subcategory: string
  description: string | null
  short_description: string | null
  price: number | string
  compare_at_price: number | string | null
  stock_quantity: number
  rating: number | string
  review_count: number
  images: string[]
  image_url: string | null
  model_3d: string | null
  specifications: Record<string, string>
  features: string[]
  offers: BackendOffer[]
  featured: boolean
  trending: boolean
  best_seller: boolean
  new_arrival: boolean
  is_demo: boolean
  created_at: string
}