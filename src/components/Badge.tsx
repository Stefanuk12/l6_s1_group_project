import type { ReactNode } from "react"

export type BadgeTone = "neutral" | "primary" | "info" | "accent"

const tones: Record<BadgeTone, string> = {
  neutral: "border border-control bg-screen text-secondary",
  primary: "bg-brand text-primary",
  info: "bg-brand-secondary text-primary",
  accent: "bg-brand-accent text-on-accent",
}

/**
 * Also used on "my profile".
 *
 * **Tailwind Plus**
 * - [Application UI > Elements > Badges > Flat Pill](https://tailwindcss.com/plus/ui-blocks/application-ui/elements/badges#component-d7236fb2b65d5508f47ef24394c037fe)
 *
 * **Figma**
 * - [Badge](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=26-319)
 */
export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full px-2.5 py-0.75 text-xs font-medium whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
