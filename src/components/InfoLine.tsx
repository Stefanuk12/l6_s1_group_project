import type { ReactNode } from "react"
import infoIcon from "@/assets/icons/info-check.svg"

/**
 * A tick with an explaination text
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Info line](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-838)
 */
export function InfoLine({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-xs text-secondary">
      <img src={infoIcon} alt="" width={24} height={24} className="shrink-0" />
      <span className="flex-1">{children}</span>
    </p>
  )
}
