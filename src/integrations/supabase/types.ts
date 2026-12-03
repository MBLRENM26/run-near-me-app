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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_login_rate_hits: {
        Row: {
          bucket_hits: number
          bucket_start: string
          day_hits: number
          day_start: string
          key_hash: string
          last_hit_at: string
        }
        ComputedFields: never
        Insert: {
          bucket_hits?: number
          bucket_start?: string
          day_hits?: number
          day_start?: string
          key_hash: string
          last_hit_at?: string
        }
        Update: {
          bucket_hits?: number
          bucket_start?: string
          day_hits?: number
          day_start?: string
          key_hash?: string
          last_hit_at?: string
        }
        Relationships: []
      }
      admin_session_state: {
        Row: {
          id: number
          not_before: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          not_before?: string
          updated_at?: string
        }
        Update: {
          id?: number
          not_before?: string
          updated_at?: string
        }
        Relationships: []
      }
      club_claims: {
        Row: {
          admin_note: string | null
          claimant_email: string
          claimant_name: string
          club_id: string
          club_slug: string
          created_at: string
          id: string
          message: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          role_at_club: string
          seen_at: string | null
          status: string
          submitted_at: string
          updated_at: string
          verification_hint: string | null
          verification_method: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          claimant_email: string
          claimant_name: string
          club_id: string
          club_slug: string
          created_at?: string
          id?: string
          message?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role_at_club: string
          seen_at?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
          verification_hint?: string | null
          verification_method?: string | null
        }
        Update: {
          admin_note?: string | null
          claimant_email?: string
          claimant_name?: string
          club_id?: string
          club_slug?: string
          created_at?: string
          id?: string
          message?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role_at_club?: string
          seen_at?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
          verification_hint?: string | null
          verification_method?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "club_claims_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_claims_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "public_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      clubs: {
        Row: {
          affiliation_number: string | null
          claimed_at: string | null
          claimed_by: string | null
          contact_email: string | null
          contact_phone: string | null
          country: string | null
          county: string | null
          created_at: string
          disciplines: string[]
          governing_body: string
          id: string
          is_claimed: boolean
          last_verified_at: string | null
          lat: number | null
          lng: number | null
          name: string
          norm_created_at: string | null
          norm_id: string
          postcode: string | null
          region: string | null
          slug: string
          source: string | null
          source_url: string | null
          status: string
          town: string | null
          tsv: unknown
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          affiliation_number?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          disciplines?: string[]
          governing_body: string
          id?: string
          is_claimed?: boolean
          last_verified_at?: string | null
          lat?: number | null
          lng?: number | null
          name: string
          norm_created_at?: string | null
          norm_id: string
          postcode?: string | null
          region?: string | null
          slug: string
          source?: string | null
          source_url?: string | null
          status?: string
          town?: string | null
          tsv?: never
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          affiliation_number?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          county?: string | null
          created_at?: string
          disciplines?: string[]
          governing_body?: string
          id?: string
          is_claimed?: boolean
          last_verified_at?: string | null
          lat?: number | null
          lng?: number | null
          name?: string
          norm_created_at?: string | null
          norm_id?: string
          postcode?: string | null
          region?: string | null
          slug?: string
          source?: string | null
          source_url?: string | null
          status?: string
          town?: string | null
          tsv?: never
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          race_link: string | null
          status: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          race_link?: string | null
          status?: string
          topic: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          race_link?: string | null
          status?: string
          topic?: string
        }
        Relationships: []
      }
      course_source_reviews: {
        Row: {
          detail: string | null
          event_id: string | null
          first_seen_at: string
          id: string
          last_seen_at: string
          provider: string | null
          provider_route_id: string | null
          reason: string
          resolved_at: string | null
          route_name: string | null
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          detail?: string | null
          event_id?: string | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          provider?: string | null
          provider_route_id?: string | null
          reason: string
          resolved_at?: string | null
          route_name?: string | null
          source_url?: string | null
        }
        Update: {
          detail?: string | null
          event_id?: string | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          provider?: string | null
          provider_route_id?: string | null
          reason?: string
          resolved_at?: string | null
          route_name?: string | null
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_source_reviews_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_source_reviews_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_source_reviews_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      coverage_reports: {
        Row: {
          audit_day: string
          calendars: NonNullable<Json>
          created_at: string
          id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          audit_day: string
          calendars?: NonNullable<Json>
          created_at?: string
          id?: string
          snapshot: NonNullable<Json>
        }
        Update: {
          audit_day?: string
          calendars?: NonNullable<Json>
          created_at?: string
          id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: []
      }
      ea_sync_state: {
        Row: {
          chunks: number
          finished_at: string | null
          id: number
          last_error: string | null
          last_status: number | null
          next_from: number | null
          req_id: number | null
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          chunks?: number
          finished_at?: string | null
          id?: number
          last_error?: string | null
          last_status?: number | null
          next_from?: number | null
          req_id?: number | null
          sent_at?: string | null
        }
        Update: {
          chunks?: number
          finished_at?: string | null
          id?: number
          last_error?: string | null
          last_status?: number | null
          next_from?: number | null
          req_id?: number | null
          sent_at?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_subscriptions: {
        Row: {
          created_at: string
          email: string
          event_id: string
          id: string
          kind: string
          reminder_sent_at: string | null
          seen_at: string | null
          unsubscribe_token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          event_id: string
          id?: string
          kind?: string
          reminder_sent_at?: string | null
          seen_at?: string | null
          unsubscribe_token?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          kind?: string
          reminder_sent_at?: string | null
          seen_at?: string | null
          unsubscribe_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_subscriptions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_subscriptions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_subscriptions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      event_course_sources: {
        Row: {
          ascent_m: number | null
          created_at: string
          distance_key: string
          distance_km: number | null
          distance_label: string
          embed_url: string
          event_id: string
          id: string
          organiser_source_url: string
          provider: string
          provider_route_id: string
          review_reason: string | null
          route_name: string
          route_url: string
          source_checked_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ascent_m?: number | null
          created_at?: string
          distance_key: string
          distance_km?: number | null
          distance_label: string
          embed_url: string
          event_id: string
          id?: string
          organiser_source_url: string
          provider: string
          provider_route_id: string
          review_reason?: string | null
          route_name: string
          route_url: string
          source_checked_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          ascent_m?: number | null
          created_at?: string
          distance_key?: string
          distance_km?: number | null
          distance_label?: string
          embed_url?: string
          event_id?: string
          id?: string
          organiser_source_url?: string
          provider?: string
          provider_route_id?: string
          review_reason?: string | null
          route_name?: string
          route_url?: string
          source_checked_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_course_sources_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_course_sources_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_course_sources_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_edits: {
        Row: {
          changes: NonNullable<Json>
          edited_at: string
          event_id: string
          id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          changes: NonNullable<Json>
          edited_at?: string
          event_id: string
          id?: string
          note?: string | null
        }
        Update: {
          changes?: NonNullable<Json>
          edited_at?: string
          event_id?: string
          id?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_edits_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_edits_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_edits_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_media: {
        Row: {
          alt: string
          created_at: string
          edition_date: string | null
          event_id: string
          height: number
          id: string
          kind: string
          pack_id: string | null
          public_path: string
          removed_at: string | null
          series_prefix: string | null
          width: number
        }
        ComputedFields: never
        Insert: {
          alt: string
          created_at?: string
          edition_date?: string | null
          event_id: string
          height: number
          id?: string
          kind: string
          pack_id?: string | null
          public_path: string
          removed_at?: string | null
          series_prefix?: string | null
          width: number
        }
        Update: {
          alt?: string
          created_at?: string
          edition_date?: string | null
          event_id?: string
          height?: number
          id?: string
          kind?: string
          pack_id?: string | null
          public_path?: string
          removed_at?: string | null
          series_prefix?: string | null
          width?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_media_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "organiser_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      event_review_conflicts: {
        Row: {
          attempted_value: NonNullable<Json>
          attempts: number
          event_id: string
          field: string
          first_seen_at: string
          id: string
          last_seen_at: string
          observation_id: string
          protected_value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          attempted_value: NonNullable<Json>
          attempts?: number
          event_id: string
          field: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          observation_id: string
          protected_value: NonNullable<Json>
        }
        Update: {
          attempted_value?: NonNullable<Json>
          attempts?: number
          event_id?: string
          field?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          observation_id?: string
          protected_value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "event_review_conflicts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_review_conflicts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_review_conflicts_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_review_conflicts_observation_id_fkey"
            columns: ["observation_id"]
            isOneToOne: false
            referencedRelation: "source_research_observations"
            referencedColumns: ["id"]
          },
        ]
      }
      event_reviewed_fields: {
        Row: {
          event_id: string
          field: string
          observation_id: string
          occurrence: NonNullable<Json>
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          event_id: string
          field: string
          observation_id: string
          occurrence: NonNullable<Json>
          value: NonNullable<Json>
        }
        Update: {
          event_id?: string
          field?: string
          observation_id?: string
          occurrence?: NonNullable<Json>
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "event_reviewed_fields_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_reviewed_fields_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_reviewed_fields_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_reviewed_fields_observation_id_fkey"
            columns: ["observation_id"]
            isOneToOne: false
            referencedRelation: "source_research_observations"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          country: string | null
          county: string | null
          created_at: string
          date_from: string | null
          date_is_estimated: boolean
          date_raw: string | null
          date_to: string | null
          discipline: string | null
          distance_tags: string[]
          distances: string | null
          duplicate_of: string | null
          entry_fee: string | null
          entry_url: string | null
          governance: Database["public"]["Enums"]["event_governance"] | null
          id: string
          is_curated_tags: boolean
          is_featured: boolean
          is_recurring: boolean
          is_upcoming: boolean
          lat: number | null
          licensed: string | null
          lng: number | null
          location_raw: string | null
          name: string
          norm_created_at: string | null
          norm_id: string | null
          organiser: string | null
          organiser_club_id: string | null
          organiser_type:
            | Database["public"]["Enums"]["event_organiser_type"]
            | null
          organiser_url: string | null
          race_profile: Database["public"]["Enums"]["event_race_profile"] | null
          region: string | null
          series_key: string | null
          slug: string | null
          sort_date: string | null
          source: string | null
          source_url: string | null
          status: string
          terrain_tags: string[]
          town: string | null
          tsv: unknown
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          county?: string | null
          created_at?: string
          date_from?: string | null
          date_is_estimated?: boolean
          date_raw?: string | null
          date_to?: string | null
          discipline?: string | null
          distance_tags?: string[]
          distances?: string | null
          duplicate_of?: string | null
          entry_fee?: string | null
          entry_url?: string | null
          governance?: Database["public"]["Enums"]["event_governance"] | null
          id?: string
          is_curated_tags?: boolean
          is_featured?: boolean
          is_recurring?: boolean
          is_upcoming?: boolean
          lat?: number | null
          licensed?: string | null
          lng?: number | null
          location_raw?: string | null
          name: string
          norm_created_at?: string | null
          norm_id?: string | null
          organiser?: string | null
          organiser_club_id?: string | null
          organiser_type?:
            | Database["public"]["Enums"]["event_organiser_type"]
            | null
          organiser_url?: string | null
          race_profile?:
            | Database["public"]["Enums"]["event_race_profile"]
            | null
          region?: string | null
          series_key?: string | null
          slug?: string | null
          sort_date?: string | null
          source?: string | null
          source_url?: string | null
          status?: string
          terrain_tags?: string[]
          town?: string | null
          tsv?: never
        }
        Update: {
          country?: string | null
          county?: string | null
          created_at?: string
          date_from?: string | null
          date_is_estimated?: boolean
          date_raw?: string | null
          date_to?: string | null
          discipline?: string | null
          distance_tags?: string[]
          distances?: string | null
          duplicate_of?: string | null
          entry_fee?: string | null
          entry_url?: string | null
          governance?: Database["public"]["Enums"]["event_governance"] | null
          id?: string
          is_curated_tags?: boolean
          is_featured?: boolean
          is_recurring?: boolean
          is_upcoming?: boolean
          lat?: number | null
          licensed?: string | null
          lng?: number | null
          location_raw?: string | null
          name?: string
          norm_created_at?: string | null
          norm_id?: string | null
          organiser?: string | null
          organiser_club_id?: string | null
          organiser_type?:
            | Database["public"]["Enums"]["event_organiser_type"]
            | null
          organiser_url?: string | null
          race_profile?:
            | Database["public"]["Enums"]["event_race_profile"]
            | null
          region?: string | null
          series_key?: string | null
          slug?: string | null
          sort_date?: string | null
          source?: string | null
          source_url?: string | null
          status?: string
          terrain_tags?: string[]
          town?: string | null
          tsv?: never
        }
        Relationships: [
          {
            foreignKeyName: "events_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_organiser_club_id_fkey"
            columns: ["organiser_club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_organiser_club_id_fkey"
            columns: ["organiser_club_id"]
            isOneToOne: false
            referencedRelation: "public_clubs"
            referencedColumns: ["id"]
          },
        ]
      }
      identity_evidence: {
        Row: {
          captured_at: string
          created_at: string
          created_by: string | null
          evidence_type: string
          fingerprint: string | null
          id: string
          source_url: string
          supporting_fact: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          created_at?: string
          created_by?: string | null
          evidence_type: string
          fingerprint?: never
          id?: string
          source_url: string
          supporting_fact?: string | null
          updated_at?: string
        }
        Update: {
          captured_at?: string
          created_at?: string
          created_by?: string | null
          evidence_type?: string
          fingerprint?: never
          id?: string
          source_url?: string
          supporting_fact?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      mcp_tool_calls: {
        Row: {
          client_hint: string | null
          created_at: string
          duration_ms: number | null
          id: string
          ok: boolean
          tool_name: string
        }
        ComputedFields: never
        Insert: {
          client_hint?: string | null
          created_at?: string
          duration_ms?: number | null
          id?: string
          ok?: boolean
          tool_name: string
        }
        Update: {
          client_hint?: string | null
          created_at?: string
          duration_ms?: number | null
          id?: string
          ok?: boolean
          tool_name?: string
        }
        Relationships: []
      }
      organisation_aliases: {
        Row: {
          alias_name: string
          alias_type: string
          created_at: string
          evidence_id: string | null
          id: string
          organisation_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alias_name: string
          alias_type: string
          created_at?: string
          evidence_id?: string | null
          id?: string
          organisation_id: string
          updated_at?: string
        }
        Update: {
          alias_name?: string
          alias_type?: string
          created_at?: string
          evidence_id?: string | null
          id?: string
          organisation_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_aliases_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "identity_evidence"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_aliases_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_club_links: {
        Row: {
          club_id: string
          evidence_id: string
          id: string
          organisation_id: string
          review_status: string
          reviewed_at: string | null
          reviewer_identity: string | null
        }
        ComputedFields: never
        Insert: {
          club_id: string
          evidence_id: string
          id?: string
          organisation_id: string
          review_status?: string
          reviewed_at?: string | null
          reviewer_identity?: string | null
        }
        Update: {
          club_id?: string
          evidence_id?: string
          id?: string
          organisation_id?: string
          review_status?: string
          reviewed_at?: string | null
          reviewer_identity?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organisation_club_links_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_club_links_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "public_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_club_links_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "identity_evidence"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_club_links_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_event_link_evidence: {
        Row: {
          created_at: string
          evidence_id: string
          link_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evidence_id: string
          link_id: string
        }
        Update: {
          created_at?: string
          evidence_id?: string
          link_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_event_link_evidence_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "identity_evidence"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_event_link_evidence_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "organisation_event_links"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_event_link_reviews: {
        Row: {
          action: string
          created_at: string
          id: string
          link_id: string
          note: string | null
          reviewed_by: string | null
          reviewer_identity: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          link_id: string
          note?: string | null
          reviewed_by?: string | null
          reviewer_identity: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          link_id?: string
          note?: string | null
          reviewed_by?: string | null
          reviewer_identity?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_event_link_reviews_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "organisation_event_links"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_event_links: {
        Row: {
          confidence: string
          created_at: string
          event_id: string
          id: string
          organisation_id: string
          relationship: string
          review_status: string
        }
        ComputedFields: never
        Insert: {
          confidence?: string
          created_at?: string
          event_id: string
          id?: string
          organisation_id: string
          relationship: string
          review_status?: string
        }
        Update: {
          confidence?: string
          created_at?: string
          event_id?: string
          id?: string
          organisation_id?: string
          relationship?: string
          review_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_event_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_event_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_event_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_event_links_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_platform_accounts: {
        Row: {
          account_url: string | null
          confidence: string
          created_at: string
          evidence_id: string | null
          id: string
          organisation_id: string
          platform: string
          platform_identifier: string | null
          tenant_slug: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_url?: string | null
          confidence?: string
          created_at?: string
          evidence_id?: string | null
          id?: string
          organisation_id: string
          platform: string
          platform_identifier?: string | null
          tenant_slug?: string | null
          updated_at?: string
        }
        Update: {
          account_url?: string | null
          confidence?: string
          created_at?: string
          evidence_id?: string | null
          id?: string
          organisation_id?: string
          platform?: string
          platform_identifier?: string | null
          tenant_slug?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organisation_platform_accounts_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "identity_evidence"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organisation_platform_accounts_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_seed_unresolved: {
        Row: {
          attempted_at: string
          candidate_event_ids: string[]
          created_at: string
          csv_row_number: number
          csv_sha256: string
          id: string
          raw_row: NonNullable<Json>
          reason: string
          seed_run_id: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          candidate_event_ids?: string[]
          created_at?: string
          csv_row_number: number
          csv_sha256: string
          id?: string
          raw_row: NonNullable<Json>
          reason: string
          seed_run_id: string
        }
        Update: {
          attempted_at?: string
          candidate_event_ids?: string[]
          created_at?: string
          csv_row_number?: number
          csv_sha256?: string
          id?: string
          raw_row?: NonNullable<Json>
          reason?: string
          seed_run_id?: string
        }
        Relationships: []
      }
      organisations: {
        Row: {
          canonical_name: string
          created_at: string
          id: string
          merged_into_id: string | null
          seed_source_key: string | null
          status: string
          updated_at: string
          website_domain: string | null
        }
        ComputedFields: never
        Insert: {
          canonical_name: string
          created_at?: string
          id?: string
          merged_into_id?: string | null
          seed_source_key?: string | null
          status?: string
          updated_at?: string
          website_domain?: string | null
        }
        Update: {
          canonical_name?: string
          created_at?: string
          id?: string
          merged_into_id?: string | null
          seed_source_key?: string | null
          status?: string
          updated_at?: string
          website_domain?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organisations_merged_into_id_fkey"
            columns: ["merged_into_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organiser_links: {
        Row: {
          created_at: string
          event_id: string
          expires_at: string
          id: string
          last_used_at: string | null
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          expires_at: string
          id?: string
          last_used_at?: string | null
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string
          event_id?: string
          expires_at?: string
          id?: string
          last_used_at?: string | null
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "organiser_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      organiser_pack_facts: {
        Row: {
          assertion_id: string | null
          created_at: string
          decision: string
          field: string
          id: string
          item_id: string | null
          pack_id: string
          quote: string
          reason: string
          rule_version: string
          value: string
        }
        ComputedFields: never
        Insert: {
          assertion_id?: string | null
          created_at?: string
          decision: string
          field: string
          id?: string
          item_id?: string | null
          pack_id: string
          quote: string
          reason: string
          rule_version: string
          value: string
        }
        Update: {
          assertion_id?: string | null
          created_at?: string
          decision?: string
          field?: string
          id?: string
          item_id?: string | null
          pack_id?: string
          quote?: string
          reason?: string
          rule_version?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "organiser_pack_facts_assertion_id_fkey"
            columns: ["assertion_id"]
            isOneToOne: false
            referencedRelation: "race_research_assertions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_pack_facts_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "organiser_pack_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_pack_facts_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "organiser_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      organiser_pack_items: {
        Row: {
          classification: Json | null
          created_at: string
          decided_at: string | null
          decision: string
          display_path: string | null
          extracted_text: string | null
          filename: string
          height: number | null
          id: string
          kind: string
          media_id: string | null
          mime: string
          original_path: string
          pack_id: string
          reason: string | null
          rule_version: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          classification?: Json | null
          created_at?: string
          decided_at?: string | null
          decision?: string
          display_path?: string | null
          extracted_text?: string | null
          filename: string
          height?: number | null
          id?: string
          kind: string
          media_id?: string | null
          mime: string
          original_path: string
          pack_id: string
          reason?: string | null
          rule_version?: string | null
          width?: number | null
        }
        Update: {
          classification?: Json | null
          created_at?: string
          decided_at?: string | null
          decision?: string
          display_path?: string | null
          extracted_text?: string | null
          filename?: string
          height?: number | null
          id?: string
          kind?: string
          media_id?: string | null
          mime?: string
          original_path?: string
          pack_id?: string
          reason?: string | null
          rule_version?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "organiser_pack_items_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "event_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_pack_items_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "organiser_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      organiser_packs: {
        Row: {
          channel: string
          created_at: string
          error: string | null
          event_id: string
          id: string
          link_id: string | null
          note: string
          occurrence: Json | null
          processed_at: string | null
          reversed_at: string | null
          sender: string | null
          status: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          error?: string | null
          event_id: string
          id?: string
          link_id?: string | null
          note?: string
          occurrence?: Json | null
          processed_at?: string | null
          reversed_at?: string | null
          sender?: string | null
          status?: string
          summary?: NonNullable<Json>
        }
        Update: {
          channel?: string
          created_at?: string
          error?: string | null
          event_id?: string
          id?: string
          link_id?: string | null
          note?: string
          occurrence?: Json | null
          processed_at?: string | null
          reversed_at?: string | null
          sender?: string | null
          status?: string
          summary?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "organiser_packs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_packs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_packs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organiser_packs_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "organiser_links"
            referencedColumns: ["id"]
          },
        ]
      }
      race_research_assertions: {
        Row: {
          batch_id: string
          candidate_value: Json | null
          caveats: NonNullable<Json>
          checked_at: string
          created_at: string
          event_id: string | null
          evidence_quote: string
          field: string
          id: string
          match_state: string
          occurrence_snapshot: Json | null
          raw_value: string
          researcher_confidence: string
          slug: string
          source_url: string
          supersedes_id: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          candidate_value?: Json | null
          caveats?: NonNullable<Json>
          checked_at: string
          created_at?: string
          event_id?: string | null
          evidence_quote: string
          field: string
          id: string
          match_state: string
          occurrence_snapshot?: Json | null
          raw_value: string
          researcher_confidence: string
          slug: string
          source_url: string
          supersedes_id?: string | null
        }
        Update: {
          batch_id?: string
          candidate_value?: Json | null
          caveats?: NonNullable<Json>
          checked_at?: string
          created_at?: string
          event_id?: string | null
          evidence_quote?: string
          field?: string
          id?: string
          match_state?: string
          occurrence_snapshot?: Json | null
          raw_value?: string
          researcher_confidence?: string
          slug?: string
          source_url?: string
          supersedes_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "race_research_assertions_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "race_research_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_research_assertions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_research_assertions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_research_assertions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_research_assertions_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "race_research_assertions"
            referencedColumns: ["id"]
          },
        ]
      }
      race_research_batches: {
        Row: {
          assertion_count: number
          created_at: string
          evidence_file_sha256: string
          file_sha256: string
          id: string
          label: string
          limitations: string
          origin: string
          row_count: number
          status: string
        }
        ComputedFields: never
        Insert: {
          assertion_count: number
          created_at?: string
          evidence_file_sha256: string
          file_sha256: string
          id: string
          label: string
          limitations: string
          origin?: string
          row_count: number
          status?: string
        }
        Update: {
          assertion_count?: number
          created_at?: string
          evidence_file_sha256?: string
          file_sha256?: string
          id?: string
          label?: string
          limitations?: string
          origin?: string
          row_count?: number
          status?: string
        }
        Relationships: []
      }
      race_research_fact_reviews: {
        Row: {
          action: string
          assertion_id: string
          created_at: string
          id: string
          note: string
          reviewer_identity: string
        }
        ComputedFields: never
        Insert: {
          action: string
          assertion_id: string
          created_at?: string
          id?: string
          note: string
          reviewer_identity: string
        }
        Update: {
          action?: string
          assertion_id?: string
          created_at?: string
          id?: string
          note?: string
          reviewer_identity?: string
        }
        Relationships: [
          {
            foreignKeyName: "race_research_fact_reviews_assertion_id_fkey"
            columns: ["assertion_id"]
            isOneToOne: false
            referencedRelation: "race_research_assertions"
            referencedColumns: ["id"]
          },
        ]
      }
      research_sources: {
        Row: {
          club_id: string | null
          created_at: string
          enabled: boolean
          id: string
          interval_hours: number
          label: string
          organisation_id: string | null
          page_type: string
          policy_note: string
          role: string
          url: string
        }
        ComputedFields: never
        Insert: {
          club_id?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          interval_hours?: number
          label: string
          organisation_id?: string | null
          page_type: string
          policy_note: string
          role: string
          url: string
        }
        Update: {
          club_id?: string | null
          created_at?: string
          enabled?: boolean
          id?: string
          interval_hours?: number
          label?: string
          organisation_id?: string | null
          page_type?: string
          policy_note?: string
          role?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_sources_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_sources_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "public_clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_sources_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      search_clicks: {
        Row: {
          clicked_slug: string
          created_at: string
          id: string
          position: number | null
          search_log_id: string
        }
        ComputedFields: never
        Insert: {
          clicked_slug: string
          created_at?: string
          id?: string
          position?: number | null
          search_log_id: string
        }
        Update: {
          clicked_slug?: string
          created_at?: string
          id?: string
          position?: number | null
          search_log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "search_clicks_search_log_id_fkey"
            columns: ["search_log_id"]
            isOneToOne: false
            referencedRelation: "search_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      search_logs: {
        Row: {
          created_at: string
          id: string
          ip_hash: string | null
          query: string
          results_count: number
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash?: string | null
          query: string
          results_count: number
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string | null
          query?: string
          results_count?: number
          user_agent?: string | null
        }
        Relationships: []
      }
      source_change_reports: {
        Row: {
          admin_note: string | null
          created_at: string
          event_id: string
          field: string
          fingerprint: string
          id: string
          new_value: string | null
          observed_at: string
          old_value: string | null
          reporter: string
          reviewed_at: string | null
          source_url: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          event_id: string
          field: string
          fingerprint: string
          id?: string
          new_value?: string | null
          observed_at: string
          old_value?: string | null
          reporter?: string
          reviewed_at?: string | null
          source_url: string
          status?: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          event_id?: string
          field?: string
          fingerprint?: string
          id?: string
          new_value?: string | null
          observed_at?: string
          old_value?: string | null
          reporter?: string
          reviewed_at?: string | null
          source_url?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_change_reports_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "source_change_reports_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "source_change_reports_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      source_research_observations: {
        Row: {
          applied_after: Json | null
          applied_before: Json | null
          conflicts: NonNullable<Json>
          created_at: string
          evidence: NonNullable<Json>
          id: string
          orl_link_id: string | null
          prior_locks: Json | null
          proposal: NonNullable<Json>
          review_note: string | null
          run_id: string
          source_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          applied_after?: Json | null
          applied_before?: Json | null
          conflicts?: NonNullable<Json>
          created_at?: string
          evidence: NonNullable<Json>
          id: string
          orl_link_id?: string | null
          prior_locks?: Json | null
          proposal: NonNullable<Json>
          review_note?: string | null
          run_id: string
          source_id: string
          status?: string
        }
        Update: {
          applied_after?: Json | null
          applied_before?: Json | null
          conflicts?: NonNullable<Json>
          created_at?: string
          evidence?: NonNullable<Json>
          id?: string
          orl_link_id?: string | null
          prior_locks?: Json | null
          proposal?: NonNullable<Json>
          review_note?: string | null
          run_id?: string
          source_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_research_observations_orl_link_id_fkey"
            columns: ["orl_link_id"]
            isOneToOne: false
            referencedRelation: "organisation_event_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "source_research_observations_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "research_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      source_research_reviews: {
        Row: {
          action: string
          created_at: string
          id: string
          note: string
          observation_id: string
          reviewer_identity: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          note: string
          observation_id: string
          reviewer_identity: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          note?: string
          observation_id?: string
          reviewer_identity?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_research_reviews_observation_id_fkey"
            columns: ["observation_id"]
            isOneToOne: false
            referencedRelation: "source_research_observations"
            referencedColumns: ["id"]
          },
        ]
      }
      submission_rate_hits: {
        Row: {
          bucket_kind: string
          bucket_start: string
          created_at: string
          hits: number
          key_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bucket_kind: string
          bucket_start: string
          created_at?: string
          hits?: number
          key_hash: string
          updated_at?: string
        }
        Update: {
          bucket_kind?: string
          bucket_start?: string
          created_at?: string
          hits?: number
          key_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          admin_note: string | null
          change_type: string | null
          claim_slug: string | null
          county: string | null
          created_event_id: string | null
          distances: string[]
          email: string
          event_details: string
          event_id: string | null
          id: string
          is_reviewed: boolean
          kind: string
          organiser: string | null
          postcode: string | null
          proof_url: string | null
          proposed_new_date: string | null
          race_date: string | null
          race_name: string | null
          reporter_name: string | null
          reporter_relationship: string | null
          reviewed_at: string | null
          seen_at: string | null
          status: string
          submitted_at: string
          submitted_entry_fee: string | null
          terrain: string | null
          town: string | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          change_type?: string | null
          claim_slug?: string | null
          county?: string | null
          created_event_id?: string | null
          distances?: string[]
          email: string
          event_details: string
          event_id?: string | null
          id?: string
          is_reviewed?: boolean
          kind?: string
          organiser?: string | null
          postcode?: string | null
          proof_url?: string | null
          proposed_new_date?: string | null
          race_date?: string | null
          race_name?: string | null
          reporter_name?: string | null
          reporter_relationship?: string | null
          reviewed_at?: string | null
          seen_at?: string | null
          status?: string
          submitted_at?: string
          submitted_entry_fee?: string | null
          terrain?: string | null
          town?: string | null
          website_url?: string | null
        }
        Update: {
          admin_note?: string | null
          change_type?: string | null
          claim_slug?: string | null
          county?: string | null
          created_event_id?: string | null
          distances?: string[]
          email?: string
          event_details?: string
          event_id?: string | null
          id?: string
          is_reviewed?: boolean
          kind?: string
          organiser?: string | null
          postcode?: string | null
          proof_url?: string | null
          proposed_new_date?: string | null
          race_date?: string | null
          race_name?: string | null
          reporter_name?: string | null
          reporter_relationship?: string | null
          reviewed_at?: string | null
          seen_at?: string | null
          status?: string
          submitted_at?: string
          submitted_entry_fee?: string | null
          terrain?: string | null
          town?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "submissions_created_event_id_fkey"
            columns: ["created_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_created_event_id_fkey"
            columns: ["created_event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_created_event_id_fkey"
            columns: ["created_event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      sync_dedupe_candidates: {
        Row: {
          created_at: string
          id: string
          incoming_date: string | null
          incoming_name: string
          incoming_town: string | null
          matched_event_id: string | null
          reason: string | null
          resolved_at: string | null
          source: string
          sync_run_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          incoming_date?: string | null
          incoming_name: string
          incoming_town?: string | null
          matched_event_id?: string | null
          reason?: string | null
          resolved_at?: string | null
          source: string
          sync_run_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          incoming_date?: string | null
          incoming_name?: string
          incoming_town?: string | null
          matched_event_id?: string | null
          reason?: string | null
          resolved_at?: string | null
          source?: string
          sync_run_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sync_dedupe_candidates_matched_event_id_fkey"
            columns: ["matched_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sync_dedupe_candidates_matched_event_id_fkey"
            columns: ["matched_event_id"]
            isOneToOne: false
            referencedRelation: "events_public_v1"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sync_dedupe_candidates_matched_event_id_fkey"
            columns: ["matched_event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sync_dedupe_candidates_sync_run_id_fkey"
            columns: ["sync_run_id"]
            isOneToOne: false
            referencedRelation: "sync_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_runs: {
        Row: {
          active: number | null
          created_at: string
          duration_ms: number | null
          error_message: string | null
          failed_pages: number | null
          fetched: number | null
          finished_at: string | null
          id: string
          new_events: number | null
          review_integrity: Json | null
          skipped_dupes: number | null
          skipped_no_date: number | null
          source: string
          started_at: string
          status: string
          updated_existing: number | null
          written: number | null
        }
        ComputedFields: never
        Insert: {
          active?: number | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          failed_pages?: number | null
          fetched?: number | null
          finished_at?: string | null
          id?: string
          new_events?: number | null
          review_integrity?: Json | null
          skipped_dupes?: number | null
          skipped_no_date?: number | null
          source: string
          started_at?: string
          status?: string
          updated_existing?: number | null
          written?: number | null
        }
        Update: {
          active?: number | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          failed_pages?: number | null
          fetched?: number | null
          finished_at?: string | null
          id?: string
          new_events?: number | null
          review_integrity?: Json | null
          skipped_dupes?: number | null
          skipped_no_date?: number | null
          source?: string
          started_at?: string
          status?: string
          updated_existing?: number | null
          written?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      events_public_v1: {
        Row: {
          country: string | null
          county: string | null
          date_from: string | null
          date_is_estimated: boolean | null
          date_raw: string | null
          date_to: string | null
          distance_tags: string[] | null
          distances: string | null
          entry_fee: string | null
          entry_url: string | null
          governance: Database["public"]["Enums"]["event_governance"] | null
          id: string | null
          is_featured: boolean | null
          is_recurring: boolean | null
          lat: number | null
          lng: number | null
          name: string | null
          organiser_type:
            | Database["public"]["Enums"]["event_organiser_type"]
            | null
          organiser_url: string | null
          race_profile: Database["public"]["Enums"]["event_race_profile"] | null
          region: string | null
          slug: string | null
          sort_date: string | null
          terrain_tags: string[] | null
          town: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          county?: string | null
          date_from?: string | null
          date_is_estimated?: boolean | null
          date_raw?: string | null
          date_to?: string | null
          distance_tags?: string[] | null
          distances?: string | null
          entry_fee?: string | null
          entry_url?: string | null
          governance?: Database["public"]["Enums"]["event_governance"] | null
          id?: string | null
          is_featured?: boolean | null
          is_recurring?: boolean | null
          lat?: number | null
          lng?: number | null
          name?: string | null
          organiser_type?:
            | Database["public"]["Enums"]["event_organiser_type"]
            | null
          organiser_url?: string | null
          race_profile?:
            | Database["public"]["Enums"]["event_race_profile"]
            | null
          region?: string | null
          slug?: string | null
          sort_date?: string | null
          terrain_tags?: string[] | null
          town?: string | null
        }
        Update: {
          country?: string | null
          county?: string | null
          date_from?: string | null
          date_is_estimated?: boolean | null
          date_raw?: string | null
          date_to?: string | null
          distance_tags?: string[] | null
          distances?: string | null
          entry_fee?: string | null
          entry_url?: string | null
          governance?: Database["public"]["Enums"]["event_governance"] | null
          id?: string | null
          is_featured?: boolean | null
          is_recurring?: boolean | null
          lat?: number | null
          lng?: number | null
          name?: string | null
          organiser_type?:
            | Database["public"]["Enums"]["event_organiser_type"]
            | null
          organiser_url?: string | null
          race_profile?:
            | Database["public"]["Enums"]["event_race_profile"]
            | null
          region?: string | null
          slug?: string | null
          sort_date?: string | null
          terrain_tags?: string[] | null
          town?: string | null
        }
        Relationships: []
      }
      public_clubs: {
        Row: {
          affiliation_number: string | null
          claimed_at: string | null
          country: string | null
          county: string | null
          created_at: string | null
          disciplines: string[] | null
          governing_body: string | null
          id: string | null
          is_claimed: boolean | null
          last_verified_at: string | null
          lat: number | null
          lng: number | null
          name: string | null
          norm_created_at: string | null
          postcode: string | null
          region: string | null
          slug: string | null
          status: string | null
          town: string | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          affiliation_number?: string | null
          claimed_at?: string | null
          country?: string | null
          county?: string | null
          created_at?: string | null
          disciplines?: string[] | null
          governing_body?: string | null
          id?: string | null
          is_claimed?: boolean | null
          last_verified_at?: string | null
          lat?: number | null
          lng?: number | null
          name?: string | null
          norm_created_at?: string | null
          postcode?: string | null
          region?: string | null
          slug?: string | null
          status?: string | null
          town?: string | null
          website_url?: string | null
        }
        Update: {
          affiliation_number?: string | null
          claimed_at?: string | null
          country?: string | null
          county?: string | null
          created_at?: string | null
          disciplines?: string[] | null
          governing_body?: string | null
          id?: string | null
          is_claimed?: boolean | null
          last_verified_at?: string | null
          lat?: number | null
          lng?: number | null
          name?: string | null
          norm_created_at?: string | null
          postcode?: string | null
          region?: string | null
          slug?: string | null
          status?: string | null
          town?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      public_events: {
        Row: {
          country: string | null
          county: string | null
          created_at: string | null
          date_from: string | null
          date_is_estimated: boolean | null
          date_raw: string | null
          date_to: string | null
          discipline: string | null
          distance_tags: string[] | null
          distances: string | null
          entry_fee: string | null
          entry_url: string | null
          id: string | null
          is_featured: boolean | null
          is_recurring: boolean | null
          is_upcoming: boolean | null
          lat: number | null
          licensed: string | null
          lng: number | null
          location_raw: string | null
          name: string | null
          norm_created_at: string | null
          norm_id: string | null
          organiser: string | null
          organiser_url: string | null
          region: string | null
          series_key: string | null
          slug: string | null
          sort_date: string | null
          status: string | null
          terrain_tags: string[] | null
          town: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          county?: string | null
          created_at?: string | null
          date_from?: string | null
          date_is_estimated?: boolean | null
          date_raw?: string | null
          date_to?: string | null
          discipline?: string | null
          distance_tags?: string[] | null
          distances?: string | null
          entry_fee?: string | null
          entry_url?: string | null
          id?: string | null
          is_featured?: boolean | null
          is_recurring?: boolean | null
          is_upcoming?: boolean | null
          lat?: number | null
          licensed?: string | null
          lng?: number | null
          location_raw?: string | null
          name?: string | null
          norm_created_at?: string | null
          norm_id?: string | null
          organiser?: string | null
          organiser_url?: string | null
          region?: string | null
          series_key?: string | null
          slug?: string | null
          sort_date?: string | null
          status?: string | null
          terrain_tags?: string[] | null
          town?: string | null
        }
        Update: {
          country?: string | null
          county?: string | null
          created_at?: string | null
          date_from?: string | null
          date_is_estimated?: boolean | null
          date_raw?: string | null
          date_to?: string | null
          discipline?: string | null
          distance_tags?: string[] | null
          distances?: string | null
          entry_fee?: string | null
          entry_url?: string | null
          id?: string | null
          is_featured?: boolean | null
          is_recurring?: boolean | null
          is_upcoming?: boolean | null
          lat?: number | null
          licensed?: string | null
          lng?: number | null
          location_raw?: string | null
          name?: string | null
          norm_created_at?: string | null
          norm_id?: string | null
          organiser?: string | null
          organiser_url?: string | null
          region?: string | null
          series_key?: string | null
          slug?: string | null
          sort_date?: string | null
          status?: string | null
          terrain_tags?: string[] | null
          town?: string | null
        }
        Relationships: []
      }
      research_review_queue: {
        Row: {
          conflicts: Json | null
          created_at: string | null
          evidence: Json | null
          id: string | null
          origin: string | null
          proposal: Json | null
          review_note: string | null
          run_id: string | null
          source_id: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      accept_and_apply_organiser: {
        Args: { _link_id: string; _note?: string; _reviewer_identity?: string }
        Returns: Json
      }
      admin_set_event_lifecycle: {
        Args: { _clear_duplicate?: boolean; _id: string; _status: string }
        Returns: string
      }
      approve_research_club_identity: {
        Args: {
          _club_id: string
          _fact: string
          _organisation_id: string
          _reviewer: string
          _source_url: string
        }
        Returns: string
      }
      collect_coverage_report: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      consume_login_rate: {
        Args: { _key_hash: string }
        Returns: {
          allowed: boolean
          bucket_hits: number
          day_hits: number
          retry_after_s: number
        }[]
      }
      consume_login_rate_global: {
        Args: Record<PropertyKey, never>
        Returns: {
          allowed: boolean
          bucket_hits: number
          day_hits: number
          retry_after_s: number
        }[]
      }
      consume_submission_rate: {
        Args: { _key_hash: string }
        Returns: {
          allowed: boolean
          day_hits: number
          hour_hits: number
          retry_after_s: number
        }[]
      }
      count_active_events: { Args: Record<PropertyKey, never>; Returns: number }
      cron_health_24h: {
        Args: Record<PropertyKey, never>
        Returns: {
          at: string
          detail: string
          kind: string
          name: string
        }[]
      }
      ea_sync_post_chunk: { Args: { p_from: number }; Returns: number }
      ea_sync_tick: { Args: Record<PropertyKey, never>; Returns: undefined }
      events_within_radius: {
        Args: {
          p_lat: number
          p_lng: number
          p_max_results?: number
          p_radius_miles: number
        }
        Returns: {
          county: string
          date_is_estimated: boolean
          date_raw: string
          distance_miles: number
          distance_type: string
          entry_fee: string
          entry_url: string
          governance: string
          id: string
          is_featured: boolean
          name: string
          organiser_type: string
          organiser_url: string
          race_profile: string
          slug: string
          town: string
        }[]
      }
      get_sync_review_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ingest_source_research: { Args: { _observations: Json }; Returns: Json }
      log_mcp_tool_call: {
        Args: {
          _client_hint: string
          _duration_ms: number
          _ok: boolean
          _tool_name: string
        }
        Returns: undefined
      }
      research_monitor_controls: {
        Args: { _source_ids?: string[] }
        Returns: Json
      }
      review_organisation_event_link_txn: {
        Args: {
          _action: string
          _link_id: string
          _note: string
          _reviewed_by: string
          _reviewer_identity: string
        }
        Returns: string
      }
      review_source_research: {
        Args: { _action: string; _id: string; _note: string; _reviewer: string }
        Returns: Json
      }
      run_england_athletics_chunked: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      search_clubs_v1: {
        Args: { lim?: number; q: string }
        Returns: {
          county: string
          governing_body: string
          id: string
          is_claimed: boolean
          name: string
          region: string
          slug: string
          town: string
        }[]
      }
      search_events_v1: {
        Args: { lim?: number; q: string }
        Returns: {
          county: string
          date_is_estimated: boolean
          distances: string
          id: string
          is_featured: boolean
          is_past: boolean
          name: string
          slug: string
          sort_date: string
          town: string
        }[]
      }
      set_import_secret: { Args: { p_value: string }; Returns: undefined }
      slugify: { Args: { input: string }; Returns: string }
      update_admin_event_checked: {
        Args: { _id: string; _note: string; _patch: Json }
        Returns: Json
      }
    }
    Enums: {
      event_governance:
        | "england_athletics"
        | "scottish_athletics"
        | "welsh_athletics"
        | "athletics_ni"
        | "tra"
        | "arc"
        | "fra"
        | "wfra"
        | "sha"
        | "parkrun"
        | "unlicensed"
        | "unknown"
      event_organiser_type:
        | "club"
        | "commercial"
        | "charity"
        | "parkrun"
        | "community"
        | "governing_body"
        | "unknown"
      event_race_profile:
        | "road_race"
        | "trail_race"
        | "fell_race"
        | "ultra"
        | "multi_terrain"
        | "track"
        | "cross_country"
        | "parkrun"
        | "virtual"
        | "other"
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
  public: {
    Enums: {
      event_governance: [
        "england_athletics",
        "scottish_athletics",
        "welsh_athletics",
        "athletics_ni",
        "tra",
        "arc",
        "fra",
        "wfra",
        "sha",
        "parkrun",
        "unlicensed",
        "unknown",
      ],
      event_organiser_type: [
        "club",
        "commercial",
        "charity",
        "parkrun",
        "community",
        "governing_body",
        "unknown",
      ],
      event_race_profile: [
        "road_race",
        "trail_race",
        "fell_race",
        "ultra",
        "multi_terrain",
        "track",
        "cross_country",
        "parkrun",
        "virtual",
        "other",
      ],
    },
  },
} as const
