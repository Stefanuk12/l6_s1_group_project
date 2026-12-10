import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react"
import errorIcon from "@/assets/icons/error.svg"
import eyeSlashIcon from "@/assets/icons/eye-slash.svg"
import eyeIcon from "@/assets/icons/eye.svg"
import lockIcon from "@/assets/icons/lock-closed.svg"
import selectIcon from "@/assets/icons/select.svg"

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  icon?: string
  error?: string
  /** Shown at the end of the label row, for example "Forgot password?". */
  labelAction?: ReactNode
  trailing?: ReactNode
}

/**
 * Leading-icon label + inline error.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Input Groups > Input With Leading Icon](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/input-groups#component-d6ba419d2b33a8ab4fd662189bfd8a31)
 * - [Application UI > Forms > Input Groups > Input With Validation Error](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/input-groups#component-7a5297f99a5ed22df80939dd1986de5f)
 * - [Application UI > Forms > Sign-in Forms > Simple](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/sign-in-forms#component-766a0bf1b8800d383b6c5b77ef9c626c) (the label row with `labelAction`)
 *
 * **Figma**
 * - [Block/Field](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-738)
 */
export function Field({
  label,
  icon,
  error,
  labelAction,
  trailing,
  id,
  "aria-describedby": describedBy,
  ...input
}: FieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between">
        <label htmlFor={inputId} className="text-sm leading-6 font-medium">
          {label}
        </label>
        {labelAction}
      </div>
      <div
        className={`mt-2 flex items-center gap-1.25 rounded-md border bg-input px-2.5 py-1.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${error ? "border-error" : "border-control"}`}
      >
        {icon && <img src={icon} alt="" width={20} height={20} className="shrink-0" />}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={[error && errorId, describedBy].filter(Boolean).join(" ") || undefined}
          className="min-w-0 flex-1 bg-transparent text-sm text-primary outline-none placeholder:text-muted"
          {...input}
        />
        {error && <img src={errorIcon} alt="" width={16} height={16} className="shrink-0" />}
        {trailing}
      </div>
      {error && (
        <p id={errorId} className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  )
}

type PasswordFieldProps = Omit<FieldProps, "icon" | "type" | "trailing">

/**
 * A password field that lets the user toggle the text visibility.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Input Groups > Input With Trailing Icon](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/input-groups#component-474bd025b849b44eb3c46df09a496b7a)
 *
 * **Figma**
 * - [Password field](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=9-1510)
 */
export function PasswordField(props: PasswordFieldProps) {
  const [shown, setShown] = useState(false)
  return (
    <Field
      {...props}
      icon={lockIcon}
      type={shown ? "text" : "password"}
      placeholder="••••••••"
      trailing={
        <button
          type="button"
          aria-label={`Show ${props.label.toLowerCase()}`}
          aria-pressed={shown}
          onClick={() => setShown(!shown)}
          className="shrink-0 rounded"
        >
          <img src={shown ? eyeSlashIcon : eyeIcon} alt="" width={24} height={24} />
        </button>
      }
    />
  )
}

/**
 * A native select with a label and inline error.
 *
 * Pass `options` as value -> label (e.g. `roleTypeLabels`), and a `placeholder` for the empty first choice.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Select field](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-809)
 */
export function SelectField({
  label,
  error,
  id,
  options,
  placeholder,
  ...select
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label: string
  error?: string
  options: Record<string, string>
  placeholder?: string
}) {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <div className="flex flex-col">
      <label htmlFor={selectId} className="text-sm leading-6 font-medium">
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${selectId}-error` : undefined}
          className={`w-full appearance-none rounded-md border bg-input py-1.5 pr-9 pl-2.5 text-sm text-primary ${error ? "border-error" : "border-control"}`}
          {...select}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {Object.entries(options).map(([value, optionLabel]) => (
            <option key={value} value={value}>
              {optionLabel}
            </option>
          ))}
        </select>
        <img
          src={selectIcon}
          alt=""
          width={16}
          height={16}
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2"
        />
      </div>
      {error && (
        <p id={`${selectId}-error`} className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * A multi-line text box with a label and inline error.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Block/Text area](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-815)
 */
export function TextAreaField({
  label,
  error,
  id,
  ...textarea
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  const generatedId = useId()
  const textareaId = id ?? generatedId

  return (
    <div className="flex flex-col">
      <label htmlFor={textareaId} className="text-sm leading-6 font-medium">
        {label}
      </label>
      <textarea
        id={textareaId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${textareaId}-error` : undefined}
        className={`mt-2 min-h-21 rounded-md border bg-input px-3 py-2.5 text-sm text-primary placeholder:text-muted ${error ? "border-error" : "border-control"}`}
        {...textarea}
      />
      {error && (
        <p id={`${textareaId}-error`} className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  )
}
