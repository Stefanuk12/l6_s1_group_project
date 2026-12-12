import { Navigate, Outlet, useLocation } from "react-router"
import { AppNav } from "@/components/AppNav"
import { LoadError } from "@/components/LoadError"
import { Loading } from "@/components/Loading"
import { useIdleSignOut } from "@/lib/idle-sign-out"
import { useAuth } from "@/lib/auth-context"
import { welcomeFlag } from "@/lib/helpers"
import { useMyProfile } from "@/lib/queries"

/**
 * Bring the user page to their original page, if sent away to login, etc.
 */
export function PublicOnly() {
  const { session, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading fullScreen />
  if (session) {
    const from = (location.state as { from?: Location } | null)?.from
    return <Navigate to={from ? `${from.pathname}${from.search}` : "/start"} replace />
  }
  return <Outlet />
}

export function RequireAuth() {
  const { session, loading } = useAuth()
  const location = useLocation()
  const profile = useMyProfile()

  if (loading) return <Loading fullScreen />
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  if (profile.isPending) return <Loading fullScreen />
  if (profile.isError) {
    return (
      <main className="mx-auto max-w-md p-4">
        <LoadError message="We couldn't load your account." onRetry={() => void profile.refetch()} />
      </main>
    )
  }
  return <Outlet />
}

/**
 * Hides organiser screens from volunteers (AUTH-4).
 */
export function RequireOrganiser() {
  const { data: profile } = useMyProfile()
  if (profile?.role !== "organiser") return <Navigate to="/profile" replace />
  return <Outlet />
}

/** Where to land after signing in. todo OPP-1. */
export function StartRedirect() {
  const { data: profile } = useMyProfile()
  if (sessionStorage.getItem(welcomeFlag)) return <Navigate to="/welcome" replace />
  return <Navigate to={profile?.role === "organiser" ? "/organise" : "/profile"} replace />
}

/**
 * Signed-in screens with the tab bar (phones, tablets) or sidebar (desktop). `pushed` screens have a back button and
 * action bar instead of the tab bar.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Screen/Tab](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-616)
 * - [Screen/Organiser tab](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-635)
 * - [Screen/Pushed](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-658)
 */
export function AppLayout({ pushed = false }: { pushed?: boolean }) {
  const { data: profile } = useMyProfile()
  useIdleSignOut()
  return (
    <div className="mx-auto min-h-dvh max-w-md sm:max-w-none lg:ml-64">
      <Outlet />
      <AppNav organiser={profile?.role === "organiser"} desktopOnly={pushed} />
    </div>
  )
}
