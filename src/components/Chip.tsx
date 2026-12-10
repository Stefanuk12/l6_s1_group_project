import clearIcon from "@/assets/icons/clear.svg"

/**
 * A pill that is on or off.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Chip](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=85-1177)
 */
export function Chip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-[8.5px] text-xs font-medium whitespace-nowrap ${selected ? "border-brand bg-brand text-primary" : "border-control bg-screen text-secondary hover:bg-input"}`}
    >
      {label}
    </button>
  )
}

/**
 * A [Badge]-sized pill that removes itself when pressed.
 *
 * **Tailwind Plus**
 * - [Application UI > Elements > Badges](https://tailwindcss.com/plus/ui-blocks/application-ui/elements/badges) (with remove button)
 *
 * **Figma**
 * - [Badge](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=26-311)
 */
export function RemovableChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Remove ${label}`}
      onClick={onRemove}
      className="inline-flex min-h-6 items-center gap-1 rounded-full border border-control bg-screen py-0.75 pr-1.5 pl-2.5 text-xs font-medium text-secondary hover:bg-input"
    >
      {label}
      <img src={clearIcon} alt="" width={16} height={16} />
    </button>
  )
}

/**
 * The dashed "+ Add" pill.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Add chip](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-826)
 */
export function AddChip({ label, onClick, id }: { label: string; onClick: () => void; id?: string }) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      className="inline-flex min-h-6 items-center rounded-full border border-dashed border-control px-2.5 py-1 text-xs text-accent hover:bg-screen"
    >
      + {label}
    </button>
  )
}
