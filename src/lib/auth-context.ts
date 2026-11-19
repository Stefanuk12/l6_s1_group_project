import type { Session } from "@supabase/supabase-js"
import { createContext, use, useEffect } from "react"
import { supabase } from "./supabase"

const IDLE_LIMIT_MS = 30 * 60_000

export type AuthState = { session: Session | null; loading: boolean }
export const AuthContext = createContext<AuthState>({ session: null, loading: true })
export function useAuth() {
  return use(AuthContext)
}

/**
 * Auto sign-out after 30 minutes of inactivity (AUTH-2).
 */
export function useIdleSignOut(limitMs = IDLE_LIMIT_MS) {
  useEffect(() => {
    let lastActive = Date.now()
    const markActive = () => {
      lastActive = Date.now()
    }
    const events = ["pointerdown", "keydown", "scroll"] as const

    for (const event of events) {
      window.addEventListener(event, markActive, { passive: true })
    }

    const timer = window.setInterval(() => {
      if (Date.now() - lastActive >= limitMs) {
        void supabase.auth.signOut()
      }
    }, 30_000)

    return () => {
      for (const event of events) {
        window.removeEventListener(event, markActive)
      }
      
      window.clearInterval(timer)
    }
  }, [limitMs])
}
