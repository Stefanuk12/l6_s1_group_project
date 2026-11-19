import { useEffect, useState, type ReactNode } from "react"
import { AuthContext, type AuthState } from "./auth-context"
import { queryClient } from "./queries"
import { supabase } from "./supabase"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, loading: true })

  // clears state when the user logs out
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") queryClient.clear()
      setState({ session, loading: false })
    })
  
    return () => data.subscription.unsubscribe()
  }, [])

  return <AuthContext value={state}>{children}</AuthContext>
}
