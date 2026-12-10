import { Link } from "react-router"
import plusIcon from "@/assets/icons/plus.svg"
import attendanceIcon from "@/assets/icons/tool-attendance.svg"
import calendarIcon from "@/assets/icons/tool-calendar.svg"
import usersIcon from "@/assets/icons/users.svg"
import { Badge } from "@/components/Badge"
import { cardClass } from "@/components/styles"
import { LinkRow } from "@/components/LinkRow"
import { SectionHeading } from "@/components/SectionHeading"
import { pageClass } from "@/components/styles"
import { ProgressBar } from "@/components/ProgressBar"
import { RoleIcon } from "@/components/RoleIcon"
import { LoadError } from "@/components/LoadError"
import { Loading } from "@/components/Loading"
import { formatSessionStart } from "@/lib/helpers"
import { opportunityBadge } from "@/lib/helpers"
import { useMyOpportunities } from "@/lib/queries"

/**
 * The organiser dashboard (ADM-1).
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Organise](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=59-579)
 */
export function Organise() {
  const query = useMyOpportunities()

  return (
    <main className={`${pageClass} gap-4 lg:gap-6`}>
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Organise</h1>
        <Link
          to="/organise/new"
          className="flex items-center gap-1.5 rounded-[20px] bg-brand py-2.25 pr-3.5 pl-3 text-sm font-semibold hover:bg-brand/85"
        >
          <img src={plusIcon} alt="" width={20} height={20} />
          Post a role
        </Link>
      </header>

      {query.isPending && <Loading label="Loading your opportunities…" />}
      {query.isError && (
        <LoadError message="We couldn't load your opportunities." onRetry={() => void query.refetch()} />
      )}
      {query.isSuccess && (
        <dl className="flex gap-3 lg:gap-6">
          <Stat label="Sessions" value={query.data.summary.sessions} />
          <Stat label="Volunteers" value={query.data.summary.volunteers} />
          <Stat label="Spaces open" value={query.data.summary.spacesOpen} />
        </dl>
      )}

      {/* Desktop specific */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start lg:gap-6">
        {query.isSuccess && (
          <section aria-labelledby="your-opportunities" className="flex flex-col gap-2">
            <SectionHeading id="your-opportunities" title="Your opportunities" />
            {query.data.opportunities.length === 0 ? (
              <div className={`${cardClass} flex flex-col items-center gap-1 p-6 text-center`}>
                <p className="text-sm font-semibold">No upcoming opportunities</p>
                <p className="text-xs text-muted">Post a role and it will show here.</p>
              </div>
            ) : (
              <ul className={`${cardClass} divide-y divide-divider`}>
                {query.data.opportunities.map((opportunity) => (
                  <OpportunityRow key={opportunity.id} opportunity={opportunity} />
                ))}
              </ul>
            )}
          </section>
        )}

        <section aria-labelledby="organiser-tools" className="flex flex-col gap-2 lg:col-start-2">
          <SectionHeading id="organiser-tools" title="Organiser tools" />
          <ul className={`${cardClass} divide-y divide-divider`}>
            {tools.map((tool) => (
              <li key={tool.to}>
                <LinkRow {...tool} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}

const tools = [
  {
    to: "/organise/whos-free",
    icon: calendarIcon,
    title: "Who's free?",
    description: "Find volunteers for an open session",
  },
  {
    to: "/organise/team",
    icon: usersIcon,
    title: "Team and data",
    description: "Volunteers, roles and data requests",
  },
  {
    to: "/organise/attendance",
    icon: attendanceIcon,
    title: "Attendance",
    description: "Mark who turned up to a session",
  },
]

type MyOpportunity = NonNullable<ReturnType<typeof useMyOpportunities>["data"]>["opportunities"][number]

function OpportunityRow({ opportunity }: { opportunity: MyOpportunity }) {
  const badge = opportunityBadge(opportunity, opportunity.filled)
  return (
    <li>
      <Link to={`/organise/${opportunity.id}`} className="flex items-start gap-3 px-4 py-3 hover:bg-screen/40">
        <RoleIcon roleType={opportunity.role_type} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start gap-2">
            <p className="flex-1 text-sm font-semibold">{opportunity.title}</p>
            <Badge tone={badge.tone}>{badge.label}</Badge>
          </div>
          <p className="text-xs text-muted">{formatSessionStart(opportunity.starts_at)}</p>
          <ProgressBar value={opportunity.filled} max={opportunity.capacity} />
        </div>
      </Link>
    </li>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-1 flex-col-reverse items-center gap-0.5 rounded-lg border border-divider bg-input p-3 lg:p-5">
      <dt className="text-xs text-muted lg:text-sm">{label}</dt>
      <dd className="text-xl font-semibold lg:text-2xl">{value}</dd>
    </div>
  )
}
