import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { renderRoute } from "@/test/render"
import { queryResult, supabase } from "@/test/supabase-mock"
import { EditProfile } from "./EditProfile"

vi.mock("@/lib/supabase", () => import("@/test/supabase-mock"))

const profile = {
  full_name: "Jane Smith",
  location: "Newcastle upon Tyne",
  interests: ["litter_picking"],
  areas: ["Beach"],
  on_break: false,
  user_skills: [{ skills: { id: 1, name: "Email" } }],
  availability: [{ weekday: 6, period: "morning" }],
  capacity: { hours_per_week: 4, sessions_per_month: 1 },
  pair_rules: [],
}

const skills = [
  { id: 2, name: "Driving", description: "Holding a valid driving licence" },
  { id: 1, name: "Email", description: "Answering volunteer emails" },
]

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal("scrollTo", vi.fn())
  supabase.from.mockImplementation((relation) => queryResult(relation === "skills" ? skills : profile))
  supabase.rpc.mockResolvedValue({ data: null, error: null })
})

afterEach(() => vi.unstubAllGlobals())

async function open() {
  const user = userEvent.setup()
  const view = renderRoute(<EditProfile />, { path: "/profile/edit" })
  await screen.findByLabelText("Name")
  return { user, ...view }
}

describe("EditProfile", () => {
  it("starts from the saved profile", async () => {
    const { container } = await open()

    expect(screen.getByLabelText("Name")).toHaveValue("Jane Smith")
    expect(screen.getByLabelText("Location")).toHaveValue("Newcastle upon Tyne")
    expect(screen.getByRole("checkbox", { name: "Litter picking" })).toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Admin" })).not.toBeChecked()
    expect(screen.getByRole("button", { name: "Saturday morning" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: "Monday evening" })).toHaveAttribute("aria-pressed", "false")
    expect(screen.getByRole("switch", { name: "Take a break" })).not.toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("saves every change in one call, then goes back to the profile", async () => {
    const { user } = await open()

    await user.clear(screen.getByLabelText("Name"))
    await user.type(screen.getByLabelText("Name"), "Jane Jones")
    await user.click(screen.getByRole("checkbox", { name: "Admin" }))
    await user.click(screen.getByRole("checkbox", { name: "Beach" }))
    await user.click(screen.getByRole("button", { name: "Saturday morning" }))
    await user.click(screen.getByRole("button", { name: "Monday evening" }))
    await user.click(
      within(screen.getByRole("group", { name: "Hours per week" })).getByRole("button", { name: "Increase" }),
    )
    await user.click(screen.getByRole("switch", { name: "Take a break" }))
    await user.click(screen.getByRole("button", { name: "Save changes" }))

    expect(await screen.findByText("Now at /profile")).toBeInTheDocument()
    expect(supabase.rpc).toHaveBeenCalledExactlyOnceWith("save_profile", {
      p_full_name: "Jane Jones",
      p_location: "Newcastle upon Tyne",
      p_interests: ["litter_picking", "admin"],
      p_areas: [],
      p_skill_ids: [1],
      p_availability: [{ weekday: 1, period: "evening" }],
      p_hours_per_week: 5,
      p_sessions_per_month: 1,
      p_on_break: true,
    })
  })

  it("adds and removes skills without losing other changes", async () => {
    const { user, container } = await open()

    await user.type(screen.getByLabelText("Name"), "-Jones")
    await user.click(screen.getByRole("button", { name: "+ Add skill" }))
    expect(screen.getByRole("main")).toHaveFocus()
    expect(await axe(container)).toHaveNoViolations()

    await user.type(screen.getByRole("searchbox", { name: "Search skills" }), "licence")
    expect(screen.queryByRole("checkbox", { name: "Email" })).not.toBeInTheDocument()
    await user.click(screen.getByRole("checkbox", { name: "Driving" }))
    await user.click(screen.getByRole("button", { name: "Done" }))

    expect(screen.getByRole("button", { name: "+ Add skill" })).toHaveFocus()
    expect(screen.getByLabelText("Name")).toHaveValue("Jane Smith-Jones")
    await user.click(screen.getByRole("button", { name: "Remove Email" }))
    await user.click(screen.getByRole("button", { name: "Save changes" }))

    await waitFor(() =>
      expect(supabase.rpc).toHaveBeenCalledWith("save_profile", expect.objectContaining({ p_skill_ids: [2] })),
    )
  })

  it("says when no skills match", async () => {
    const { user } = await open()
    await user.click(screen.getByRole("button", { name: "+ Add skill" }))
    await user.type(screen.getByRole("searchbox", { name: "Search skills" }), "kayaking")
    expect(screen.getByText("No skills match your search.")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(screen.getAllByRole("checkbox")).toHaveLength(2)
  })

  it("stops at the limits", async () => {
    const { user } = await open()
    const sessions = within(screen.getByRole("group", { name: "Sessions per month" }))
    await user.click(sessions.getByRole("button", { name: "Decrease" }))
    await user.click(sessions.getByRole("button", { name: "Decrease" }))
    expect(sessions.getByRole("status")).toHaveTextContent("0")
    expect(sessions.getByRole("button", { name: "Decrease" })).toHaveAttribute("aria-disabled", "true")
  })

  it("needs a name", async () => {
    const { user, container } = await open()
    await user.clear(screen.getByLabelText("Name"))
    await user.type(screen.getByLabelText("Name"), "  ")
    await user.click(screen.getByRole("button", { name: "Save changes" }))

    expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Enter your name.")
    expect(screen.getByLabelText("Name")).toHaveFocus()
    expect(supabase.rpc).not.toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("keeps the changes when saving fails", async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: { message: "boom" } })
    const { user } = await open()
    await user.type(screen.getByLabelText("Name"), "!")
    await user.click(screen.getByRole("button", { name: "Save changes" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't save your changes.")
    expect(screen.getByLabelText("Name")).toHaveValue("Jane Smith!")
  })

  it("offers a retry when loading fails", async () => {
    supabase.from.mockReturnValue(queryResult(null, { message: "boom" }))
    renderRoute(<EditProfile />, { path: "/profile/edit" })
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load your profile.")
  })
})
