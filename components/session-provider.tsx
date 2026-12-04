"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { getMe, getAccessToken, signOut } from "@/lib/api"
import type { User } from "@/lib/api"

type SessionContextType = {
  user: User | null
  loading: boolean
  signOut: () => void
  refresh: () => Promise<void>
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

function fetchUser(): Promise<User | null> {
  const token = getAccessToken()
  if (!token) {
    return Promise.resolve(null)
  }
  return getMe().catch(() => null)
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    fetchUser().then((userData) => {
      if (mounted) {
        setUser(userData)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    // Listen for token storage changes (e.g. after login/registration on another tab)
    window.addEventListener("storage", refresh)
    return () => window.removeEventListener("storage", refresh)
  }, [])

  async function refresh() {
    const userData = await fetchUser()
    setUser(userData)
  }

  function handleSignOut() {
    signOut()
    setUser(null)
  }

  return (
    <SessionContext.Provider value={{ user, loading, signOut: handleSignOut, refresh }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider")
  }
  return context
}