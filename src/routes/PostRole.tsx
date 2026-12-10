import { useState, type SubmitEvent } from "react"
import { useNavigate } from "react-router"
import mapPinIcon from "@/assets/icons/map-pin.svg"
import { ActionBar } from "@/components/ActionBar"
import { AppBar } from "@/components/AppBar"
import { Chip } from "@/components/Chip"
import { Field, SelectField, TextAreaField } from "@/components/Field"
import { StepperRow } from "@/components/StepperRow"
import { buttonClass, pushedPageClass } from "@/components/styles"
import {
  formatLabels,
  londonToday,
  londonToIso,
  roleTypeLabels,
  validateOpportunity,
  type OpportunityDraft,
  type OpportunityField,
  type OpportunityFormat,
  type RoleType,
} from "@/lib/helpers"
import { useCreateOpportunity } from "@/lib/queries"

// in order of focus priority
const fieldOrder: OpportunityField[] = ["roleType", "title", "date", "start", "end", "place"]

const placePlaceholders: Record<OpportunityFormat, string> = {
  outdoor: "e.g. Longsands, Tynemouth",
  office: "e.g. Civic Centre, Newcastle",
  remote: "e.g. Microsoft Teams (optional)",
}

/**
 * Post a role (ADM-2). todo skills needed, repeats, session lead and rostering rules (ORG-2).
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Post a role](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=60-543)
 */
export function PostRole() {
  const navigate = useNavigate()
  const create = useCreateOpportunity()
  const [draft, setDraft] = useState<OpportunityDraft>({
    roleType: "",
    title: "",
    description: "",
    date: "",
    start: "10:00",
    end: "12:00",
    format: "outdoor",
    place: "",
    capacity: 15,
  })
  const [errors, setErrors] = useState<Partial<Record<OpportunityField, string>>>({})
  const [saving, setSaving] = useState<"draft" | "open">()

  function update(changes: Partial<OpportunityDraft>) {
    setDraft((current) => ({ ...current, ...changes }))
  }

  function save(form: HTMLFormElement, status: "draft" | "open") {
    const found = validateOpportunity(draft, { publish: status === "open" })
    setErrors(found)

    const first = fieldOrder.find((field) => found[field])
    if (first) {
      ;(form.elements.namedItem(first) as HTMLElement).focus()
      return
    }

    setSaving(status)
    create.mutate(
      {
        roleType: draft.roleType as RoleType,
        title: draft.title.trim(),
        description: draft.description.trim(),
        format: draft.format,
        place: draft.place.trim(),
        startsAt: londonToIso(draft.date, draft.start),
        endsAt: londonToIso(draft.date, draft.end),
        capacity: draft.capacity,
        status,
      },
      { onSuccess: () => navigate("/organise") },
    )
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    save(event.currentTarget, "open")
  }

  return (
    <main>
      <form noValidate onSubmit={handleSubmit} className={pushedPageClass}>
        <AppBar title="Post a role" to="/organise" />

        <div className="flex flex-col gap-4 lg:max-w-2xl">
          <SelectField
            label="Role type"
            name="roleType"
            value={draft.roleType}
            onChange={(event) => update({ roleType: event.target.value as RoleType })}
            error={errors.roleType}
            options={roleTypeLabels}
            placeholder="Choose a role type"
          />

          <Field
            label="Title"
            name="title"
            placeholder="e.g. Tynemouth beach clean"
            maxLength={120}
            value={draft.title}
            onChange={(event) => update({ title: event.target.value })}
            error={errors.title}
          />

          <TextAreaField
            label="Description"
            name="description"
            placeholder="What will volunteers be doing?"
            maxLength={4000}
            rows={3}
            value={draft.description}
            onChange={(event) => update({ description: event.target.value })}
          />

          <Field
            label="Date"
            name="date"
            type="date"
            min={londonToday()}
            value={draft.date}
            onChange={(event) => update({ date: event.target.value })}
            error={errors.date}
          />

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Start"
              name="start"
              type="time"
              value={draft.start}
              onChange={(event) => update({ start: event.target.value })}
              error={errors.start}
            />
            <Field
              label="End"
              name="end"
              type="time"
              value={draft.end}
              onChange={(event) => update({ end: event.target.value })}
              error={errors.end}
            />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm leading-6 font-medium">Where</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(formatLabels) as OpportunityFormat[]).map((format) => (
                <Chip
                  key={format}
                  label={formatLabels[format]}
                  selected={draft.format === format}
                  onClick={() => update({ format })}
                />
              ))}
            </div>
          </fieldset>

          <Field
            label="Place"
            name="place"
            icon={mapPinIcon}
            placeholder={placePlaceholders[draft.format]}
            maxLength={200}
            value={draft.place}
            onChange={(event) => update({ place: event.target.value })}
            error={errors.place}
          />

          <StepperRow
            label="Volunteers needed"
            value={draft.capacity}
            min={1}
            max={500}
            onChange={(capacity) => update({ capacity })}
          />

          {create.isError && (
            <p role="alert" className="text-sm text-error">
              {saving === "draft" ? "We couldn't save your draft." : "We couldn't publish this role."} Try again.
            </p>
          )}
        </div>

        <ActionBar>
          <button
            type="button"
            disabled={create.isPending}
            onClick={(event) => save(event.currentTarget.form!, "draft")}
            className={buttonClass("secondary")}
          >
            {create.isPending && saving === "draft" ? "Saving…" : "Save draft"}
          </button>
          <button type="submit" disabled={create.isPending} className={buttonClass("primary")}>
            {create.isPending && saving === "open" ? "Publishing…" : "Publish"}
          </button>
        </ActionBar>
      </form>
    </main>
  )
}
