import { useEffect, useRef, useState, type ReactNode, type SubmitEvent } from "react"
import { useNavigate } from "react-router"
import mapPinIcon from "@/assets/icons/map-pin.svg"
import userIcon from "@/assets/icons/user-muted.svg"
import { ActionBar } from "@/components/ActionBar"
import { AppBar } from "@/components/AppBar"
import { AvailabilityGrid } from "@/components/AvailabilityGrid"
import { CheckRow, ToggleRow } from "@/components/Checkbox"
import { AddChip, RemovableChip } from "@/components/Chip"
import { Field } from "@/components/Field"
import { LoadError } from "@/components/LoadError"
import { Loading } from "@/components/Loading"
import { SearchField } from "@/components/SearchField"
import { SectionHeading } from "@/components/SectionHeading"
import { StepperRow } from "@/components/StepperRow"
import { buttonClass, cardClass, pushedPageClass } from "@/components/styles"
import { areas, roleTypeLabels, type RoleType } from "@/lib/helpers"
import { useProfileDetails, useSaveProfile, useSkills, type ProfileEdits } from "@/lib/queries"

type ProfileData = NonNullable<ReturnType<typeof useProfileDetails>["data"]>
type Skill = NonNullable<ReturnType<typeof useSkills>["data"]>[number]

/**
 * Edit profile (PRO-2 to PRO-5). todo choosing who to volunteer with (pro-6).
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Edit profile](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=142-1947)
 */
export function EditProfile() {
  const profile = useProfileDetails()
  const skills = useSkills()

  if (profile.isSuccess && skills.isSuccess) return <EditProfileForm profile={profile.data} skills={skills.data} />

  return (
    <main className={pushedPageClass}>
      <AppBar title="Edit profile" to="/profile" />
      {profile.isError || skills.isError ? (
        <LoadError
          message="We couldn't load your profile."
          onRetry={() => {
            if (profile.isError) void profile.refetch()
            if (skills.isError) void skills.refetch()
          }}
        />
      ) : (
        <Loading label="Loading your profile…" />
      )}
    </main>
  )
}

function EditProfileForm({ profile, skills }: { profile: ProfileData; skills: Skill[] }) {
  const navigate = useNavigate()
  const save = useSaveProfile()
  const [edits, setEdits] = useState<ProfileEdits>(() => ({
    fullName: profile.fullName,
    location: profile.location ?? "",
    interests: profile.interests,
    areas: profile.areas,
    skillIds: profile.skillIds,
    available: profile.available,
    hoursPerWeek: profile.capacity?.hours_per_week ?? 4,
    sessionsPerMonth: profile.capacity?.sessions_per_month ?? 3,
    onBreak: profile.onBreak,
  }))
  const [nameError, setNameError] = useState<string>()
  const [addingSkills, setAddingSkills] = useState(false)

  // go back to the button that opened "Add skills", instead of the top of the page
  const addedSkills = useRef(false)
  useEffect(() => {
    if (addingSkills) addedSkills.current = true
    else if (addedSkills.current) document.getElementById("add-skill")?.focus()
  }, [addingSkills])

  function update(changes: Partial<ProfileEdits>) {
    setEdits((current) => ({ ...current, ...changes }))
  }

  function removeSkill(id: Skill["id"]) {
    update({ skillIds: toggled(edits.skillIds, id) })
    // the chip is gone, so keep focus nearby instead of losing it to the page
    document.getElementById("add-skill")?.focus()
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!edits.fullName.trim()) {
      setNameError("Enter your name.")
      ;(event.currentTarget.elements.namedItem("fullName") as HTMLElement).focus()
      return
    }

    setNameError(undefined)
    save.mutate(edits, { onSuccess: () => navigate("/profile") })
  }

  if (addingSkills) {
    return (
      <AddSkills
        skills={skills}
        selected={edits.skillIds}
        onToggle={(id) => update({ skillIds: toggled(edits.skillIds, id) })}
        onDone={() => setAddingSkills(false)}
      />
    )
  }

  return (
    <main>
      <form noValidate onSubmit={handleSubmit} className={pushedPageClass}>
        <AppBar title="Edit profile" to="/profile" />

        <div className="flex flex-col gap-4 lg:max-w-2xl">
          <Field
            label="Name"
            name="fullName"
            autoComplete="name"
            icon={userIcon}
            placeholder="Fill out your name"
            maxLength={100}
            value={edits.fullName}
            onChange={(event) => update({ fullName: event.target.value })}
            error={nameError}
          />
          <Field
            label="Location"
            name="location"
            autoComplete="address-level2"
            icon={mapPinIcon}
            placeholder="Fill out your location"
            maxLength={100}
            value={edits.location}
            onChange={(event) => update({ location: event.target.value })}
          />

          <Section title="What I'd like to do">
            <div className={`${cardClass} flex flex-col gap-3 p-4`}>
              <CheckList
                items={Object.keys(roleTypeLabels) as RoleType[]}
                selected={edits.interests}
                label={(role) => roleTypeLabels[role]}
                onChange={(interests) => update({ interests })}
              />
              <div className="border-t border-divider" />
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-3 text-xs text-muted">Where (outdoor roles)</legend>
                <CheckList items={areas} selected={edits.areas} onChange={(areas) => update({ areas })} />
              </fieldset>
            </div>
          </Section>

          <Section title="Skills">
            <div className={`${cardClass} flex flex-wrap gap-2 p-4`}>
              {skills
                .filter((skill) => edits.skillIds.includes(skill.id))
                .map((skill) => (
                  <RemovableChip key={skill.id} label={skill.name} onRemove={() => removeSkill(skill.id)} />
                ))}
              <AddChip id="add-skill" label="Add skill" onClick={() => setAddingSkills(true)} />
            </div>
          </Section>

          <Section title="Availability">
            <div className={`${cardClass} flex flex-col gap-2 p-4`}>
              <p className="text-xs text-muted">Tap the times that suit you.</p>
              <AvailabilityGrid
                available={edits.available}
                onToggle={(slot) => update({ available: new Set(toggled([...edits.available], slot)) })}
              />
            </div>
          </Section>

          <Section title="Time I can give">
            <div className={`${cardClass} flex flex-col gap-4 p-4`}>
              <StepperRow
                label="Hours per week"
                value={edits.hoursPerWeek}
                min={0}
                max={40}
                onChange={(hoursPerWeek) => update({ hoursPerWeek })}
              />
              <StepperRow
                label="Sessions per month"
                value={edits.sessionsPerMonth}
                min={0}
                max={31}
                onChange={(sessionsPerMonth) => update({ sessionsPerMonth })}
              />
              <div className="border-t border-divider" />
              <ToggleRow
                label="Take a break"
                description="Pause reminders and suggestions. Switch it back whenever you're ready."
                checked={edits.onBreak}
                onChange={(event) => update({ onBreak: event.target.checked })}
              />
            </div>
          </Section>

          {save.isError && (
            <p role="alert" className="text-sm text-error">
              We couldn't save your changes. Try again.
            </p>
          )}
        </div>

        <ActionBar>
          <button type="submit" disabled={save.isPending} className={buttonClass("primary")}>
            {save.isPending ? "Saving…" : "Save changes"}
          </button>
        </ActionBar>
      </form>
    </main>
  )
}

/**
 * A step within "Edit profile", so unsaved changes are kept.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Registration- add skills](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=120-2442)
 */
function AddSkills({
  skills,
  selected,
  onToggle,
  onDone,
}: {
  skills: Skill[]
  selected: number[]
  onToggle: (id: number) => void
  onDone: () => void
}) {
  const [search, setSearch] = useState("")
  const main = useRef<HTMLElement>(null)
  const found = skills.filter((skill) =>
    `${skill.name} ${skill.description}`.toLowerCase().includes(search.trim().toLowerCase()),
  )

  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.focus()
  }, [])

  return (
    <main ref={main} tabIndex={-1} aria-label="Add skills" className={`${pushedPageClass} outline-none`}>
      <AppBar title="Add skills" onBack={onDone} />
      <div className="flex flex-col gap-4 lg:max-w-2xl">
        <p className="text-sm text-muted">Pick as many as you like.</p>
        <SearchField label="Search skills" value={search} onChange={setSearch} />
        {found.map((skill) => (
          <CheckRow
            key={skill.id}
            label={skill.name}
            description={skill.description}
            checked={selected.includes(skill.id)}
            onChange={() => onToggle(skill.id)}
          />
        ))}
        <output className="text-sm text-muted">{found.length === 0 && "No skills match your search."}</output>
      </div>
      <ActionBar>
        <button type="button" onClick={onDone} className={buttonClass("primary")}>
          Done
        </button>
      </ActionBar>
    </main>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = title.toLowerCase().replace(/\W+/g, "-")
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <SectionHeading id={id} title={title} />
      {children}
    </section>
  )
}

/** A checkbox per item, for picking any number of them. */
function CheckList<T extends string>({
  items,
  selected,
  label = (item) => item,
  onChange,
}: {
  items: readonly T[]
  selected: readonly T[]
  label?: (item: T) => string
  onChange: (selected: T[]) => void
}) {
  return items.map((item) => (
    <CheckRow
      key={item}
      label={label(item)}
      checked={selected.includes(item)}
      onChange={() => onChange(toggled(selected, item))}
    />
  ))
}

function toggled<T>(items: readonly T[], item: T) {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item]
}
