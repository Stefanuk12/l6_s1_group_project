import type { BadgeTone } from "@/components/Badge"
import type { Database } from "./database.types"

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Europe/London",
})
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
})

// formats as `Sat 18 Oct · 10:00`
export function formatSessionStart(iso: string) {
  const date = new Date(iso)
  return `${dayFormat.format(date)} · ${timeFormat.format(date)}`
}

// Shorterns to `First L.`
export function shortName(fullName: string) {
  const [first, ...rest] = fullName.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0].toUpperCase()}.` : first
}

// `Priya Mehta` or `Priya M.` -> `PM`
export function initials(name: string) {
  const words = name.trim().split(/\s+/)
  const last = words.length > 1 ? words.at(-1)! : ""
  return `${words[0].charAt(0)}${last.charAt(0)}`.toUpperCase()
}

export type DayPeriod = Database["public"]["Enums"]["day_period"]

export const weekdays = [
  { day: 1, short: "Mon", long: "Monday" },
  { day: 2, short: "Tue", long: "Tuesday" },
  { day: 3, short: "Wed", long: "Wednesday" },
  { day: 4, short: "Thu", long: "Thursday" },
  { day: 5, short: "Fri", long: "Friday" },
  { day: 6, short: "Sat", long: "Saturday" },
  { day: 7, short: "Sun", long: "Sunday" },
] as const

export type Weekday = (typeof weekdays)[number]

export type Period = { id: DayPeriod; label: string; times: string }

export const periods: Period[] = [
  { id: "morning", label: "Morning", times: "06:00–12:00" },
  { id: "afternoon", label: "Afternoon", times: "12:00–17:00" },
  { id: "evening", label: "Evening", times: "17:00–21:00" },
]

export type Slot = `${number}-${DayPeriod}`

export function slotKey(weekday: number, period: DayPeriod): Slot {
  return `${weekday}-${period}`
}

export function parseSlot(slot: Slot) {
  const [weekday, period] = slot.split("-")
  return { weekday: Number(weekday), period: period as DayPeriod }
}

export const areas = ["Beach", "City centre", "Parks"] as const

export type RoleType = Database["public"]["Enums"]["role_type"]
export type OpportunityStatus = Database["public"]["Enums"]["opportunity_status"]

export const roleTypeLabels: Record<RoleType, string> = {
  litter_picking: "Litter picking",
  admin: "Admin",
  events: "Events",
  fundraising: "Fundraising",
}

export function opportunityBadge(
  opportunity: { status: OpportunityStatus; capacity: number },
  filled: number,
): { label: string; tone: BadgeTone } {
  if (opportunity.status === "draft") return { label: "Draft", tone: "neutral" }
  if (opportunity.status === "cancelled") return { label: "Cancelled", tone: "neutral" }
  if (filled >= opportunity.capacity) return { label: "Full", tone: "neutral" }
  if (filled < opportunity.capacity / 2) return { label: "Needs people", tone: "accent" }
  return { label: "Open", tone: "neutral" }
}

// parity with `password_requirements` in supabase/config.toml / supabase accepted symbols
export const passwordRules = [
  { label: "At least 8 characters", test: (password: string) => password.length >= 8 },
  {
    label: "Upper and lower case letters",
    test: (password: string) => /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
  { label: "At least 1 number", test: (password: string) => /[0-9]/.test(password) },
  {
    label: "At least 1 symbol",
    test: (password: string) => /[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/.test(password),
  },
] as const

export function meetsPasswordRules(password: string) {
  return passwordRules.every((rule) => rule.test(password))
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}
