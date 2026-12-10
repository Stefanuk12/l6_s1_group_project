import type { Session } from "@supabase/supabase-js"
import { createContext, use } from "react"

export type AuthState = { session: Session | null; loading: boolean }
export const AuthContext = createContext<AuthState>({ session: null, loading: true })
export function useAuth() {
  return use(AuthContext)
}
