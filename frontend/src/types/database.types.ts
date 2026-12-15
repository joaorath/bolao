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
      draft_bids: {
        Row: {
          amount: number
          created_at: string
          id: number
          member_id: string
          room_id: string
          room_player_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: never
          member_id: string
          room_id: string
          room_player_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: never
          member_id?: string
          room_id?: string
          room_player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_bids_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_bids_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_bids_room_player_id_fkey"
            columns: ["room_player_id"]
            isOneToOne: false
            referencedRelation: "draft_room_players"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_lineups: {
        Row: {
          created_at: string
          id: string
          lineup_order: number
          lineup_role: string
          member_id: string
          player_id: string
          room_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lineup_order: number
          lineup_role?: string
          member_id: string
          player_id: string
          room_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          lineup_order?: number
          lineup_role?: string
          member_id?: string
          player_id?: string
          room_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_lineups_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_lineups_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "draft_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_lineups_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_match_events: {
        Row: {
          away_score: number
          created_at: string
          description: string
          event_order: number
          event_type: string
          home_score: number
          id: string
          match_id: string
          match_minute: number
          member_id: string | null
          player_id: string | null
          room_id: string
        }
        ComputedFields: never
        Insert: {
          away_score?: number
          created_at?: string
          description: string
          event_order?: never
          event_type: string
          home_score?: number
          id?: string
          match_id: string
          match_minute: number
          member_id?: string | null
          player_id?: string | null
          room_id: string
        }
        Update: {
          away_score?: number
          created_at?: string
          description?: string
          event_order?: never
          event_type?: string
          home_score?: number
          id?: string
          match_id?: string
          match_minute?: number
          member_id?: string | null
          player_id?: string | null
          room_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_match_events_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "draft_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_match_events_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_match_events_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "draft_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_match_events_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_matches: {
        Row: {
          away_member_id: string | null
          away_possession: number | null
          away_score: number | null
          away_shots: number | null
          created_at: string
          decided_by: string | null
          finished_at: string | null
          home_member_id: string | null
          home_possession: number | null
          home_score: number | null
          home_shots: number | null
          id: string
          match_order: number
          room_id: string
          round_number: number
          simulation_seed: number
          stage: string
          started_at: string | null
          status: string
          updated_at: string
          winner_member_id: string | null
        }
        ComputedFields: never
        Insert: {
          away_member_id?: string | null
          away_possession?: number | null
          away_score?: number | null
          away_shots?: number | null
          created_at?: string
          decided_by?: string | null
          finished_at?: string | null
          home_member_id?: string | null
          home_possession?: number | null
          home_score?: number | null
          home_shots?: number | null
          id?: string
          match_order: number
          room_id: string
          round_number: number
          simulation_seed?: number
          stage: string
          started_at?: string | null
          status?: string
          updated_at?: string
          winner_member_id?: string | null
        }
        Update: {
          away_member_id?: string | null
          away_possession?: number | null
          away_score?: number | null
          away_shots?: number | null
          created_at?: string
          decided_by?: string | null
          finished_at?: string | null
          home_member_id?: string | null
          home_possession?: number | null
          home_score?: number | null
          home_shots?: number | null
          id?: string
          match_order?: number
          room_id?: string
          round_number?: number
          simulation_seed?: number
          stage?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          winner_member_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "draft_matches_away_member_id_fkey"
            columns: ["away_member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_matches_home_member_id_fkey"
            columns: ["home_member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_matches_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_matches_winner_member_id_fkey"
            columns: ["winner_member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_member_scores: {
        Row: {
          calculated_at: string | null
          counts_for_ranking: boolean
          created_at: string
          id: string
          is_winner: boolean
          member_id: string
          placement: number | null
          room_id: string
          total_points: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          calculated_at?: string | null
          counts_for_ranking?: boolean
          created_at?: string
          id?: string
          is_winner?: boolean
          member_id: string
          placement?: number | null
          room_id: string
          total_points?: number
          updated_at?: string
        }
        Update: {
          calculated_at?: string | null
          counts_for_ranking?: boolean
          created_at?: string
          id?: string
          is_winner?: boolean
          member_id?: string
          placement?: number | null
          room_id?: string
          total_points?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_member_scores_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_member_scores_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_players: {
        Row: {
          active: boolean
          birth_date: string | null
          club_name: string
          created_at: string
          external_id: string | null
          id: string
          name: string
          overall: number | null
          photo_url: string | null
          position: string
          secondary_positions: string[]
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          birth_date?: string | null
          club_name: string
          created_at?: string
          external_id?: string | null
          id?: string
          name: string
          overall?: number | null
          photo_url?: string | null
          position: string
          secondary_positions?: string[]
          source?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          birth_date?: string | null
          club_name?: string
          created_at?: string
          external_id?: string | null
          id?: string
          name?: string
          overall?: number | null
          photo_url?: string | null
          position?: string
          secondary_positions?: string[]
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      draft_room_members: {
        Row: {
          bot_name: string | null
          id: string
          is_bot: boolean
          is_ready: boolean
          joined_at: string
          mentality: string
          play_style: string | null
          preferred_formation: string
          remaining_budget: number
          room_id: string
          seat_number: number
          selected_team_abbreviation: string | null
          selected_team_crest_url: string | null
          selected_team_key: string | null
          selected_team_name: string | null
          tactical_compatibility: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bot_name?: string | null
          id?: string
          is_bot?: boolean
          is_ready?: boolean
          joined_at?: string
          mentality?: string
          play_style?: string | null
          preferred_formation?: string
          remaining_budget: number
          room_id: string
          seat_number: number
          selected_team_abbreviation?: string | null
          selected_team_crest_url?: string | null
          selected_team_key?: string | null
          selected_team_name?: string | null
          tactical_compatibility?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bot_name?: string | null
          id?: string
          is_bot?: boolean
          is_ready?: boolean
          joined_at?: string
          mentality?: string
          play_style?: string | null
          preferred_formation?: string
          remaining_budget?: number
          room_id?: string
          seat_number?: number
          selected_team_abbreviation?: string | null
          selected_team_crest_url?: string | null
          selected_team_key?: string | null
          selected_team_name?: string | null
          tactical_compatibility?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "draft_room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_room_passes: {
        Row: {
          auction_round: number
          created_at: string
          id: string
          member_id: string
          room_id: string
          room_player_id: string
        }
        ComputedFields: never
        Insert: {
          auction_round?: number
          created_at?: string
          id?: string
          member_id: string
          room_id: string
          room_player_id: string
        }
        Update: {
          auction_round?: number
          created_at?: string
          id?: string
          member_id?: string
          room_id?: string
          room_player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_room_passes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_room_passes_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_room_passes_room_player_id_fkey"
            columns: ["room_player_id"]
            isOneToOne: false
            referencedRelation: "draft_room_players"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_room_players: {
        Row: {
          auction_ends_at: string | null
          auction_round: number
          auction_started_at: string | null
          auction_status: string
          created_at: string
          current_bid: number | null
          current_bidder_member_id: string | null
          id: string
          minimum_bid: number
          nominated_by_member_id: string | null
          player_id: string
          room_id: string
          selection_order: number
          sold_at: string | null
          updated_at: string
          winner_member_id: string | null
        }
        ComputedFields: never
        Insert: {
          auction_ends_at?: string | null
          auction_round?: number
          auction_started_at?: string | null
          auction_status?: string
          created_at?: string
          current_bid?: number | null
          current_bidder_member_id?: string | null
          id?: string
          minimum_bid?: number
          nominated_by_member_id?: string | null
          player_id: string
          room_id: string
          selection_order: number
          sold_at?: string | null
          updated_at?: string
          winner_member_id?: string | null
        }
        Update: {
          auction_ends_at?: string | null
          auction_round?: number
          auction_started_at?: string | null
          auction_status?: string
          created_at?: string
          current_bid?: number | null
          current_bidder_member_id?: string | null
          id?: string
          minimum_bid?: number
          nominated_by_member_id?: string | null
          player_id?: string
          room_id?: string
          selection_order?: number
          sold_at?: string | null
          updated_at?: string
          winner_member_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "draft_room_players_current_bidder_member_id_fkey"
            columns: ["current_bidder_member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_room_players_nominated_by_member_id_fkey"
            columns: ["nominated_by_member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_room_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "draft_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_room_players_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "draft_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_room_players_winner_member_id_fkey"
            columns: ["winner_member_id"]
            isOneToOne: false
            referencedRelation: "draft_room_members"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_rooms: {
        Row: {
          bid_timer_seconds: number
          code: string
          competition: string
          created_at: string
          created_by: string
          finished_at: string | null
          id: string
          initial_budget: number
          match_format: string
          max_participants: number
          mode: string
          name: string
          player_pool_size: number
          players_per_team: number
          round: number
          season: number
          started_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bid_timer_seconds?: number
          code?: string
          competition?: string
          created_at?: string
          created_by: string
          finished_at?: string | null
          id?: string
          initial_budget?: number
          match_format?: string
          max_participants?: number
          mode?: string
          name: string
          player_pool_size?: number
          players_per_team?: number
          round: number
          season: number
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          bid_timer_seconds?: number
          code?: string
          competition?: string
          created_at?: string
          created_by?: string
          finished_at?: string | null
          id?: string
          initial_budget?: number
          match_format?: string
          max_participants?: number
          mode?: string
          name?: string
          player_pool_size?: number
          players_per_team?: number
          round?: number
          season?: number
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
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
      activate_next_draft_lot: { Args: { p_room_id: string }; Returns: string }
      auto_place_draft_bot_player: {
        Args: { p_member_id: string; p_player_id: string; p_room_id: string }
        Returns: number
      }
      calculate_draft_championship_scores: {
        Args: { p_room_id: string }
        Returns: undefined
      }
      calculate_draft_tactical_compatibility: {
        Args: { p_formation: string; p_mentality: string; p_play_style: string }
        Returns: number
      }
      cancel_draft_room: {
        Args: { p_room_id: string }
        Returns: {
          cancelled_at: string
          room_id: string
          room_status: string
        }[]
      }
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
      cleanup_expired_draft_rooms: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      create_draft_room: {
        Args: {
          p_bid_timer_seconds?: number
          p_formation?: string
          p_match_format?: string
          p_max_participants?: number
          p_mode?: string
          p_name: string
          p_player_pool_size?: number
        }
        Returns: {
          room_code: string
          room_id: string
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
      delete_draft_room: { Args: { p_room_id: string }; Returns: boolean }
      draft_expected_lineup_role: {
        Args: { p_formation: string; p_lineup_order: number }
        Returns: string
      }
      draft_expected_position: {
        Args: { p_formation: string; p_lineup_order: number }
        Returns: string
      }
      draft_lot_should_close: {
        Args: { p_room_id: string; p_room_player_id: string }
        Returns: boolean
      }
      draft_member_match_strength: {
        Args: { p_member_id: string; p_room_id: string }
        Returns: number
      }
      draft_member_max_bid: {
        Args: { p_member_id: string; p_room_id: string }
        Returns: number
      }
      draft_member_open_player_slots: {
        Args: { p_member_id: string; p_player_id: string; p_room_id: string }
        Returns: number
      }
      draft_member_open_position_slots: {
        Args: { p_member_id: string; p_position: string; p_room_id: string }
        Returns: number
      }
      draft_member_team_average: {
        Args: { p_member_id: string; p_room_id: string }
        Returns: number
      }
      draft_player_can_play: {
        Args: { p_player_id: string; p_role: string }
        Returns: boolean
      }
      draft_random_lineup_player: {
        Args: {
          p_member_id: string
          p_prefer_attack?: boolean
          p_room_id: string
        }
        Returns: string
      }
      draft_server_time: { Args: Record<PropertyKey, never>; Returns: string }
      fill_draft_room_with_bots: {
        Args: { p_room_id: string }
        Returns: number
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
      is_draft_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_draft_room_member: {
        Args: { target_room_id: string }
        Returns: boolean
      }
      is_draft_room_owner: {
        Args: { target_room_id: string }
        Returns: boolean
      }
      is_global_pool: { Args: { target_pool_id: string }; Returns: boolean }
      is_pool_member: { Args: { target_pool_id: string }; Returns: boolean }
      is_pool_owner: { Args: { target_pool_id: string }; Returns: boolean }
      is_username_available: {
        Args: { username_value: string }
        Returns: boolean
      }
      join_draft_room: {
        Args: { p_code: string }
        Returns: {
          member_id: string
          room_code: string
          room_id: string
          seat_number: number
        }[]
      }
      join_pool_by_code: { Args: { provided_code: string }; Returns: string }
      owns_draft_member: {
        Args: { target_member_id: string; target_room_id: string }
        Returns: boolean
      }
      pass_draft_lot: {
        Args: { p_room_id: string; p_room_player_id: string }
        Returns: {
          eligible_member_count: number
          pass_count: number
          passed: boolean
        }[]
      }
      place_draft_bid: {
        Args: { p_amount: number; p_room_id: string; p_room_player_id: string }
        Returns: {
          auction_ends_at: string
          current_bid: number
          current_bidder_member_id: string
          room_player_id: string
        }[]
      }
      prepare_draft_room_pre_match: {
        Args: { p_room_id: string }
        Returns: undefined
      }
      process_draft_auction_tick: {
        Args: { p_room_id: string }
        Returns: {
          active_auction_ends_at: string
          active_bidder_member_id: string
          active_current_bid: number
          active_lot_id: string
          active_lot_status: string
          room_status: string
        }[]
      }
      remove_draft_lineup_player: {
        Args: { p_player_id: string; p_room_id: string }
        Returns: boolean
      }
      save_official_match_result: {
        Args: {
          away_score_value: number
          home_score_value: number
          target_match_id: string
        }
        Returns: undefined
      }
      set_draft_lineup_slot: {
        Args: { p_lineup_order: number; p_player_id: string; p_room_id: string }
        Returns: string
      }
      set_draft_member_ready: {
        Args: { p_ready: boolean; p_room_id: string }
        Returns: boolean
      }
      set_draft_pre_match_ready: {
        Args: { p_ready: boolean; p_room_id: string }
        Returns: boolean
      }
      set_match_automatic_sync: {
        Args: { enabled_value: boolean; target_match_id: string }
        Returns: undefined
      }
      simulate_draft_match: { Args: { p_match_id: string }; Returns: string }
      start_draft_auction: {
        Args: { p_room_id: string }
        Returns: {
          active_lot_id: string
          room_id: string
          room_status: string
          selected_player_count: number
        }[]
      }
      start_draft_championship: {
        Args: { p_room_id: string }
        Returns: boolean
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
      update_draft_member_setup: {
        Args: {
          p_formation: string
          p_room_id: string
          p_team_abbreviation?: string
          p_team_crest_url?: string
          p_team_key: string
          p_team_name: string
        }
        Returns: string
      }
      update_draft_pre_match_setup: {
        Args: { p_mentality: string; p_play_style: string; p_room_id: string }
        Returns: {
          member_id: string
          mentality: string
          play_style: string
          tactical_compatibility: number
          team_average: number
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
