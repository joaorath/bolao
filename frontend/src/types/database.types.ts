export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          entity_id: string
          entity_type: string
          id: number
          new_data: Json | null
          old_data: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          entity_id: string
          entity_type?: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      football_sync_state: {
        Row: {
          automatic_request_count: number
          automatic_request_date: string | null
          championship_id: number
          inserted_count: number
          last_attempt_at: string | null
          last_error: string | null
          last_round: number | null
          last_success_at: string | null
          manual_request_count: number
          manual_request_date: string | null
          processed_count: number
          provider: string
          skipped_count: number
          synchronized_pool_count: number
          updated_count: number
        }
        ComputedFields: never
        Insert: {
          automatic_request_count?: number
          automatic_request_date?: string | null
          championship_id: number
          inserted_count?: number
          last_attempt_at?: string | null
          last_error?: string | null
          last_round?: number | null
          last_success_at?: string | null
          manual_request_count?: number
          manual_request_date?: string | null
          processed_count?: number
          provider: string
          skipped_count?: number
          synchronized_pool_count?: number
          updated_count?: number
        }
        Update: {
          automatic_request_count?: number
          automatic_request_date?: string | null
          championship_id?: number
          inserted_count?: number
          last_attempt_at?: string | null
          last_error?: string | null
          last_round?: number | null
          last_success_at?: string | null
          manual_request_count?: number
          manual_request_date?: string | null
          processed_count?: number
          provider?: string
          skipped_count?: number
          synchronized_pool_count?: number
          updated_count?: number
        }
        Relationships: []
      }
      matches: {
        Row: {
          automatic_sync_enabled: boolean
          away_team_abbreviation: string
          away_team_color: string
          away_team_logo_url: string | null
          away_team_name: string
          competition: string
          created_at: string
          elapsed_minutes: number | null
          home_team_abbreviation: string
          home_team_color: string
          home_team_logo_url: string | null
          home_team_name: string
          id: string
          last_synced_at: string | null
          manual_override_at: string | null
          manual_override_by: string | null
          official_away_score: number | null
          official_home_score: number | null
          provider: string
          provider_match_id: string | null
          round: number
          stadium: string | null
          starts_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          automatic_sync_enabled?: boolean
          away_team_abbreviation: string
          away_team_color: string
          away_team_logo_url?: string | null
          away_team_name: string
          competition: string
          created_at?: string
          elapsed_minutes?: number | null
          home_team_abbreviation: string
          home_team_color: string
          home_team_logo_url?: string | null
          home_team_name: string
          id: string
          last_synced_at?: string | null
          manual_override_at?: string | null
          manual_override_by?: string | null
          official_away_score?: number | null
          official_home_score?: number | null
          provider?: string
          provider_match_id?: string | null
          round: number
          stadium?: string | null
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          automatic_sync_enabled?: boolean
          away_team_abbreviation?: string
          away_team_color?: string
          away_team_logo_url?: string | null
          away_team_name?: string
          competition?: string
          created_at?: string
          elapsed_minutes?: number | null
          home_team_abbreviation?: string
          home_team_color?: string
          home_team_logo_url?: string | null
          home_team_name?: string
          id?: string
          last_synced_at?: string | null
          manual_override_at?: string | null
          manual_override_by?: string | null
          official_away_score?: number | null
          official_home_score?: number | null
          provider?: string
          provider_match_id?: string | null
          round?: number
          stadium?: string | null
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_manual_override_by_fkey"
            columns: ["manual_override_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pool_matches: {
        Row: {
          match_id: string
          official_away_score: number | null
          official_home_score: number | null
          pool_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          match_id: string
          official_away_score?: number | null
          official_home_score?: number | null
          pool_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          match_id?: string
          official_away_score?: number | null
          official_home_score?: number | null
          pool_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pool_matches_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pool_matches_pool_id_fkey"
            columns: ["pool_id"]
            isOneToOne: false
            referencedRelation: "pools"
            referencedColumns: ["id"]
          },
        ]
      }
      pool_members: {
        Row: {
          joined_at: string
          pool_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          pool_id: string
          role?: string
          user_id: string
        }
        Update: {
          joined_at?: string
          pool_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pool_members_pool_id_fkey"
            columns: ["pool_id"]
            isOneToOne: false
            referencedRelation: "pools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pool_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pools: {
        Row: {
          competition: string
          created_at: string
          description: string
          id: string
          invite_code: string
          is_global: boolean
          name: string
          owner_id: string | null
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          competition: string
          created_at?: string
          description?: string
          id?: string
          invite_code?: string
          is_global?: boolean
          name: string
          owner_id?: string | null
          updated_at?: string
          visibility?: string
        }
        Update: {
          competition?: string
          created_at?: string
          description?: string
          id?: string
          invite_code?: string
          is_global?: boolean
          name?: string
          owner_id?: string | null
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "pools_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prediction_email_reminder_deliveries: {
        Row: {
          attempt_count: number
          claimed_at: string
          created_at: string
          id: string
          last_error: string | null
          match_id: string
          provider_message_id: string | null
          sent_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          claimed_at?: string
          created_at?: string
          id?: string
          last_error?: string | null
          match_id: string
          provider_message_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempt_count?: number
          claimed_at?: string
          created_at?: string
          id?: string
          last_error?: string | null
          match_id?: string
          provider_message_id?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prediction_email_reminder_deliveries_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          away_score: number
          home_score: number
          match_id: string
          pool_id: string
          saved_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          away_score: number
          home_score: number
          match_id: string
          pool_id: string
          saved_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          away_score?: number
          home_score?: number
          match_id?: string
          pool_id?: string
          saved_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "predictions_pool_id_match_id_fkey"
            columns: ["pool_id", "match_id"]
            isOneToOne: false
            referencedRelation: "pool_matches"
            referencedColumns: ["pool_id", "match_id"]
          },
          {
            foreignKeyName: "predictions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          birth_date: string | null
          created_at: string
          email_prediction_reminders_enabled: boolean
          favorite_team_id: string | null
          followed_social_networks: string[]
          full_name: string
          id: string
          is_admin: boolean
          social_following_answered: boolean
          social_following_status: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string
          email_prediction_reminders_enabled?: boolean
          favorite_team_id?: string | null
          followed_social_networks?: string[]
          full_name?: string
          id: string
          is_admin?: boolean
          social_following_answered?: boolean
          social_following_status?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          email_prediction_reminders_enabled?: boolean
          favorite_team_id?: string | null
          followed_social_networks?: string[]
          full_name?: string
          id?: string
          is_admin?: boolean
          social_following_answered?: boolean
          social_following_status?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_favorite_team_id_fkey"
            columns: ["favorite_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempt_questions: {
        Row: {
          answered_at: string | null
          attempt_id: string
          created_at: string
          id: string
          is_correct: boolean | null
          points_awarded: number
          position: number
          presented_at: string | null
          question_id: string
          selected_option_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          attempt_id: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          points_awarded?: number
          position: number
          presented_at?: string | null
          question_id: string
          selected_option_id?: string | null
          updated_at?: string
        }
        Update: {
          answered_at?: string | null
          attempt_id?: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          points_awarded?: number
          position?: number
          presented_at?: string | null
          question_id?: string
          selected_option_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempt_questions_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "quiz_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempt_questions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempt_questions_selected_option_id_fkey"
            columns: ["selected_option_id"]
            isOneToOne: false
            referencedRelation: "quiz_options"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answered_count: number
          completed_at: string | null
          correct_count: number
          created_at: string
          duration_ms: number | null
          id: string
          question_count: number
          score: number
          started_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered_count?: number
          completed_at?: string | null
          correct_count?: number
          created_at?: string
          duration_ms?: number | null
          id?: string
          question_count?: number
          score?: number
          started_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answered_count?: number
          completed_at?: string | null
          correct_count?: number
          created_at?: string
          duration_ms?: number | null
          id?: string
          question_count?: number
          score?: number
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_options: {
        Row: {
          created_at: string
          id: string
          is_correct: boolean
          option_text: string
          position: number
          question_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_correct?: boolean
          option_text: string
          position: number
          question_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_correct?: boolean
          option_text?: string
          position?: number
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          club_slug: string | null
          created_at: string
          difficulty: string
          explanation: string
          id: string
          is_active: boolean
          prompt: string
          question_group: string
          slug: string
          source_label: string
          source_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          club_slug?: string | null
          created_at?: string
          difficulty?: string
          explanation: string
          id?: string
          is_active?: boolean
          prompt: string
          question_group: string
          slug: string
          source_label: string
          source_url: string
          updated_at?: string
        }
        Update: {
          club_slug?: string | null
          created_at?: string
          difficulty?: string
          explanation?: string
          id?: string
          is_active?: boolean
          prompt?: string
          question_group?: string
          slug?: string
          source_label?: string
          source_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          abbreviation: string
          active: boolean
          competition: string
          created_at: string
          display_order: number
          id: string
          name: string
          season: number
        }
        ComputedFields: never
        Insert: {
          abbreviation: string
          active?: boolean
          competition: string
          created_at?: string
          display_order?: number
          id: string
          name: string
          season: number
        }
        Update: {
          abbreviation?: string
          active?: boolean
          competition?: string
          created_at?: string
          display_order?: number
          id?: string
          name?: string
          season?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_due_prediction_email_reminders: {
        Args: { claim_limit?: number }
        Returns: {
          away_team_name: string
          competition: string
          delivery_id: string
          home_team_name: string
          match_id: string
          recipient_email: string
          recipient_name: string
          round: number
          starts_at: string
          user_id: string
        }[]
      }
      claim_due_prediction_email_reminders_v2: {
        Args: { claim_limit?: number }
        Returns: {
          away_team_name: string
          competition: string
          delivery_id: string
          home_team_name: string
          match_id: string
          pool_id: string
          pool_is_global: boolean
          pool_name: string
          recipient_email: string
          recipient_name: string
          round: number
          starts_at: string
          user_id: string
        }[]
      }
      claim_manual_api_football_request: {
        Args: {
          request_date_value: string
          request_limit_value: number
          target_championship_id: number
          target_provider: string
        }
        Returns: {
          request_allowed: boolean
          request_count: number
          request_limit: number
        }[]
      }
      create_official_match: {
        Args: {
          away_team_abbreviation_value: string
          away_team_color_value: string
          away_team_name_value: string
          competition_value: string
          home_team_abbreviation_value: string
          home_team_color_value: string
          home_team_name_value: string
          round_value: number
          stadium_value: string
          starts_at_value: string
        }
        Returns: string
      }
      get_admin_audit_logs: {
        Args: { result_limit?: number; result_offset?: number }
        Returns: {
          action_name: string
          actor_name: string
          actor_user_id: string
          away_team_name: string
          event_created_at: string
          home_team_name: string
          log_id: number
          match_id: string
          new_status: string
          previous_status: string
        }[]
      }
      get_pool_available_rounds: {
        Args: { target_pool_id: string }
        Returns: {
          first_match_at: string
          has_live_matches: boolean
          has_open_matches: boolean
          round_number: number
        }[]
      }
      get_pool_live_prediction_deltas: {
        Args: { target_pool_id: string }
        Returns: {
          live_correct_results: number
          live_exact_scores: number
          live_points: number
          live_wrong_predictions: number
          user_id: string
        }[]
      }
      get_pool_member_prediction_history: {
        Args: { target_pool_id: string; target_user_id: string }
        Returns: {
          away_team_abbreviation: string
          away_team_name: string
          competition: string
          home_team_abbreviation: string
          home_team_name: string
          is_provisional: boolean
          match_id: string
          match_status: string
          official_away_score: number
          official_home_score: number
          prediction_away_score: number
          prediction_home_score: number
          prediction_points: number
          prediction_result: string
          round: number
          starts_at: string
          user_id: string
          user_name: string
        }[]
      }
      get_pool_ranking: {
        Args: { target_pool_id: string }
        Returns: {
          correct_results: number
          exact_scores: number
          points: number
          position: number
          user_id: string
          user_name: string
          wrong_predictions: number
        }[]
      }
      get_pool_ranking_summary: {
        Args: { ranking_limit?: number; target_pool_id: string }
        Returns: {
          correct_results: number
          exact_scores: number
          is_current_user: boolean
          is_top_entry: boolean
          points: number
          ranking_position: number
          total_participants: number
          user_id: string
          user_name: string
          wrong_predictions: number
        }[]
      }
      get_pool_round_live_prediction_deltas: {
        Args: { target_pool_id: string; target_round: number }
        Returns: {
          live_correct_results: number
          live_exact_scores: number
          live_points: number
          live_wrong_predictions: number
          user_id: string
        }[]
      }
      get_pool_round_ranking_summary: {
        Args: {
          ranking_limit?: number
          target_pool_id: string
          target_round: number
        }
        Returns: {
          correct_results: number
          exact_scores: number
          is_current_user: boolean
          is_top_entry: boolean
          points: number
          ranking_position: number
          total_participants: number
          user_id: string
          user_name: string
          wrong_predictions: number
        }[]
      }
      is_application_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_global_pool: { Args: { target_pool_id: string }; Returns: boolean }
      is_pool_member: { Args: { target_pool_id: string }; Returns: boolean }
      is_pool_owner: { Args: { target_pool_id: string }; Returns: boolean }
      is_username_available: {
        Args: { username_value: string }
        Returns: boolean
      }
      join_pool_by_code: { Args: { provided_code: string }; Returns: string }
      save_official_match_result: {
        Args: {
          away_score_value: number
          home_score_value: number
          target_match_id: string
        }
        Returns: undefined
      }
      set_match_automatic_sync: {
        Args: { enabled_value: boolean; target_match_id: string }
        Returns: undefined
      }
      sync_api_football_matches: {
        Args: { matches_payload: Json }
        Returns: {
          inserted_count: number
          processed_count: number
          synchronized_pool_count: number
          updated_count: number
        }[]
      }
      update_official_match_details: {
        Args: {
          away_team_abbreviation_value: string
          away_team_color_value: string
          away_team_name_value: string
          competition_value: string
          home_team_abbreviation_value: string
          home_team_color_value: string
          home_team_name_value: string
          round_value: number
          stadium_value: string
          starts_at_value: string
          target_match_id: string
        }
        Returns: undefined
      }
      update_official_match_state: {
        Args: {
          away_score_value?: number
          home_score_value?: number
          new_status: string
          target_match_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
