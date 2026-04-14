export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          full_name: string
          display_name: string | null
          age: number
          gender: 'male' | 'female'
          gender_of_interest: string | null
          city: string
          state: string
          country: string
          nationality: string
          photo_url: string | null
          subscription_plan: 'shidduch' | 'conexao'
          is_verified: boolean
          is_active: boolean
          profile_completed: boolean
          questionnaire_completed: boolean
          active_matches_count: number
          // CPF (LGPD protected)
          cpf_encrypted: string | null
          cpf_hash: string | null
          // Personal data
          height: number | null
          marital_status: string | null
          has_children: boolean
          children_count: number | null
          occupation: string | null
          education_level: string | null
          birth_date: string | null
          phone: string | null
          bio: string | null
          languages: string[] | null
          relationship_goal: string | null
          rabbi_approved: boolean
          // Address
          address_street: string | null
          address_number: string | null
          address_neighborhood: string | null
          address_cep: string | null
          // Community
          community: string | null
          observance_level: string | null
          rabbi_name: string | null
          community_participation: string | null
          spiritual_level: string | null
          accept_followup: boolean
          profile_prompts: Record<string, string>[] | null
          // Onboarding flags
          identity_completed: boolean
          community_completed: boolean
          prompts_completed: boolean
          photos_count: number
          // Timestamps
          created_at: string
          updated_at: string
          last_active: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name: string
          display_name?: string | null
          age?: number
          gender?: 'male' | 'female'
          gender_of_interest?: string | null
          city?: string
          state?: string
          country?: string
          nationality?: string
          photo_url?: string | null
          subscription_plan?: 'shidduch' | 'conexao'
          is_verified?: boolean
          is_active?: boolean
          profile_completed?: boolean
          questionnaire_completed?: boolean
          active_matches_count?: number
          cpf_encrypted?: string | null
          cpf_hash?: string | null
          height?: number | null
          marital_status?: string | null
          has_children?: boolean
          children_count?: number | null
          occupation?: string | null
          education_level?: string | null
          birth_date?: string | null
          phone?: string | null
          bio?: string | null
          languages?: string[] | null
          relationship_goal?: string | null
          rabbi_approved?: boolean
          address_street?: string | null
          address_number?: string | null
          address_neighborhood?: string | null
          address_cep?: string | null
          community?: string | null
          observance_level?: string | null
          rabbi_name?: string | null
          community_participation?: string | null
          spiritual_level?: string | null
          accept_followup?: boolean
          profile_prompts?: Record<string, string>[] | null
          identity_completed?: boolean
          community_completed?: boolean
          prompts_completed?: boolean
          photos_count?: number
          created_at?: string
          updated_at?: string
          last_active?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          display_name?: string | null
          age?: number
          gender?: 'male' | 'female'
          gender_of_interest?: string | null
          city?: string
          state?: string
          country?: string
          nationality?: string
          photo_url?: string | null
          subscription_plan?: 'shidduch' | 'conexao'
          is_verified?: boolean
          is_active?: boolean
          profile_completed?: boolean
          questionnaire_completed?: boolean
          active_matches_count?: number
          cpf_encrypted?: string | null
          cpf_hash?: string | null
          height?: number | null
          marital_status?: string | null
          has_children?: boolean
          children_count?: number | null
          occupation?: string | null
          education_level?: string | null
          birth_date?: string | null
          phone?: string | null
          bio?: string | null
          languages?: string[] | null
          relationship_goal?: string | null
          rabbi_approved?: boolean
          address_street?: string | null
          address_number?: string | null
          address_neighborhood?: string | null
          address_cep?: string | null
          community?: string | null
          observance_level?: string | null
          rabbi_name?: string | null
          community_participation?: string | null
          spiritual_level?: string | null
          accept_followup?: boolean
          profile_prompts?: Record<string, string>[] | null
          identity_completed?: boolean
          community_completed?: boolean
          prompts_completed?: boolean
          photos_count?: number
          updated_at?: string
          last_active?: string
        }
      }
      questionnaire_responses: {
        Row: {
          id: string
          user_id: string
          willing_to_relocate: 'yes' | 'maybe' | 'no' | null
          languages: string[] | null
          education_level: string | null
          occupation: string | null
          religion: string
          religion_duration: string | null
          rabbi_name: string | null
          study_frequency: string | null
          follows_noahide_laws: boolean | null
          strengthen_faith_together: boolean | null
          participates_community: boolean | null
          marital_status: 'single' | 'divorced' | 'widowed'
          has_children: boolean
          children_count: number
          children_living_arrangement: string | null
          wants_children: 'yes' | 'no' | 'depends' | null
          accepts_partner_with_children: 'yes' | 'maybe' | 'no' | null
          relationship_goal: string
          conscious_marriage_meaning: string | null
          accepts_spiritual_guidance: 'yes' | 'if_needed' | 'no' | null
          has_therapy: boolean | null
          has_addictions: 'no' | 'past' | 'current' | null
          addiction_details: string | null
          emotional_balance: number | null
          jealousy_level: number | null
          forgiveness_ease: number | null
          handles_criticism: number | null
          stress_response: string | null
          tendency_to_control: boolean | null
          aggressive_history: 'no' | 'changed' | 'yes' | null
          aggressive_explanation: string | null
          family_relationship: string | null
          family_shares_faith: 'yes' | 'partially' | 'no' | null
          willing_to_care_for_stepchildren: 'yes' | 'maybe' | 'no' | null
          willing_to_live_near_partner_family: 'yes' | 'no' | 'depends' | null
          values_tradition_or_independence: string | null
          income_source: string | null
          financial_situation: 'stable' | 'regular' | 'building' | 'unstable' | null
          has_debts: 'no' | 'few' | 'many' | null
          financial_organization: number | null
          shares_financial_responsibility: boolean | null
          money_importance_in_marriage: string | null
          relocate_for_financial_opportunity: boolean | null
          daily_routine: string | null
          practices_physical_activity: boolean | null
          has_prayer_meditation_habits: boolean | null
          most_important_in_relationship: string | null
          cannot_tolerate: string[] | null
          accepts_post_marriage_guidance: boolean | null
          three_defining_words: string[] | null
          what_to_offer: string | null
          what_expects_to_receive: string | null
          marriage_spiritual_meaning: string | null
          lessons_from_past_relationships: string | null
          readiness_for_marriage: string | null
          greatest_life_value: string | null
          completed_at: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['questionnaire_responses']['Row'], 'id' | 'created_at' | 'updated_at' | 'completed_at'>
        Update: Partial<Database['public']['Tables']['questionnaire_responses']['Insert']>
      }
      matches: {
        Row: {
          id: string
          user_id: string
          matched_user_id: string
          is_mutual: boolean
          compatibility_score: number | null
          status: 'active' | 'blocked' | 'couple'
          blocked_by: string | null
          blocked_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['matches']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['matches']['Insert']>
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          partner_id: string
          started_at: string
          is_couple: boolean
          ninety_day_alert_sent: boolean
          ninety_day_alert_date: string | null
          is_active: boolean
          last_message_at: string
        }
        Insert: Omit<Database['public']['Tables']['conversations']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['conversations']['Insert']>
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string
          receiver_id: string
          content: string
          is_filtered: boolean
          filter_reason: string | null
          is_read: boolean
          read_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['messages']['Insert']>
      }
      content_palavras: {
        Row: {
          id: string
          title: string
          description: string | null
          content_type: 'video' | 'audio'
          content_url: string
          rabbi_name: string
          thumbnail_url: string | null
          duration_seconds: number | null
          category: string | null
          is_published: boolean
          published_at: string | null
          view_count: number
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['content_palavras']['Row'], 'id' | 'created_at' | 'view_count'>
        Update: Partial<Database['public']['Tables']['content_palavras']['Insert']>
      }
      announcements: {
        Row: {
          id: string
          title: string
          content: string
          announcement_type: 'event' | 'update' | 'alert' | 'news'
          priority: 'low' | 'normal' | 'high' | 'urgent'
          is_published: boolean
          published_at: string | null
          expires_at: string | null
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['announcements']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['announcements']['Insert']>
      }
      advertisements: {
        Row: {
          id: string
          title: string
          description: string
          ad_type: 'book' | 'event' | 'course' | 'kosher_product' | 'social_project'
          image_url: string | null
          link_url: string | null
          is_approved: boolean
          approved_by: string | null
          approved_at: string | null
          is_active: boolean
          start_date: string | null
          end_date: string | null
          click_count: number
          impression_count: number
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['advertisements']['Row'], 'id' | 'created_at' | 'click_count' | 'impression_count'>
        Update: Partial<Database['public']['Tables']['advertisements']['Insert']>
      }
      admin_users: {
        Row: {
          id: string
          user_id: string
          email: string
          role: 'super_admin' | 'admin' | 'moderator'
          is_active: boolean
          permissions: Json
          last_login: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['admin_users']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['admin_users']['Insert']>
      }
      alerts: {
        Row: {
          id: string
          user_id: string
          alert_type: string
          alert_reason: string
          severity: 'low' | 'medium' | 'high'
          questionnaire_data: Json | null
          status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
          reviewed_by: string | null
          reviewed_at: string | null
          admin_notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['alerts']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['alerts']['Insert']>
      }
    }
  }
}
