import { fireEvent, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { renderRoute } from "@/test/render"
import { supabase } from "@/test/supabase-mock"
import { PostRole } from "./PostRole"

vi.mock("@/lib/supabase", () => import("@/test/supabase-mock"))

const insert = vi.fn<(row: unknown) => Promise<{ data: null; error: unknown }>>()

beforeEach(() => {
  vi.resetAllMocks()
  insert.mockResolvedValue({ data: null, error: null })
  supabase.from.mockReturnValue({ insert })
})

function open() {
  const user = userEvent.setup()
  const view = renderRoute(<PostRole />, { path: "/organise/new" })
  return { user, ...view }
}

async function fillIn(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(screen.getByLabelText("Role type"), "Litter picking")
  await user.type(screen.getByLabelText("Title"), "Tynemouth beach clean")
  await user.type(screen.getByLabelText("Description"), "Bring gloves")

  // jsdom has no date or time pickers to click through
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2099-07-01" } })
  fireEvent.change(screen.getByLabelText("Start"), { target: { value: "09:30" } })
  fireEvent.change(screen.getByLabelText("End"), { target: { value: "12:00" } })
}

describe("PostRole", () => {
  it("publishes the role in Newcastle time, then goes back to Organise", async () => {
    const { user, container } = open()
    expect(await axe(container)).toHaveNoViolations()

    await fillIn(user)
    await user.type(screen.getByLabelText("Place"), "Longsands, Tynemouth")
    await user.click(
      within(screen.getByRole("group", { name: "Volunteers needed" })).getByRole("button", { name: "Decrease" }),
    )
    await user.click(screen.getByRole("button", { name: "Publish" }))

    expect(await screen.findByText("Now at /organise")).toBeInTheDocument()
    expect(supabase.from).toHaveBeenCalledWith("opportunities")
    expect(insert).toHaveBeenCalledExactlyOnceWith({
      role_type: "litter_picking",
      title: "Tynemouth beach clean",
      description: "Bring gloves",
      format: "outdoor",
      place: "Longsands, Tynemouth",
      starts_at: "2099-07-01T08:30:00.000Z",
      ends_at: "2099-07-01T11:00:00.000Z",
      capacity: 14,
      status: "open",
    })
  })

  it("shows what's missing and focuses the first problem", async () => {
    const { user } = open()

    await user.click(screen.getByRole("button", { name: "Publish" }))

    expect(screen.getByLabelText("Role type")).toHaveFocus()
    expect(screen.getByLabelText("Role type")).toHaveAccessibleDescription("Choose a role type.")
    expect(screen.getByLabelText("Title")).toHaveAccessibleDescription("Enter a title.")
    expect(screen.getByLabelText("Date")).toHaveAccessibleDescription("Choose a date.")
    expect(screen.getByLabelText("Place")).toHaveAccessibleDescription("Enter a place.")
    expect(insert).not.toHaveBeenCalled()
  })

  it("saves a draft without a place", async () => {
    const { user } = open()

    await fillIn(user)
    await user.click(screen.getByRole("button", { name: "Save draft" }))

    expect(await screen.findByText("Now at /organise")).toBeInTheDocument()
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ place: "", status: "draft" }))
  })

  it("publishes a remote role without a place", async () => {
    const { user } = open()

    await fillIn(user)
    await user.click(screen.getByRole("button", { name: "Remote", pressed: false }))
    await user.click(screen.getByRole("button", { name: "Publish" }))

    expect(await screen.findByText("Now at /organise")).toBeInTheDocument()
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ format: "remote", place: "" }))
  })

  it("says so when publishing fails", async () => {
    insert.mockResolvedValue({ data: null, error: { message: "boom" } })
    const { user } = open()

    await fillIn(user)
    await user.type(screen.getByLabelText("Place"), "Longsands")
    await user.click(screen.getByRole("button", { name: "Publish" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't publish this role. Try again.")
  })
})
