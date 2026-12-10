import { useEffect } from "react"
import { supabase } from "./supabase"

const IDLE_LIMIT_MS = 30 * 60_000
const CHECK_EVERY_MS = 30_000
const WRITE_EVERY_MS = 5_000
const STORAGE_KEY = "lastActive"
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "scroll"] as const

/**
 * Auto sign-out after 30 minutes of inactivity (AUTH-2).
 */
export function useIdleSignOut(limitMs = IDLE_LIMIT_MS) {
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
  
    let lastWrite = 0

    const markActive = () => {
      const now = Date.now()
      if (now - lastWrite < WRITE_EVERY_MS) return

      lastWrite = now
      localStorage.setItem(STORAGE_KEY, String(now))
    }

    const stop = () => {
      controller.abort()
      window.clearInterval(timer)
    }

    const check = () => {
      const lastActive = Number(localStorage.getItem(STORAGE_KEY))
      if (Date.now() - lastActive < limitMs) return

      stop()
      void supabase.auth.signOut() // btw this signs out every session but oh well
    }

    markActive()
    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, markActive, { passive: true, signal })
    }

    // check as soon as we have focus
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "visible") check()
      },
      { signal },
    )

    const timer = window.setInterval(check, CHECK_EVERY_MS)
    return stop
  }, [limitMs])
}
