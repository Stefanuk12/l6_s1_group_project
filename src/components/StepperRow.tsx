import plusIcon from "@/assets/icons/plus-muted.svg"

/**
 * A number with plus and minus buttons.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Stepper row](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-800)
 */
export function StepperRow({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  const buttonClass =
    "flex size-11 items-center justify-center rounded-full border border-control bg-screen hover:bg-input aria-disabled:cursor-not-allowed aria-disabled:opacity-60"

  return (
    <fieldset className="flex items-center justify-between">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden="true" className="text-sm">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Decrease"
          aria-disabled={value <= min}
          onClick={() => onChange(Math.max(value - 1, min))}
          className={buttonClass}
        >
          <span className="h-0.5 w-3 rounded-[1px] bg-secondary" />
        </button>
        <output className="w-8 text-center text-sm font-semibold">{value}</output>
        <button
          type="button"
          aria-label="Increase"
          aria-disabled={value >= max}
          onClick={() => onChange(Math.min(value + 1, max))}
          className={buttonClass}
        >
          <img src={plusIcon} alt="" width={20} height={20} />
        </button>
      </div>
    </fieldset>
  )
}
