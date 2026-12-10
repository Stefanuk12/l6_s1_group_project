import type { ReactNode } from "react"

/**
 * The main actions for this page
 * Use as the last child of a `pushedPageClass` screen.
 *
 * Mobile: stick to bottom
 * Desktop: sit after content
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Bar/Action bar (one)](https://www.fiigma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-602)
 * - [Bar/Action bar (two)](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-605)
 */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-auto flex items-start gap-3 border-t border-control bg-input px-4 pt-4 pb-7 sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:mt-2 lg:max-w-2xl lg:border-t-0 lg:bg-transparent lg:p-0">
      {children}
    </div>
  )
}
