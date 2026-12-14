
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")

const TOKEN_KEY = "jhaven:access_token"

export interface User {
  id: string
  full_name: string
  email: string
  phone: string | null
  is_active: boolean
  is_verified: boolean
  created_at: string
}

interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

interface RegisterData {
  full_name: string
  email: string
  phone?: string
  password: string
}

interface LoginData {
  email: string
  password: string
}

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem(TOKEN_KEY)
}

function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  if (!API_URL) {
    throw new Error("Backend API URL is not configured.")
  }

  const token = authenticated ? getToken() : null

  const response = await fetch(`${API_URL}/api/v1${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
        : `Request failed (${response.status}). Please try again.`
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export async function loginUser(data: LoginData) {
  const result = await request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  })

  saveToken(result.access_token)
  return result.user
}

export async function registerUser(data: RegisterData) {
  const result = await request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  })

  saveToken(result.access_token)
  return result.user
}

export async function getCurrentUser() {
  return request<User>("/auth/me", {}, true)
}

export async function logoutUser() {
  try {
    await request<void>(
      "/auth/logout",
      { method: "POST" },
      true
    )
  } finally {
    clearToken()
  }
}

export async function updateUserProfile(data: {
  full_name?: string
  phone?: string | null
}) {
  return request<User>(
    "/auth/me",
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
    true
  )
}

export function getStoredToken() {
  return getToken()
}

export function removeStoredToken() {
  clearToken()
}
