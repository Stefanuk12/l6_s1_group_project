
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "availability": {
                  Row: {
                    "period": Database["public"]['Enums']["day_period"],"user_id": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "period": Database["public"]['Enums']["day_period"],"user_id": string,"weekday": number
                  }
                  Update: {
                    "period"?: Database["public"]['Enums']["day_period"],"user_id"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "availability_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"capacity": {
                  Row: {
                    "hours_per_week": number,"sessions_per_month": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hours_per_week"?: number,"sessions_per_month"?: number,"user_id": string
                  }
                  Update: {
                    "hours_per_week"?: number,"sessions_per_month"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "capacity_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"opportunities": {
                  Row: {
                    "capacity": number,"created_at": string,"created_by": string | null,"description": string,"ends_at": string,"format": Database["public"]['Enums']["opportunity_format"],"id": string,"place": string,"role_type": Database["public"]['Enums']["role_type"],"starts_at": string,"status": Database["public"]['Enums']["opportunity_status"],"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity": number,"created_at"?: string,"created_by"?: string | null,"description"?: string,"ends_at": string,"format": Database["public"]['Enums']["opportunity_format"],"id"?: string,"place"?: string,"role_type": Database["public"]['Enums']["role_type"],"starts_at": string,"status"?: Database["public"]['Enums']["opportunity_status"],"title": string
                  }
                  Update: {
                    "capacity"?: number,"created_at"?: string,"created_by"?: string | null,"description"?: string,"ends_at"?: string,"format"?: Database["public"]['Enums']["opportunity_format"],"id"?: string,"place"?: string,"role_type"?: Database["public"]['Enums']["role_type"],"starts_at"?: string,"status"?: Database["public"]['Enums']["opportunity_status"],"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "opportunities_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"pair_rules": {
                  Row: {
                    "kind": Database["public"]['Enums']["pair_kind"],"other_user_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "kind": Database["public"]['Enums']["pair_kind"],"other_user_id": string,"user_id": string
                  }
                  Update: {
                    "kind"?: Database["public"]['Enums']["pair_kind"],"other_user_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pair_rules_other_user_id_fkey"
      columns: ["other_user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pair_rules_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "areas": (string)[],"created_at": string,"full_name": string,"id": string,"interests": (Database["public"]['Enums']["role_type"])[],"location": string | null,"on_break": boolean,"role": Database["public"]['Enums']["user_role"],"show_in_availability": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "areas"?: (string)[],"created_at"?: string,"full_name": string,"id": string,"interests"?: (Database["public"]['Enums']["role_type"])[],"location"?: string | null,"on_break"?: boolean,"role"?: Database["public"]['Enums']["user_role"],"show_in_availability"?: boolean
                  }
                  Update: {
                    "areas"?: (string)[],"created_at"?: string,"full_name"?: string,"id"?: string,"interests"?: (Database["public"]['Enums']["role_type"])[],"location"?: string | null,"on_break"?: boolean,"role"?: Database["public"]['Enums']["user_role"],"show_in_availability"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"signups": {
                  Row: {
                    "created_at": string,"note": string | null,"opportunity_id": string,"reason": string | null,"status": Database["public"]['Enums']["signup_status"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"note"?: string | null,"opportunity_id": string,"reason"?: string | null,"status"?: Database["public"]['Enums']["signup_status"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"note"?: string | null,"opportunity_id"?: string,"reason"?: string | null,"status"?: Database["public"]['Enums']["signup_status"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "signups_opportunity_id_fkey"
      columns: ["opportunity_id"]
isOneToOne: false
      referencedRelation: "opportunities"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "signups_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"skills": {
                  Row: {
                    "description": string,"id": number,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id"?: never,"name": string
                  }
                  Update: {
                    "description"?: string,"id"?: never,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"user_skills": {
                  Row: {
                    "skill_id": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "skill_id": number,"user_id": string
                  }
                  Update: {
                    "skill_id"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_skills_skill_id_fkey"
      columns: ["skill_id"]
isOneToOne: false
      referencedRelation: "skills"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "user_skills_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "is_organiser":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"people":
{ Args: { "ids": (string)[] }; Returns: {
              "full_name": string,"id": string,"role": Database["public"]['Enums']["user_role"]
            }[]
                           },
"save_profile":
{ Args: { "p_areas": (string)[],"p_availability": Json,"p_full_name": string,"p_hours_per_week": number,"p_interests": (Database["public"]['Enums']["role_type"])[],"p_location": string,"p_on_break": boolean,"p_sessions_per_month": number,"p_skill_ids": (number)[] }; Returns: undefined
                           }
          }
          Enums: {
            "day_period": "morning"|"afternoon"|"evening","opportunity_format": "outdoor"|"office"|"remote","opportunity_status": "draft"|"open"|"cancelled","pair_kind": "together"|"not_same_time","role_type": "litter_picking"|"admin"|"events"|"fundraising","signup_status": "joined"|"waitlisted"|"cancelled","user_role": "volunteer"|"organiser"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "day_period": ["morning", "afternoon", "evening"],"opportunity_format": ["outdoor", "office", "remote"],"opportunity_status": ["draft", "open", "cancelled"],"pair_kind": ["together", "not_same_time"],"role_type": ["litter_picking", "admin", "events", "fundraising"],"signup_status": ["joined", "waitlisted", "cancelled"],"user_role": ["volunteer", "organiser"]
          }
        }
} as const
