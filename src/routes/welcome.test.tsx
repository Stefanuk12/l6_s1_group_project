import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { welcomeFlag } from "@/lib/helpers"
import { renderRoute } from "@/test/render"
import { queryResult, supabase } from "@/test/supabase-mock"
import { Welcome } from "./Welcome"

vi.mock("@/lib/supabase", () => import("@/test/supabase-mock"))

const newProfile = {
  full_name: "Amy Clarke",
  location: null,
  interests: [],
  areas: [],
  on_break: false,
  user_skills: [],
  availability: [],
  capacity: { hours_per_week: 4, sessions_per_month: 3 },
  pair_rules: [],
}

const skills = [
  { id: 2, name: "Driving", description: "Holding a valid driving licence" },
  { id: 1, name: "Email", description: "Answering volunteer emails" },
]

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal("scrollTo", vi.fn())
  sessionStorage.setItem(welcomeFlag, "1")
  supabase.from.mockImplementation((relation) => queryResult(relation === "skills" ? skills : newProfile))
  supabase.rpc.mockResolvedValue({ data: null, error: null })
})

afterEach(() => vi.unstubAllGlobals())

async function open() {
  const user = userEvent.setup()
  const view = renderRoute(<Welcome />, { path: "/welcome" })
  await screen.findByRole("heading", { name: "What would you like to help with?" })
  return { user, ...view }
}

describe("Welcome", () => {
  it("offers every role, place and skill, and only shows once", async () => {
    const { container } = await open()

    expect(screen.getByRole("checkbox", { name: "Litter picking" })).not.toBeChecked()
    expect(screen.getByRole("checkbox", { name: "Fundraising" })).toHaveAccessibleDescription(
      "Collections, sponsorship and donations",
    )
    expect(screen.getByRole("button", { name: "Beach" })).toHaveAttribute("aria-pressed", "false")
    expect(sessionStorage.getItem(welcomeFlag)).toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("saves the choices with the rest of the profile unchanged, then carries on", async () => {
    const { user } = await open()

    await user.click(screen.getByRole("checkbox", { name: "Litter picking" }))
    await user.click(screen.getByRole("checkbox", { name: "Admin" }))
    await user.click(screen.getByRole("button", { name: "Beach" }))
    await user.click(screen.getByRole("button", { name: "+ Add skill" }))
    await user.click(screen.getByRole("checkbox", { name: "Email" }))
    await user.click(screen.getByRole("button", { name: "Done" }))
    expect(screen.getByRole("button", { name: "Remove Email" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Continue" }))

    expect(supabase.rpc).toHaveBeenCalledWith("save_profile", {
      p_full_name: "Amy Clarke",
      p_location: "",
      p_interests: ["litter_picking", "admin"],
      p_areas: ["Beach"],
      p_skill_ids: [1],
      p_availability: [],
      p_hours_per_week: 4,
      p_sessions_per_month: 3,
      p_on_break: false,
    })
    expect(await screen.findByText("Now at /start")).toBeInTheDocument()
  })

  it("can be skipped without saving", async () => {
    const { user } = await open()

    await user.click(screen.getByRole("link", { name: "Skip for now" }))

    expect(supabase.rpc).not.toHaveBeenCalled()
    expect(await screen.findByText("Now at /start")).toBeInTheDocument()
  })

  it("says when the choices could not be saved", async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: { message: "nope" } })
    const { user } = await open()

    await user.click(screen.getByRole("button", { name: "Continue" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't save your choices. Try again.")
  })
})
