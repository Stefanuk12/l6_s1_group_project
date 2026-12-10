import type { ReactNode } from "react"
import { Link } from "react-router"
import bellIcon from "@/assets/icons/bell.svg"
import chevronIcon from "@/assets/icons/chevron-right.svg"
import cogIcon from "@/assets/icons/cog.svg"
import { AvailabilityGrid } from "@/components/AvailabilityGrid"
import { Badge } from "@/components/Badge"
import { buttonClass } from "@/components/styles"
import { cardClass } from "@/components/styles"
import { DetailRow } from "@/components/DetailRow"
import { detailListClass } from "@/components/styles"
import { SectionHeading } from "@/components/SectionHeading"
import { pageClass } from "@/components/styles"
import { LoadError } from "@/components/LoadError"
import { Loading } from "@/components/Loading"
import { shortName } from "@/lib/helpers"
import { roleTypeLabels } from "@/lib/helpers"
import { useProfileDetails } from "@/lib/queries"
import { supabase } from "@/lib/supabase"

/**
 * My profile (PRO-1). todo choosing who to volunteer with (pro-6).
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [My profile](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=397-3186)
 */
export function Profile() {
  const query = useProfileDetails()

  return (
    <main className={`${pageClass} gap-6`}>
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">My profile</h1>
        <Link
          to="/settings"
          aria-label="Settings"
          className="flex size-11 items-center justify-center rounded-full border border-control bg-input hover:bg-screen lg:hidden"
        >
          <img src={cogIcon} alt="" width={24} height={24} />
        </Link>
      </header>

      {query.isPending && <Loading label="Loading your profile…" />}
      {query.isError && <LoadError message="We couldn't load your profile." onRetry={() => void query.refetch()} />}

      <div className="flex flex-col gap-6 lg:max-w-2xl">
        {query.isSuccess && <ProfileSections profile={query.data} />}
        <Section title="Settings">
          <Link to="/settings" className={`${cardClass} flex items-center gap-3 px-4 py-3 hover:bg-screen/40`}>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-divider bg-screen">
              <img src={bellIcon} alt="" width={20} height={20} />
            </span>
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="text-sm font-semibold">Settings and privacy</span>
              <span className="text-xs text-muted">Notifications and your data</span>
            </span>
            <img src={chevronIcon} alt="" width={16} height={16} />
          </Link>
        </Section>
      </div>

      <button
        type="button"
        onClick={() => void supabase.auth.signOut()}
        className={`${buttonClass("danger")} lg:w-auto lg:self-start lg:px-8`}
      >
        Log out
      </button>
    </main>
  )
}

type ProfileData = NonNullable<ReturnType<typeof useProfileDetails>["data"]>

function ProfileSections({ profile }: { profile: ProfileData }) {
  return (
    <>
      <Section title="Details" action={{ label: "Edit", to: "/profile/edit" }}>
        <dl className={detailListClass}>
          <DetailRow label="Name">{profile.fullName}</DetailRow>
          <DetailRow label="Location">{profile.location || "Not set"}</DetailRow>
        </dl>
      </Section>

      <Section title="What I'd like to do">
        <div className={`${cardClass} flex flex-col gap-3 p-4`}>
          <Chips items={profile.interests.map((interest) => roleTypeLabels[interest])} empty="No role types chosen" />
          <div className="border-t border-divider" />
          <h3 className="text-xs font-normal text-muted">Where (outdoor roles)</h3>
          <Chips items={profile.areas} empty="No areas chosen" />
        </div>
      </Section>

      <Section title="Skills">
        <div className={`${cardClass} p-4`}>
          <Chips items={profile.skills} empty="No skills added" />
        </div>
      </Section>

      <Section title="Availability">
        <div className={`${cardClass} p-4`}>
          <AvailabilityGrid available={profile.available} />
        </div>
      </Section>

      <Section title="Time I can give">
        <dl className={detailListClass}>
          <DetailRow label="Hours per week">
            {profile.capacity ? `Up to ${profile.capacity.hours_per_week} hours` : "Not set"}
          </DetailRow>
          <DetailRow label="Sessions per month">
            {profile.capacity ? `No more than ${profile.capacity.sessions_per_month}` : "Not set"}
          </DetailRow>
          <DetailRow label="Status">
            {profile.onBreak ? <Badge>On a break</Badge> : <Badge tone="primary">Available</Badge>}
          </DetailRow>
        </dl>
      </Section>

      <Section title="Volunteering with others">
        <dl className={detailListClass}>
          <DetailRow label="Together with">{profile.together.map(shortName).join(", ") || "No one"}</DetailRow>
          <DetailRow label="Not at the same time as">
            {profile.notSameTime.map(shortName).join(", ") || "No one"}
          </DetailRow>
        </dl>
        <p className="text-xs text-muted">Only organisers can see this. It helps them roster you fairly.</p>
      </Section>
    </>
  )
}

function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: { label: string; to: string }
  children: ReactNode
}) {
  const id = title.toLowerCase().replace(/\W+/g, "-")
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <SectionHeading id={id} title={title} action={action} />
      {children}
    </section>
  )
}

function Chips({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-muted">{empty}</p>
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item}>
          <Badge>{item}</Badge>
        </li>
      ))}
    </ul>
  )
}
