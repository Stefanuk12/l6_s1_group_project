import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { Chip } from "./Chip"
import { EmptyState } from "./EmptyState"
import { SelectField, TextAreaField } from "./Field"
import { InfoLine } from "./InfoLine"
import { PersonRow } from "./PersonRow"

// shared components that no screen uses yet, so nothing else covers them
describe("shared components", () => {
  it("have no accessibility violations", async () => {
    const { container } = render(
      <main>
        <h1>Components</h1>
        <Chip label="All" selected onClick={() => {}} />
        <SelectField label="Role type" error="Choose a role type." options={{ admin: "Admin" }} />
        <SelectField label="Format" options={{ remote: "Remote" }} placeholder="Choose a format" defaultValue="" />
        <TextAreaField label="Description" error="Enter a description." />
        <PersonRow name="Priya M." note="Goes with Alex P.">
          <button type="button">Invite</button>
        </PersonRow>
        <InfoLine>You decide who to invite.</InfoLine>
        <EmptyState title="No opportunities found" subtitle="Try a different role type." />
      </main>,
    )

    expect(screen.getByRole("combobox", { name: "Role type" })).toHaveAccessibleDescription("Choose a role type.")
    expect(screen.getByRole("textbox", { name: "Description" })).toHaveAccessibleDescription("Enter a description.")
    expect(screen.getByRole("button", { name: "All", pressed: true })).toBeInTheDocument()
    expect(screen.getByText("PM")).toHaveAttribute("aria-hidden", "true")
    expect(await axe(container)).toHaveNoViolations()
  })

  it("chips report presses", async () => {
    const onClick = vi.fn<() => void>()
    render(<Chip label="Events" selected={false} onClick={onClick} />)
    await userEvent.setup().click(screen.getByRole("button", { name: "Events", pressed: false }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
