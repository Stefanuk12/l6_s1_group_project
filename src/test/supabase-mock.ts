import type { Database } from "@/lib/database.types"
import type { supabase as realSupabase } from "@/lib/supabase"
import { vi } from "vitest"

type AnyFn = (...args: never[]) => unknown

type Relation = keyof Database["public"]["Tables"] | keyof Database["public"]["Views"]
type Loose<F extends AnyFn> = (...args: Parameters<F>) => unknown

type Client = typeof realSupabase
type ClientAuth<T extends keyof Client["auth"]> = Loose<Extract<Client["auth"][T], AnyFn>>

const authMock = <T extends keyof Client["auth"]>(implementation?: ClientAuth<T>) =>
  vi.fn<ClientAuth<T>>(implementation)

/**
 * A mock version of Supabase for testing.
 *
 * Loose = same params but any return
 * Relation = the db tables
 */
export const supabase = {
  auth: {
    onAuthStateChange: authMock<"onAuthStateChange">(() => ({
      data: { subscription: { unsubscribe: () => {} } },
    })),
    signInWithPassword: authMock<"signInWithPassword">(),
    signUp: authMock<"signUp">(),
    signOut: authMock<"signOut">(),
  },
  from: vi.fn<(relation: Relation) => unknown>(),
  rpc: vi.fn<Loose<Client["rpc"]>>(),
}

export function queryResult(data: unknown, error: unknown = null) {
  const result = { data, error }

  // proxy saves us from stubbing all methods, swaps out `then`/`await` with a resolve each time
  const builder: object = new Proxy(
    {},
    {
      get(_target, property) {
        if (property === "then") {
          return (resolve: (value: typeof result) => void) => resolve(result)
        }
        return () => builder
      },
    },
  )
  return builder
}
