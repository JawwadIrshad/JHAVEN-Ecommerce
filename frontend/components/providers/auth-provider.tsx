
"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  getCurrentUser,
  getStoredToken,
  loginUser,
  logoutUser,
  registerUser,
  removeStoredToken,
  updateUserProfile,
  type User,
} from "@/lib/auth"

interface AuthContextValue {
  user: User | null
  loading: boolean
  authenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: {
    full_name: string
    email: string
    phone?: string
    password: string
  }) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  updateProfile: (data: {
    full_name?: string
    phone?: string | null
  }) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = getStoredToken()

    if (!token) {
      setUser(null)
      return
    }

    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
    } catch {
      removeStoredToken()
      setUser(null)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function restoreSession() {
      try {
        if (getStoredToken()) {
          const currentUser = await getCurrentUser()
          if (active) setUser(currentUser)
        }
      } catch {
        removeStoredToken()
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    restoreSession()

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      const currentUser = await loginUser({ email, password })
      setUser(currentUser)
    },
    []
  )

  const register = useCallback(
    async (data: {
      full_name: string
      email: string
      phone?: string
      password: string
    }) => {
      const newUser = await registerUser(data)
      setUser(newUser)
    },
    []
  )

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } finally {
      setUser(null)
    }
  }, [])

  const updateProfile = useCallback(
    async (data: {
      full_name?: string
      phone?: string | null
    }) => {
      const updatedUser = await updateUserProfile(data)
      setUser(updatedUser)
    },
    []
  )

  const value = useMemo(
    () => ({
      user,
      loading,
      authenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
    }),
    [
      user,
      loading,
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
    ]
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }

  return context
}
