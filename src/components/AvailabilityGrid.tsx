import tickSmallIcon from "@/assets/icons/tick-small.svg"
import tickIcon from "@/assets/icons/tick.svg"
import { periods, slotKey, weekdays, type Period, type Slot, type Weekday } from "@/lib/helpers"

type AvailabilityGridProps = {
  available: ReadonlySet<Slot>
  onToggle?: (slot: Slot) => void
}

/**
 * The weekday by time-of-day grid. Read-only unless `onToggle` is passed.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Availability card](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=28-174)
 * - [Block/Grid cell](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-787)
 */
export function AvailabilityGrid({ available, onToggle }: AvailabilityGridProps) {
  return (
    <div className="flex flex-col gap-2">
      <table className="-m-1 w-[calc(100%+0.5rem)] table-fixed border-separate border-spacing-x-1 border-spacing-y-1">
        <caption className="sr-only">When I'm available each week</caption>
        <thead>
          <tr>
            <th scope="col" className="w-20">
              <span className="sr-only">Time of day</span>
            </th>
            {weekdays.map((weekday) => (
              <WeekdayHeading key={weekday.day} weekday={weekday} />
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((period) => (
            <PeriodRow key={period.id} period={period} available={available} onToggle={onToggle} />
          ))}
        </tbody>
      </table>
      <Legend />
    </div>
  )
}

function WeekdayHeading({ weekday }: { weekday: Weekday }) {
  return (
    <th scope="col" className="text-xs font-normal text-muted">
      <abbr title={weekday.long} className="no-underline">
        {weekday.short}
      </abbr>
    </th>
  )
}

function PeriodRow({ period, available, onToggle }: AvailabilityGridProps & { period: Period }) {
  return (
    <tr>
      <th scope="row" className="pt-1 text-left text-xs font-normal">
        <span className="block text-secondary">{period.label}</span>
        <span className="block text-muted">{period.times}</span>
      </th>
      {weekdays.map((weekday) => (
        <SlotCell key={weekday.day} weekday={weekday} period={period} available={available} onToggle={onToggle} />
      ))}
    </tr>
  )
}

function SlotCell({
  weekday,
  period,
  available,
  onToggle,
}: AvailabilityGridProps & { weekday: Weekday; period: Period }) {
  const slot = slotKey(weekday.day, period.id)
  const isAvailable = available.has(slot)
  return (
    <td className="pt-1">
      {onToggle ? (
        <ToggleCell
          label={`${weekday.long} ${period.label.toLowerCase()}`}
          available={isAvailable}
          onToggle={() => onToggle(slot)}
        />
      ) : (
        <ReadOnlyCell available={isAvailable} />
      )}
    </td>
  )
}

function ReadOnlyCell({ available }: { available: boolean }) {
  return (
    <div className={`${cellClass(available)} border-divider`}>
      {available && <Tick />}
      <span className="sr-only">{available ? "Available" : "Unavailable"}</span>
    </div>
  )
}

function ToggleCell({ label, available, onToggle }: { label: string; available: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={available}
      aria-label={label}
      onClick={onToggle}
      className={`${cellClass(available)} cursor-pointer border-control hover:border-brand-light`}
    >
      {available && <Tick />}
    </button>
  )
}

function cellClass(available: boolean) {
  return `flex h-7 w-full items-center justify-center rounded-md border ${available ? "bg-brand" : "bg-screen"}`
}

function Tick() {
  return <img src={tickIcon} alt="" width={14} height={14} />
}

function Legend() {
  return (
    <div aria-hidden="true" className="flex gap-4 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <span className="flex size-3 items-center justify-center rounded-[3px] border border-divider bg-brand">
          <img src={tickSmallIcon} alt="" width={8} height={8} />
        </span>
        Available
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-3 rounded-[3px] border border-divider bg-screen" />
        Unavailable
      </span>
    </div>
  )
}
