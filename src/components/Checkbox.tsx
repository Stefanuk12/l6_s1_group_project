import { useId, type InputHTMLAttributes } from "react"
import checkIcon from "@/assets/icons/check.svg"
import toggleOffIcon from "@/assets/icons/toggle-off.svg"
import toggleOnIcon from "@/assets/icons/toggle-on.svg"

type ControlProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "checked"> & {
  label: string
  description?: string
  checked: boolean
}

/**
 * A checkbox with a label and an optional help text.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Checkboxes](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/checkboxes)
 *
 * **Figma**
 * - [Block/Checkbox row](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-794)
 */
export function CheckRow({ label, description, ...input }: ControlProps) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <span className="relative size-6 shrink-0">
        <input
          id={id}
          type="checkbox"
          aria-describedby={description ? `${id}-description` : undefined}
          className="peer size-6 cursor-pointer appearance-none rounded-md border border-control bg-input checked:border-[1.5px] checked:border-brand-light checked:bg-brand"
          {...input}
        />
        <img
          src={checkIcon}
          alt=""
          width={17}
          height={17}
          className="pointer-events-none absolute top-[3.5px] left-[3.5px] hidden peer-checked:block"
        />
      </span>
      <ControlText id={id} label={label} description={description} />
    </div>
  )
}

/**
 * An on/off switch with its label on the left.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Toggles](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/toggles)
 *
 * **Figma**
 * - [Block/Toggle row](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-788)
 */
export function ToggleRow({ label, description, ...input }: ControlProps) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <ControlText id={id} label={label} description={description} />
      <span className="relative h-6 w-11 shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          aria-checked={input.checked}
          aria-describedby={description ? `${id}-description` : undefined}
          className="absolute inset-0 cursor-pointer appearance-none rounded-full"
          {...input}
        />
        <img
          src={input.checked ? toggleOnIcon : toggleOffIcon}
          alt=""
          width={44}
          height={24}
          className="pointer-events-none"
        />
      </span>
    </div>
  )
}

function ControlText({ id, label, description }: { id: string; label: string; description?: string }) {
  return (
    <div className="flex min-h-6 min-w-0 flex-1 flex-col justify-center gap-0.5">
      <label htmlFor={id} className="cursor-pointer text-sm">
        {label}
      </label>
      {description && (
        <p id={`${id}-description`} className="text-xs text-muted">
          {description}
        </p>
      )}
    </div>
  )
}
