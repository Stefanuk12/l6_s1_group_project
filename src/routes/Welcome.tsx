import { useEffect, useId, useRef, useState, type SubmitEvent } from "react"
import { Link, useNavigate } from "react-router"
import checkIcon from "@/assets/icons/check.svg"
import logo from "@/assets/logo.svg"
import { AddChip, Chip, RemovableChip } from "@/components/Chip"
import { LoadError } from "@/components/LoadError"
import { Loading } from "@/components/Loading"
import { RoleIcon } from "@/components/RoleIcon"
import { buttonClass, linkClass } from "@/components/styles"
import { areas, roleTypeDescriptions, roleTypeLabels, toggled, welcomeFlag, type RoleType } from "@/lib/helpers"
import { useProfileDetails, useSaveProfile, useSkills } from "@/lib/queries"
import { AddSkills } from "./EditProfile"

type ProfileData = NonNullable<ReturnType<typeof useProfileDetails>["data"]>
type Skill = NonNullable<ReturnType<typeof useSkills>["data"]>[number]

const mainClass = "mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-16 pb-8 sm:justify-center sm:py-12"

/**
 * Skippable, one-time user onboarding after sign up: pick interess, places, skills (AUTH-1, PRO-2).
 *
 * No back button, deviates from design since the account already exists atp.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Sign-in Forms > Simple](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/sign-in-forms#component-766a0bf1b8800d383b6c5b77ef9c626c)
 *
 * **Figma**
 * - [Registration - interests](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=52-452)
 */
export function Welcome() {
  const profile = useProfileDetails()
  const skills = useSkills()

  // once per acc
  useEffect(() => sessionStorage.removeItem(welcomeFlag), [])

  if (profile.isSuccess && skills.isSuccess) return <WelcomeForm profile={profile.data} skills={skills.data} />

  return (
    <main className={mainClass}>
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

function WelcomeForm({ profile, skills }: { profile: ProfileData; skills: Skill[] }) {
  const navigate = useNavigate()
  const save = useSaveProfile()
  const [interests, setInterests] = useState<RoleType[]>(profile.interests)
  const [chosenAreas, setChosenAreas] = useState<string[]>(profile.areas)
  const [skillIds, setSkillIds] = useState<number[]>(profile.skillIds)
  const [addingSkills, setAddingSkills] = useState(false)

  // proper back button functionality..
  const addedSkills = useRef(false)
  useEffect(() => {
    if (addingSkills) addedSkills.current = true
    else if (addedSkills.current) document.getElementById("add-skill")?.focus()
  }, [addingSkills])

  function removeSkill(id: Skill["id"]) {
    setSkillIds(toggled(skillIds, id))
    document.getElementById("add-skill")?.focus()
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    save.mutate(
      {
        fullName: profile.fullName,
        location: profile.location ?? "",
        interests,
        areas: chosenAreas,
        skillIds,
        available: profile.available,
        hoursPerWeek: profile.capacity?.hours_per_week ?? 4,
        sessionsPerMonth: profile.capacity?.sessions_per_month ?? 3,
        onBreak: profile.onBreak,
      },
      { onSuccess: () => navigate("/start") },
    )
  }

  if (addingSkills) {
    return (
      <AddSkills
        skills={skills}
        selected={skillIds}
        onToggle={(id) => setSkillIds(toggled(skillIds, id))}
        onDone={() => setAddingSkills(false)}
      />
    )
  }

  return (
    <main className={mainClass}>
      <header className="flex flex-col items-center text-center">
        <img src={logo} alt="" width={52} height={52} />
        <h1 className="mt-2.5 text-3xl leading-9 font-bold tracking-[-0.783px]">What would you like to help with?</h1>
        <p className="mt-2 text-sm text-muted">Pick as many as you like. You can change this later in your profile.</p>
      </header>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">What would you like to help with?</legend>
          {(Object.keys(roleTypeLabels) as RoleType[]).map((role) => (
            <RoleCard
              key={role}
              role={role}
              checked={interests.includes(role)}
              onChange={() => setInterests(toggled(interests, role))}
            />
          ))}
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-base font-semibold">Where would you like to help?</legend>
          <div className="flex flex-wrap gap-2">
            {areas.map((area) => (
              <Chip
                key={area}
                label={area}
                selected={chosenAreas.includes(area)}
                onClick={() => setChosenAreas(toggled(chosenAreas, area))}
              />
            ))}
          </div>
        </fieldset>

        <section aria-labelledby="welcome-skills" className="flex flex-col gap-2">
          <h2 id="welcome-skills" className="text-base font-semibold">
            Any skills? (optional)
          </h2>
          <div className="flex flex-wrap gap-2">
            {skills
              .filter((skill) => skillIds.includes(skill.id))
              .map((skill) => (
                <RemovableChip key={skill.id} label={skill.name} onRemove={() => removeSkill(skill.id)} />
              ))}
            <AddChip id="add-skill" label="Add skill" onClick={() => setAddingSkills(true)} />
          </div>
        </section>

        {save.isError && (
          <p role="alert" className="text-sm text-error">
            We couldn't save your choices. Try again.
          </p>
        )}

        <div className="flex flex-col items-center gap-4">
          <button type="submit" disabled={save.isPending} className={buttonClass("primary")}>
            {save.isPending ? "Saving…" : "Continue"}
          </button>
          <Link to="/start" className={linkClass}>
            Skip for now
          </Link>
        </div>
      </form>
    </main>
  )
}

/** A whole card that works as one checkbox, with the role's icon and a line about it. */
function RoleCard({ role, checked, onChange }: { role: RoleType; checked: boolean; onChange: () => void }) {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 rounded-lg border border-control bg-input p-3.5 has-checked:border-[1.5px] has-checked:border-brand-light has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
    >
      <RoleIcon roleType={role} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id={`${id}-label`} className="text-sm font-medium">
          {roleTypeLabels[role]}
        </span>
        <span id={`${id}-description`} className="text-xs text-muted">
          {roleTypeDescriptions[role]}
        </span>
      </span>
      <span className="relative size-6 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-description`}
          className="peer size-6 cursor-pointer appearance-none rounded-md border border-control bg-input outline-none checked:border-[1.5px] checked:border-brand-light checked:bg-brand"
        />
        <img
          src={checkIcon}
          alt=""
          width={17}
          height={17}
          className="pointer-events-none absolute top-[3.5px] left-[3.5px] hidden peer-checked:block"
        />
      </span>
    </label>
  )
}
