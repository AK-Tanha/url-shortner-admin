import { createContext, useContext, useState, useEffect } from "react"
import type { ReactNode } from "react"

interface User {
  _id: string
  name: string
  email: string
  role: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const SESSION_TYPE = "URL_SHORTENER_SESSION"
const REQUEST_TYPE = "URL_SHORTENER_SESSION_REQUEST"

function persistSession(user: User, accessToken: string, refreshToken: string) {
  localStorage.setItem("admin_user", JSON.stringify(user))
  localStorage.setItem("admin_access_token", accessToken)
  localStorage.setItem("admin_refresh_token", refreshToken)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("admin_user")
    const storedToken = localStorage.getItem("admin_access_token")
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  // SSO: receive a session pushed from the main frontend app (opener)
  useEffect(() => {
    const frontendUrl = import.meta.env.VITE_FRONTEND_URL || "http://localhost:5173"
    const frontendOrigin = new URL(frontendUrl).origin

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== frontendOrigin) return
      if (event.data?.type !== SESSION_TYPE) return
      const { user: sessionUser, accessToken, refreshToken } = event.data
      if (!sessionUser?.role || !accessToken) return
      persistSession(sessionUser, accessToken, refreshToken)
      setUser(sessionUser)
    }

    window.addEventListener("message", onMessage)

    // Ask the opener (main app) for the session if we were opened from it
    if (window.opener && !localStorage.getItem("admin_access_token")) {
      window.opener.postMessage({ type: REQUEST_TYPE }, frontendOrigin)
    }

    return () => window.removeEventListener("message", onMessage)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const base = import.meta.env.VITE_API_URL || ""
      const res = await fetch(`${base}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const json = await res.json()

      if (!res.ok || !json.data) {
        return false
      }

      const { user: apiUser, tokens } = json.data

      if (apiUser.role !== "SUPERADMIN") {
        return false
      }

      persistSession(apiUser, tokens.accessToken, tokens.refreshToken)
      setUser(apiUser)
      return true
    } catch {
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("admin_user")
    localStorage.removeItem("admin_access_token")
    localStorage.removeItem("admin_refresh_token")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
