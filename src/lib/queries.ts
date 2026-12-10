import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "./auth-context"
import { parseSlot, slotKey, type OpportunityFormat, type RoleType, type Slot } from "./helpers"
import { supabase } from "./supabase"

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000 },
  },
})

function useUserId() {
  const { session } = useAuth()
  if (!session) throw new Error("Unauthorised session.")
  return session.user.id
}

/** The signed-in user's own profile row. Used for the role check and the tab bar. */
export function useMyProfile() {
  const { session } = useAuth()
  const userId = session?.user.id

  return useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, full_name, role").eq("id", userId!).single()
      if (error) throw error
      return data
    },
  })
}

/** Everything on "My profile" (PRO-1). */
export function useProfileDetails() {
  const userId = useUserId()

  return useQuery({
    queryKey: ["profile-details", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          `full_name, location, interests,
           areas, on_break,
           user_skills(skills(id, name)),
           availability(weekday, period),
           capacity(hours_per_week, sessions_per_month),
           pair_rules!pair_rules_user_id_fkey(kind, other_user_id)`,
        )
        .eq("id", userId)
        .single()
      if (error) throw error

      // grab users seurely based upon the user's permissions via rls
      const otherIds = data.pair_rules.map((rule) => rule.other_user_id)
      const names = new Map<string, string>()
      if (otherIds.length > 0) {
        const { data: people, error: peopleError } = await supabase.rpc("people", { ids: otherIds })
        if (peopleError) throw peopleError
        for (const person of people) names.set(person.id, person.full_name)
      }

      const pairNames = (kind: "together" | "not_same_time") =>
        data.pair_rules
          .filter((rule) => rule.kind === kind)
          .map((rule) => names.get(rule.other_user_id))
          .filter((name) => name !== undefined)

      return {
        fullName: data.full_name,
        location: data.location,
        interests: data.interests,
        areas: data.areas,
        onBreak: data.on_break,
        skills: data.user_skills.map((row) => row.skills.name).sort(),
        skillIds: data.user_skills.map((row) => row.skills.id),
        available: new Set(data.availability.map((slot) => slotKey(slot.weekday, slot.period))),
        capacity: data.capacity,
        together: pairNames("together"),
        notSameTime: pairNames("not_same_time"),
      }
    },
  })
}

/** Every skill a volunteer can pick (PRO-2). */
export function useSkills() {
  return useQuery({
    queryKey: ["skills"],
    staleTime: Infinity,
    queryFn: async () => {
      const { data, error } = await supabase.from("skills").select("id, name, description").order("name")
      if (error) throw error
      return data
    },
  })
}

export type ProfileEdits = {
  fullName: string
  location: string
  interests: RoleType[]
  areas: string[]
  skillIds: number[]
  available: ReadonlySet<Slot>
  hoursPerWeek: number
  sessionsPerMonth: number
  onBreak: boolean
}

/** Does PRO-2 to PRO-5 in one. */
export function useSaveProfile() {
  const userId = useUserId()
  const client = useQueryClient()

  return useMutation({
    mutationFn: async (edits: ProfileEdits) => {
      const { error } = await supabase.rpc("save_profile", {
        p_full_name: edits.fullName,
        p_location: edits.location,
        p_interests: edits.interests,
        p_areas: edits.areas,
        p_skill_ids: edits.skillIds,
        p_availability: [...edits.available].map(parseSlot),
        p_hours_per_week: edits.hoursPerWeek,
        p_sessions_per_month: edits.sessionsPerMonth,
        p_on_break: edits.onBreak,
      })
      if (error) throw error
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ["profile", userId] }),
        client.invalidateQueries({ queryKey: ["profile-details", userId] }),
      ]),
  })
}

/** ADM-1. */
export function useMyOpportunities() {
  const userId = useUserId()

  return useQuery({
    queryKey: ["my-opportunities", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("opportunities")
        .select("id, title, role_type, starts_at, capacity, status, signups(user_id)")
        .eq("created_by", userId)
        .eq("signups.status", "joined")
        .gte("ends_at", new Date().toISOString())
        .order("starts_at")
      if (error) throw error

      const opportunities = data.map(({ signups, ...opportunity }) => ({
        ...opportunity,
        filled: signups.length,
      }))
      const active = opportunities.filter((opportunity) => opportunity.status !== "cancelled")
      const volunteers = new Set(
        data.filter((row) => row.status !== "cancelled").flatMap((row) => row.signups.map((s) => s.user_id)),
      )

      return {
        opportunities,
        summary: {
          sessions: active.length,
          volunteers: volunteers.size,
          spacesOpen: active
            .filter((opportunity) => opportunity.status === "open")
            .reduce((sum, opportunity) => sum + Math.max(opportunity.capacity - opportunity.filled, 0), 0),
        },
      }
    },
  })
}

export type NewOpportunity = {
  roleType: RoleType
  title: string
  description: string
  format: OpportunityFormat
  place: string
  startsAt: string
  endsAt: string
  capacity: number
  status: "draft" | "open"
}

/** ADM-2 */
export function useCreateOpportunity() {
  const userId = useUserId()
  const client = useQueryClient()

  return useMutation({
    mutationFn: async (opportunity: NewOpportunity) => {
      const { error } = await supabase.from("opportunities").insert({
        role_type: opportunity.roleType,
        title: opportunity.title,
        description: opportunity.description,
        format: opportunity.format,
        place: opportunity.place,
        starts_at: opportunity.startsAt,
        ends_at: opportunity.endsAt,
        capacity: opportunity.capacity,
        status: opportunity.status,
      })
      if (error) throw error
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-opportunities", userId] }),
  })
}
