import type { Session } from "@supabase/supabase-js"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import type { ReactElement } from "react"
import { createMemoryRouter, RouterProvider, useLocation } from "react-router"
import { AuthContext } from "@/lib/auth-context"

export const testSession = { user: { id: "stefan-id", email: "stefa@petrovic.foo" } } as Session

function CurrentPath() {
  return <p>Now at {useLocation().pathname}</p>
}

export function renderRoute(
  element: ReactElement,
  { path = "/", session = testSession as Session | null }: { path?: string; session?: Session | null } = {},
) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(
    [
      { path, element },
      { path: "*", element: <CurrentPath /> },
    ],
    { initialEntries: [path] },
  )
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext value={{ session, loading: false }}>
        <RouterProvider router={router} />
      </AuthContext>
    </QueryClientProvider>,
  )
}
