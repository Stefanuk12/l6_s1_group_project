import { Link } from "react-router"
import chevronIcon from "@/assets/icons/chevron-left.svg"

/**
 * Back button + title.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Bar/App bar](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-597)
 */
export function AppBar({ title, ...back }: { title: string } & ({ to: string } | { onBack: () => void })) {
  const backClass =
    "flex size-11 shrink-0 items-center justify-center rounded-full border border-control bg-input hover:bg-screen"
  const icon = <img src={chevronIcon} alt="" width={20} height={20} />

  return (
    <header className="flex items-center gap-3">
      {"to" in back ? (
        <Link to={back.to} aria-label="Back" className={backClass}>
          {icon}
        </Link>
      ) : (
        <button type="button" onClick={back.onBack} aria-label="Back" className={backClass}>
          {icon}
        </button>
      )}
      <h1 className="flex-1 text-base font-semibold">{title}</h1>
    </header>
  )
}
