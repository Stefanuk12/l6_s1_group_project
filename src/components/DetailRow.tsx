import type { ReactNode } from "react"

/**
 * Use inside a <dl className={detailListClass}>.
 *
 * **Tailwind Plus**
 * - [Application UI > Data Display > Description Lists > Left Aligned In Card](https://tailwindcss.com/plus/ui-blocks/application-ui/data-display/description-lists#component-e1b5917b21bbe76a73a96c5ca876225f)
 *
 * **Figma**
 * - [Block/Detail row](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-687)
 */
export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="col-span-2 grid grid-cols-subgrid items-center gap-x-2 px-4 py-3 text-sm">
      <dt className="leading-6 font-medium text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
