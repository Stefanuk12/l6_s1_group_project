import { screen, within } from "@testing-library/react"
import { axe } from "vitest-axe"
import { renderRoute } from "@/test/render"
import { queryResult, supabase } from "@/test/supabase-mock"
import { Organise } from "./Organise"
import { Profile } from "./Profile"

vi.mock("@/lib/supabase", () => import("@/test/supabase-mock"))

beforeEach(() => vi.clearAllMocks())

describe("Organise", () => {
  it("lists opportunities with spaces filled, status and a summary", async () => {
    supabase.from.mockReturnValue(
      queryResult([
        {
          id: "a",
          title: "Volunteer admin support",
          role_type: "admin",
          starts_at: "2025-10-15T17:00:00Z",
          capacity: 9,
          status: "open",
          signups: [{ user_id: "v1" }, { user_id: "v2" }, { user_id: "v3" }, { user_id: "v4" }],
        },
        {
          id: "b",
          title: "Tynemouth beach clean",
          role_type: "litter_picking",
          starts_at: "2025-10-18T09:00:00Z",
          capacity: 15,
          status: "open",
          signups: Array.from({ length: 12 }, (_, i) => ({ user_id: `v${i + 1}` })),
        },
      ]),
    )
    const { container } = renderRoute(<Organise />)

    const section = await screen.findByRole("region", { name: "Your opportunities" })
    const list = within(section).getByRole("list")
    expect(supabase.from).toHaveBeenCalledWith("opportunities")

    const rows = within(list).getAllByRole("listitem")
    expect(rows[0]).toHaveTextContent("Volunteer admin support")
    expect(rows[0]).toHaveTextContent("Needs people")
    expect(rows[0]).toHaveTextContent("Wed 15 Oct · 18:00")
    expect(within(rows[0]).getByRole("progressbar")).toHaveAttribute("aria-valuetext", "4 of 9 spaces filled")
    expect(rows[1]).toHaveTextContent("Open")
    expect(within(rows[1]).getByRole("link")).toHaveAttribute("href", "/organise/b")

    const stats = Object.fromEntries(
      Array.from(container.querySelectorAll("dl > div")).map((stat) => [
        stat.querySelector("dt")!.textContent,
        stat.querySelector("dd")!.textContent,
      ]),
    )
    expect(stats).toEqual({ Sessions: "2", Volunteers: "12", "Spaces open": "8" })
    expect(await axe(container)).toHaveNoViolations()
  })

  it("links to the organiser tools", async () => {
    supabase.from.mockReturnValue(queryResult([]))
    renderRoute(<Organise />)
    const tools = screen.getByRole("region", { name: "Organiser tools" })
    const links = within(tools).getAllByRole("link")
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/organise/whos-free",
      "/organise/team",
      "/organise/attendance",
    ])
    expect(links[0]).toHaveTextContent("Who's free?")
    expect(links[0]).toHaveTextContent("Find volunteers for an open session")
  })

  it("shows an empty state", async () => {
    supabase.from.mockReturnValue(queryResult([]))
    renderRoute(<Organise />)
    expect(await screen.findByText("No upcoming opportunities")).toBeInTheDocument()
  })

  it("offers a retry when loading fails", async () => {
    supabase.from.mockReturnValue(queryResult(null, { message: "boom" }))
    renderRoute(<Organise />)
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load your opportunities.")
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument()
  })
})

describe("Profile", () => {
  it("shows details, availability and pair rules", async () => {
    supabase.from.mockReturnValue(
      queryResult({
        full_name: "Jane Smith",
        location: "Newcastle upon Tyne",
        interests: ["litter_picking", "admin"],
        areas: ["Beach"],
        on_break: false,
        user_skills: [{ skills: { name: "Spreadsheets" } }, { skills: { name: "Email" } }],
        availability: [
          { weekday: 6, period: "morning" },
          { weekday: 3, period: "evening" },
        ],
        capacity: { hours_per_week: 4, sessions_per_month: 3 },
        pair_rules: [
          { kind: "together", other_user_id: "priya" },
          { kind: "not_same_time", other_user_id: "dana" },
        ],
      }),
    )
    supabase.rpc.mockResolvedValue({
      data: [
        { id: "priya", full_name: "Priya Mehta", role: "volunteer" },
        { id: "dana", full_name: "Dana Lewis", role: "volunteer" },
      ],
      error: null,
    })
    const { container } = renderRoute(<Profile />, { path: "/profile" })

    expect(await screen.findByText("Newcastle upon Tyne")).toBeInTheDocument()
    expect(screen.getByText("Litter picking")).toBeInTheDocument()
    expect(screen.getByText("Up to 4 hours")).toBeInTheDocument()
    expect(screen.getByText("No more than 3")).toBeInTheDocument()
    expect(screen.getByText("Priya M.")).toBeInTheDocument()
    expect(screen.getByText("Dana L.")).toBeInTheDocument()
    expect(supabase.rpc).toHaveBeenCalledWith("people", { ids: ["priya", "dana"] })

    const grid = screen.getByRole("table", { name: "When I'm available each week" })
    const morning = within(grid).getByRole("row", { name: /Morning/ })
    const cells = within(morning).getAllByRole("cell")
    expect(cells[5]).toHaveTextContent("Available") // Saturday
    expect(cells[0]).toHaveTextContent("Unavailable") // Monday
    expect(await axe(container)).toHaveNoViolations()
  })
})
