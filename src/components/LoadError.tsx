import { buttonClass } from "./styles"

/**
 * An error message with a "Try again" button.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**: none
 */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col gap-3">
      <p className="text-sm text-error">{message}</p>
      <button type="button" onClick={onRetry} className={buttonClass("secondary")}>
        Try again
      </button>
    </div>
  )
}
