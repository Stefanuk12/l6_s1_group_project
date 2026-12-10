import { Link } from "react-router"
import chevronIcon from "@/assets/icons/chevron-right.svg"
import { IconTile } from "./IconTile"

/**
 * A tappable row with an icon, a title, a one-line description and a chevron.
 *
 * Used for "Organiser tools" on Organise and "Settings and privacy" on My profile.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/List row](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-693)
 */
export function LinkRow({
  to,
  icon,
  title,
  description,
  className = "",
}: {
  to: string
  icon: string
  title: string
  description: string
  className?: string
}) {
  return (
    <Link to={to} className={`flex items-center gap-3 px-4 py-3 hover:bg-screen/40 ${className}`}>
      <IconTile src={icon} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted">{description}</span>
      </span>
      <img src={chevronIcon} alt="" width={16} height={16} />
    </Link>
  )
}
