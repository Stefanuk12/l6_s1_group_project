import clearIcon from "@/assets/icons/clear.svg"
import searchIcon from "@/assets/icons/search.svg"

/**
 * A search box with a clear all (x) button.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Input Groups > Input With Leading Icon](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/input-groups#component-d6ba419d2b33a8ab4fd662189bfd8a31)
 *
 * **Figma**
 * - [Block/Search field](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-819)
 */
export function SearchField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-control bg-input px-3 py-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
      <img src={searchIcon} alt="" width={20} height={20} className="shrink-0" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm text-primary outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="-m-1 flex size-6 shrink-0 items-center justify-center rounded"
        >
          <img src={clearIcon} alt="" width={16} height={16} />
        </button>
      )}
    </div>
  )
}
