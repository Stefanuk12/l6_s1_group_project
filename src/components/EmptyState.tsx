import type { ReactNode } from "react"
import defaultIcon from "@/assets/icons/info-check.svg"

/**
 * Shown when a screen has nothing to list.
 *
 * Recommended: pass a button or link as children to offer a way out.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Empty state](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-753)
 */
export function EmptyState({
  title,
  subtitle,
  icon = defaultIcon,
  children,
}: {
  title: string
  subtitle: string
  icon?: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <span className="flex size-16 items-center justify-center rounded-full border border-divider bg-input">
        <img src={icon} alt="" width={24} height={24} />
      </span>
      <p className="text-base font-semibold">{title}</p>
      <p className="text-sm text-muted">{subtitle}</p>
      {children}
    </div>
  )
}
