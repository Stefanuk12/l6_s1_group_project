import { formatSessionStart, initials, parseSlot, shortName, slotKey } from "./helpers"
import { opportunityBadge } from "./helpers"
import { isValidEmail, meetsPasswordRules, passwordRules } from "./helpers"
import { londonToIso, validateOpportunity, type OpportunityDraft } from "./helpers"

describe("password rules", () => {
  it.each([
    ["", [false, false, false, false]],
    ["abcdefgh", [true, false, false, false]],
    ["abc1!", [false, false, true, true]],
    ["SECRET12!", [true, false, true, true]],
    ["Secret12!", [true, true, true, true]],
    ["Pass word1", [true, true, true, false]],
    ["Secret12£", [true, true, true, false]], // Supabase Auth does not count £ as a symbol
  ])("%j meets %j", (password, expected) => {
    expect(passwordRules.map((rule) => rule.test(password))).toEqual(expected)
  })

  it("needs every rule", () => {
    expect(meetsPasswordRules("Secret12!")).toBe(true)
    expect(meetsPasswordRules("Secret123")).toBe(false)
    expect(meetsPasswordRules("secret12!")).toBe(false)
  })
})

describe("isValidEmail", () => {
  it.each([
    ["jane@example.com", true],
    ["  jane@example.com ", true],
    ["jane@", false],
    ["jane@example", false],
    ["jane smith@example.com", false],
  ])("%j is %s", (email, expected) => {
    expect(isValidEmail(email)).toBe(expected)
  })
})

describe("opportunityBadge", () => {
  const open = { status: "open" as const, capacity: 15 }

  it.each([
    [{ status: "draft" as const, capacity: 15 }, 15, "Draft"],
    [{ status: "cancelled" as const, capacity: 15 }, 3, "Cancelled"],
    [open, 15, "Full"],
    [open, 16, "Full"],
    [open, 7, "Needs people"],
    [open, 8, "Open"],
    [open, 12, "Open"],
  ])("%o with %i joined is %s", (opportunity, filled, label) => {
    expect(opportunityBadge(opportunity, filled).label).toBe(label)
  })

  it.each([
    [15, "neutral"],
    [7, "accent"],
    [12, "neutral"],
  ])("with %i joined uses the %s tone", (filled, tone) => {
    expect(opportunityBadge(open, filled).tone).toBe(tone)
  })
})

describe("formatSessionStart", () => {
  it("shows UK time", () => {
    expect(formatSessionStart("2025-10-18T09:00:00Z")).toBe("Sat 18 Oct · 10:00")
    expect(formatSessionStart("2025-11-01T19:00:00Z")).toBe("Sat 1 Nov · 19:00")
  })
})

describe("shortName", () => {
  it.each([
    ["Priya Mehta", "Priya M."],
    ["Mary Ann de Souza", "Mary S."],
    ["Cher", "Cher"],
  ])("%s -> %s", (name, expected) => {
    expect(shortName(name)).toBe(expected)
  })
})

describe("initials", () => {
  it.each([
    ["Priya Mehta", "PM"],
    ["Mary Ann de Souza", "MS"],
    ["cher", "C"],
  ])("%s -> %s", (name, expected) => {
    expect(initials(name)).toBe(expected)
  })
})

describe("availability slots", () => {
  it("survive a round trip", () => {
    expect(parseSlot(slotKey(6, "morning"))).toEqual({ weekday: 6, period: "morning" })
  })
})

describe("londonToIso", () => {
  it.each([
    ["2026-12-01", "10:00", "2026-12-01T10:00:00.000Z"],
    ["2026-07-01", "10:00", "2026-07-01T09:00:00.000Z"],
    // the clocks go forward at 01:00 on 29 Mar 2026
    ["2026-03-29", "12:00", "2026-03-29T11:00:00.000Z"],
    // and back at 02:00 on 25 Oct 2026
    ["2026-10-25", "12:00", "2026-10-25T12:00:00.000Z"],
  ])("%s %s in Newcastle is %s", (date, time, iso) => {
    expect(londonToIso(date, time)).toBe(iso)
  })
})

describe("validateOpportunity", () => {
  const now = new Date("2026-12-10T12:00:00Z")
  const valid: OpportunityDraft = {
    roleType: "litter_picking",
    title: "Tynemouth beach clean",
    description: "",
    date: "2026-12-12",
    start: "10:00",
    end: "12:00",
    format: "outdoor",
    place: "Longsands, Tynemouth",
    capacity: 15,
  }

  it("accepts a complete role", () => {
    expect(validateOpportunity(valid, { publish: true, now })).toEqual({})
  })

  it("needs the basics, even for a draft", () => {
    const empty = { ...valid, roleType: "" as const, title: " ", date: "", start: "", end: "" }
    expect(validateOpportunity(empty, { publish: false, now })).toEqual({
      roleType: "Choose a role type.",
      title: "Enter a title.",
      date: "Choose a date.",
      start: "Choose a start time.",
      end: "Choose an end time.",
    })
  })

  it("needs the end after the start", () => {
    expect(validateOpportunity({ ...valid, end: "10:00" }, { publish: true, now })).toEqual({
      end: "End after the start time.",
    })
  })

  it("refuses a time that has passed", () => {
    expect(validateOpportunity({ ...valid, date: "2026-12-10", start: "11:00" }, { publish: true, now })).toEqual({
      date: "Choose a date and time that hasn't passed.",
    })
  })

  it("needs a place to publish, unless remote", () => {
    const noPlace = { ...valid, place: "" }
    expect(validateOpportunity(noPlace, { publish: true, now })).toEqual({ place: "Enter a place." })
    expect(validateOpportunity(noPlace, { publish: false, now })).toEqual({})
    expect(validateOpportunity({ ...noPlace, format: "remote" }, { publish: true, now })).toEqual({})
  })
})
