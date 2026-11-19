/**
 * Loading text that screen readers announce.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**: none
 */
export function Loading({ label = "Loading…", fullScreen = false }: { label?: string; fullScreen?: boolean }) {
  return (
    <output className={`text-sm text-muted ${fullScreen ? "grid min-h-dvh place-items-center" : "block"}`}>
      {label}
    </output>
  )
}
