import { Link } from "react-router"
import { linkClass } from "@/components/styles"
import { pageClass } from "@/components/styles"

/**
 * Stand-in for screens from later sprints, so the tab bar and links have somewhere to go.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**: none
 */
export function NotBuilt({ title, story }: { title: string; story: string }) {
  return (
    <main className={`${pageClass} gap-4`}>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-secondary">This screen is not built yet ({story}).</p>
      <Link to="/" className={linkClass}>
        Go back
      </Link>
    </main>
  )
}

/**
 * Shown for any URL that has no route.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**: none
 */
export function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-4 pt-6">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className={linkClass}>
        Go to the start page
      </Link>
    </main>
  )
}
