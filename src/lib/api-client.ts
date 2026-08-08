type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

interface RequestOptions {
  method?: RequestMethod
  body?: unknown
  headers?: Record<string, string>
  params?: Record<string, string | number | boolean | undefined>
}

const API_BASE = `${import.meta.env.VITE_API_URL || ""}/api/v1`

let refreshPromise: Promise<string> | null = null

function getAuthToken(): string | null {
  return localStorage.getItem("admin_access_token")
}

function getRefreshToken(): string | null {
  return localStorage.getItem("admin_refresh_token")
}

async function refreshTokens(): Promise<string> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new Error("No refresh token")

  const res = await fetch(`${API_BASE}/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  })

  const json = await res.json().catch(() => ({}))

  if (!res.ok) {
    localStorage.removeItem("admin_user")
    localStorage.removeItem("admin_access_token")
    localStorage.removeItem("admin_refresh_token")
    throw new Error(json.message || "Session expired")
  }

  localStorage.setItem("admin_access_token", json.data.accessToken)
  localStorage.setItem("admin_refresh_token", json.data.refreshToken)
  return json.data.accessToken
}

function buildUrl(endpoint: string, params?: RequestOptions["params"]): string {
  const base = import.meta.env.VITE_API_URL || ""
  const url = new URL(base + API_BASE + endpoint, window.location.origin)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value))
      }
    })
  }

  return base ? url.href : url.pathname + url.search
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers = {}, params } = options

  const token = getAuthToken()

  const config: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  }

  if (body !== undefined) {
    config.body = JSON.stringify(body)
  }

  const url = buildUrl(endpoint, params)

  let response = await fetch(url, config)

  // Try to refresh the token once on 401
  if (response.status === 401 && getRefreshToken()) {
    try {
      if (!refreshPromise) refreshPromise = refreshTokens()
      const newToken = await refreshPromise
      refreshPromise = null
      config.headers = { ...config.headers, Authorization: `Bearer ${newToken}` }
      response = await fetch(url, config)
    } catch {
      refreshPromise = null
      throw new Error("Session expired, please sign in again")
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || `Request failed with status ${response.status}`)
  }

  if (response.status === 204) {
    return {} as T
  }

  const json = await response.json()
  return json.data ?? json
}

const apiClient = {
  get: <T>(endpoint: string, params?: RequestOptions["params"]) =>
    request<T>(endpoint, { method: "GET", params }),
  post: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, { method: "POST", body }),
  put: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, { method: "PUT", body }),
  patch: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, { method: "PATCH", body }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: "DELETE" }),
}

export { apiClient }
