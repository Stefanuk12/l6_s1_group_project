import { formatSessionStart, initials, parseSlot, shortName, slotKey } from "./helpers"
import { opportunityBadge } from "./helpers"
import { isValidEmail, meetsPasswordRules, passwordRules } from "./helpers"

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
