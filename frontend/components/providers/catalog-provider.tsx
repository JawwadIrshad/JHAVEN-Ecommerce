
"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

import type { ReactNode } from "react"
import type { Product, Category } from "@/lib/types"

import { getCatalog } from "@/lib/api"
import { products as demoProducts } from "@/data/products"
import { categories as demoCategories } from "@/data/categories"

type CatalogContextValue = {
  products: Product[]
  categories: Category[]
  loading: boolean
  source: "api" | "fallback"
  refreshCatalog: () => Promise<void>
}

const CatalogContext = createContext<CatalogContextValue | null>(null)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(demoProducts)
  const [categories, setCategories] = useState<Category[]>(demoCategories)
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState<"api" | "fallback">("fallback")

  const refreshCatalog = useCallback(async () => {
    setLoading(true)

    try {
      const catalog = await getCatalog()

      setProducts(catalog.products)
      setCategories(catalog.categories)
      setSource(catalog.source)
    } catch (error) {
      console.error("Unable to load JHAVEN catalog:", error)
      setProducts(demoProducts)
      setCategories(demoCategories)
      setSource("fallback")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshCatalog()
  }, [refreshCatalog])

  const value = useMemo(
    () => ({
      products,
      categories,
      loading,
      source,
      refreshCatalog,
    }),
    [products, categories, loading, source, refreshCatalog]
  )

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  )
}

export function useCatalog() {
  const context = useContext(CatalogContext)

  if (!context) {
    throw new Error("useCatalog must be used within CatalogProvider")
  }

  return context
}
