import type { ReactNode } from "react"
import { initials } from "@/lib/helpers"

/**
 * Contains information about a person with an action button:
 * - Name
 * - Note
 * - Action/children
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Person row](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-745)
 */
export function PersonRow({ name, note, children }: { name: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-divider bg-screen text-sm font-semibold text-secondary"
      >
        {initials(name)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-semibold">{name}</p>
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
      {children}
    </div>
  )
}
