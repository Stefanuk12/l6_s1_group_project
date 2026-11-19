import { QueryClient, useQuery } from "@tanstack/react-query"
import { useAuth } from "./auth-context"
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
           user_skills(skills(name)),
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
        available: new Set(data.availability.map((slot) => `${slot.weekday}-${slot.period}`)),
        capacity: data.capacity,
        together: pairNames("together"),
        notSameTime: pairNames("not_same_time"),
      }
    },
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
