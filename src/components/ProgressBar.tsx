/**
 * Spaces filled, for example "12 of 15". Full sessions use the lighter green.
 *
 * **Tailwind Plus**
 * - [Application UI > Navigation > Progress Bars > Progress Bar](https://tailwindcss.com/plus/ui-blocks/application-ui/navigation/progress-bars#component-fb8133472e65a46eb2d7f1acc52f93e5)
 *
 * **Figma**
 * - [Block/Progress](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=105-1894)
 */
export function ProgressBar({ value, max }: { value: number; max: number }) {
  const full = value >= max
  return (
    <div className="flex items-center gap-2">
      <progress
        value={Math.min(value, max)}
        max={max}
        aria-label="Spaces filled"
        aria-valuetext={`${value} of ${max} spaces filled`}
        className={`h-1.5 flex-1 appearance-none overflow-hidden rounded-[3px] bg-screen [&::-webkit-progress-bar]:bg-screen ${
          full
            ? "[&::-moz-progress-bar]:bg-brand-light [&::-webkit-progress-value]:bg-brand-light"
            : "[&::-moz-progress-bar]:bg-brand [&::-webkit-progress-value]:bg-brand"
        }`}
      />
      <span aria-hidden="true" className="text-xs whitespace-nowrap text-secondary">
        {value} of {max}
      </span>
    </div>
  )
}
