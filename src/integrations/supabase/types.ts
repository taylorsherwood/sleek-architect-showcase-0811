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
      booking_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          display_date: string | null
          display_time: string | null
          duration_minutes: number
          email: string
          event_id: string | null
          id: string
          name: string
          phone: string
          start_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          display_date?: string | null
          display_time?: string | null
          duration_minutes?: number
          email: string
          event_id?: string | null
          id?: string
          name: string
          phone: string
          start_at: string
          status?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          display_date?: string | null
          display_time?: string | null
          duration_minutes?: number
          email?: string
          event_id?: string | null
          id?: string
          name?: string
          phone?: string
          start_at?: string
          status?: string
        }
        Relationships: []
      }
      buyer_questionnaires: {
        Row: {
          answers: NonNullable<Json>
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          created_at: string
          id: string
          page_url: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          created_at?: string
          id?: string
          page_url?: string | null
          user_agent?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          buyer_email?: string
          buyer_name?: string
          buyer_phone?: string
          created_at?: string
          id?: string
          page_url?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      communities: {
        Row: {
          canonical_url: string | null
          city: string
          county: string | null
          created_at: string
          demographics: NonNullable<Json>
          faqs: NonNullable<Json>
          full_overview: string | null
          gate_enabled: boolean
          gate_headline: string | null
          gate_subheadline: string | null
          hero_image_url: string | null
          hero_overlay_opacity: number
          highlights: NonNullable<Json>
          id: string
          local_highlights: NonNullable<Json>
          market_stats: NonNullable<Json>
          meta_description: string | null
          name: string
          our_take: string | null
          published: boolean
          realscout_reference: string | null
          related_communities: NonNullable<Json>
          report_extras: Json | null
          schools: NonNullable<Json>
          seo_title: string | null
          slug: string
          sort_order: number
          tagline: string | null
          teaser_summary: string | null
          thank_you_message: string | null
          transit: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          canonical_url?: string | null
          city?: string
          county?: string | null
          created_at?: string
          demographics?: NonNullable<Json>
          faqs?: NonNullable<Json>
          full_overview?: string | null
          gate_enabled?: boolean
          gate_headline?: string | null
          gate_subheadline?: string | null
          hero_image_url?: string | null
          hero_overlay_opacity?: number
          highlights?: NonNullable<Json>
          id?: string
          local_highlights?: NonNullable<Json>
          market_stats?: NonNullable<Json>
          meta_description?: string | null
          name: string
          our_take?: string | null
          published?: boolean
          realscout_reference?: string | null
          related_communities?: NonNullable<Json>
          report_extras?: Json | null
          schools?: NonNullable<Json>
          seo_title?: string | null
          slug: string
          sort_order?: number
          tagline?: string | null
          teaser_summary?: string | null
          thank_you_message?: string | null
          transit?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          canonical_url?: string | null
          city?: string
          county?: string | null
          created_at?: string
          demographics?: NonNullable<Json>
          faqs?: NonNullable<Json>
          full_overview?: string | null
          gate_enabled?: boolean
          gate_headline?: string | null
          gate_subheadline?: string | null
          hero_image_url?: string | null
          hero_overlay_opacity?: number
          highlights?: NonNullable<Json>
          id?: string
          local_highlights?: NonNullable<Json>
          market_stats?: NonNullable<Json>
          meta_description?: string | null
          name?: string
          our_take?: string | null
          published?: boolean
          realscout_reference?: string | null
          related_communities?: NonNullable<Json>
          report_extras?: Json | null
          schools?: NonNullable<Json>
          seo_title?: string | null
          slug?: string
          sort_order?: number
          tagline?: string | null
          teaser_summary?: string | null
          thank_you_message?: string | null
          transit?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      community_leads: {
        Row: {
          community_name: string
          community_slug: string
          created_at: string
          email: string
          first_name: string
          id: string
          interest: string | null
          last_name: string
          page_url: string | null
          phone: string
          referrer: string | null
          source_tag: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          community_name: string
          community_slug: string
          created_at?: string
          email: string
          first_name: string
          id?: string
          interest?: string | null
          last_name: string
          page_url?: string | null
          phone: string
          referrer?: string | null
          source_tag?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          community_name?: string
          community_slug?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          interest?: string | null
          last_name?: string
          page_url?: string | null
          phone?: string
          referrer?: string | null
          source_tag?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      community_report_grants: {
        Row: {
          community_slug: string
          created_at: string
          email: string
          expires_at: string
          id: string
          last_accessed_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          community_slug: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          last_accessed_at?: string | null
          token_hash: string
        }
        Update: {
          community_slug?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          last_accessed_at?: string | null
          token_hash?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          created_at: string
          email: string
          extra: NonNullable<Json>
          id: string
          message: string | null
          name: string
          page_url: string | null
          phone: string | null
          referrer: string | null
          source: string
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          zapier_error: string | null
          zapier_status: Database["public"]["Enums"]["lead_zapier_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          extra?: NonNullable<Json>
          id?: string
          message?: string | null
          name: string
          page_url?: string | null
          phone?: string | null
          referrer?: string | null
          source?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          zapier_error?: string | null
          zapier_status?: Database["public"]["Enums"]["lead_zapier_status"]
        }
        Update: {
          created_at?: string
          email?: string
          extra?: NonNullable<Json>
          id?: string
          message?: string | null
          name?: string
          page_url?: string | null
          phone?: string | null
          referrer?: string | null
          source?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          zapier_error?: string | null
          zapier_status?: Database["public"]["Enums"]["lead_zapier_status"]
        }
        Relationships: []
      }
      listing_leads: {
        Row: {
          created_at: string
          cta_clicked: string | null
          email: string
          id: string
          listing_id: string | null
          message: string | null
          name: string
          page_url: string | null
          phone: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta_clicked?: string | null
          email: string
          id?: string
          listing_id?: string | null
          message?: string | null
          name: string
          page_url?: string | null
          phone?: string | null
          source?: string | null
        }
        Update: {
          created_at?: string
          cta_clicked?: string | null
          email?: string
          id?: string
          listing_id?: string | null
          message?: string | null
          name?: string
          page_url?: string | null
          phone?: string | null
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_leads_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_media: {
        Row: {
          alt_text: string | null
          caption: string | null
          created_at: string
          display_order: number
          focal_point: string | null
          id: string
          is_featured: boolean
          listing_id: string
          media_type: string
          media_url: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          caption?: string | null
          created_at?: string
          display_order?: number
          focal_point?: string | null
          id?: string
          is_featured?: boolean
          listing_id: string
          media_type?: string
          media_url: string
        }
        Update: {
          alt_text?: string | null
          caption?: string | null
          created_at?: string
          display_order?: number
          focal_point?: string | null
          id?: string
          is_featured?: boolean
          listing_id?: string
          media_type?: string
          media_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_media_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          acres: number | null
          address: string | null
          agent_headshot_url: string | null
          agent_name: string | null
          baths: number | null
          beds: number | null
          city: string | null
          created_at: string
          full_description: string | null
          hero_image_url: string | null
          hero_video_url: string | null
          id: string
          is_published: boolean
          meta_description: string | null
          meta_title: string | null
          mls_number: string | null
          neighborhood: string | null
          og_image_url: string | null
          price: number | null
          property_type: string | null
          short_intro: string | null
          slug: string
          sqft: number | null
          state: string | null
          status: string | null
          title: string
          updated_at: string
          year_built: number | null
          zip: string | null
        }
        ComputedFields: never
        Insert: {
          acres?: number | null
          address?: string | null
          agent_headshot_url?: string | null
          agent_name?: string | null
          baths?: number | null
          beds?: number | null
          city?: string | null
          created_at?: string
          full_description?: string | null
          hero_image_url?: string | null
          hero_video_url?: string | null
          id?: string
          is_published?: boolean
          meta_description?: string | null
          meta_title?: string | null
          mls_number?: string | null
          neighborhood?: string | null
          og_image_url?: string | null
          price?: number | null
          property_type?: string | null
          short_intro?: string | null
          slug: string
          sqft?: number | null
          state?: string | null
          status?: string | null
          title: string
          updated_at?: string
          year_built?: number | null
          zip?: string | null
        }
        Update: {
          acres?: number | null
          address?: string | null
          agent_headshot_url?: string | null
          agent_name?: string | null
          baths?: number | null
          beds?: number | null
          city?: string | null
          created_at?: string
          full_description?: string | null
          hero_image_url?: string | null
          hero_video_url?: string | null
          id?: string
          is_published?: boolean
          meta_description?: string | null
          meta_title?: string | null
          mls_number?: string | null
          neighborhood?: string | null
          og_image_url?: string | null
          price?: number | null
          property_type?: string | null
          short_intro?: string | null
          slug?: string
          sqft?: number | null
          state?: string | null
          status?: string | null
          title?: string
          updated_at?: string
          year_built?: number | null
          zip?: string | null
        }
        Relationships: []
      }
      private_edition_grants: {
        Row: {
          created_at: string
          edition_slug: string
          email: string
          expires_at: string
          id: string
          last_accessed_at: string | null
          lead_id: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          edition_slug: string
          email: string
          expires_at?: string
          id?: string
          last_accessed_at?: string | null
          lead_id?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string
          edition_slug?: string
          email?: string
          expires_at?: string
          id?: string
          last_accessed_at?: string | null
          lead_id?: string | null
          token_hash?: string
        }
        Relationships: []
      }
      private_editions: {
        Row: {
          active: boolean
          closing_note: string | null
          created_at: string
          dek: string
          edition_label: string
          from_the_desk: string | null
          hero_image_url: string | null
          how_this_works: string | null
          id: string
          is_featured: boolean
          issue_number: string
          market: string
          pdf_url: string | null
          published_at: string
          sections: NonNullable<Json>
          sign_off: Json | null
          slug: string
          sort_order: number
          subtitle: string
          title: string
          updated_at: string
          volume: string | null
          watermark: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          closing_note?: string | null
          created_at?: string
          dek: string
          edition_label: string
          from_the_desk?: string | null
          hero_image_url?: string | null
          how_this_works?: string | null
          id?: string
          is_featured?: boolean
          issue_number: string
          market: string
          pdf_url?: string | null
          published_at?: string
          sections?: NonNullable<Json>
          sign_off?: Json | null
          slug: string
          sort_order?: number
          subtitle: string
          title: string
          updated_at?: string
          volume?: string | null
          watermark?: string | null
        }
        Update: {
          active?: boolean
          closing_note?: string | null
          created_at?: string
          dek?: string
          edition_label?: string
          from_the_desk?: string | null
          hero_image_url?: string | null
          how_this_works?: string | null
          id?: string
          is_featured?: boolean
          issue_number?: string
          market?: string
          pdf_url?: string | null
          published_at?: string
          sections?: NonNullable<Json>
          sign_off?: Json | null
          slug?: string
          sort_order?: number
          subtitle?: string
          title?: string
          updated_at?: string
          volume?: string | null
          watermark?: string | null
        }
        Relationships: []
      }
      provider_response_cache: {
        Row: {
          cache_key: string
          expires_at: string
          payload: NonNullable<Json>
          status: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          expires_at: string
          payload: NonNullable<Json>
          status?: number
          updated_at?: string
        }
        Update: {
          cache_key?: string
          expires_at?: string
          payload?: NonNullable<Json>
          status?: number
          updated_at?: string
        }
        Relationships: []
      }
      story_sections: {
        Row: {
          animation_style: string | null
          background_style: string | null
          body: string | null
          button_label: string | null
          button_url: string | null
          created_at: string
          display_order: number
          eyebrow: string | null
          id: string
          is_visible: boolean
          listing_id: string
          media_url: string | null
          secondary_media_url: string | null
          section_type: string
          title: string | null
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          animation_style?: string | null
          background_style?: string | null
          body?: string | null
          button_label?: string | null
          button_url?: string | null
          created_at?: string
          display_order?: number
          eyebrow?: string | null
          id?: string
          is_visible?: boolean
          listing_id: string
          media_url?: string | null
          secondary_media_url?: string | null
          section_type: string
          title?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          animation_style?: string | null
          background_style?: string | null
          body?: string | null
          button_label?: string | null
          button_url?: string | null
          created_at?: string
          display_order?: number
          eyebrow?: string | null
          id?: string
          is_visible?: boolean
          listing_id?: string
          media_url?: string | null
          secondary_media_url?: string | null
          section_type?: string
          title?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "story_sections_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_agent_profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          headshot_url: string | null
          instagram_url: string | null
          linkedin_url: string | null
          phone: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          headshot_url?: string | null
          instagram_url?: string | null
          linkedin_url?: string | null
          phone?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          headshot_url?: string | null
          instagram_url?: string | null
          linkedin_url?: string | null
          phone?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tour_feedback: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          rating: number | null
          reaction: string
          stop_id: string | null
          tour_id: string
          updated_at: string
          visitor_hash: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number | null
          reaction?: string
          stop_id?: string | null
          tour_id: string
          updated_at?: string
          visitor_hash?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number | null
          reaction?: string
          stop_id?: string | null
          tour_id?: string
          updated_at?: string
          visitor_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tour_feedback_stop_id_fkey"
            columns: ["stop_id"]
            isOneToOne: false
            referencedRelation: "tour_stops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tour_feedback_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tour_stops: {
        Row: {
          address: string
          agent_note: string | null
          arrival_time: string | null
          baths: number | null
          beds: number | null
          buyer_note: string | null
          created_at: string
          display_order: number
          id: string
          lat: number | null
          list_price: number | null
          lng: number | null
          mls_number: string | null
          photo_url: string | null
          showing_date: string | null
          sqft: number | null
          tour_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          agent_note?: string | null
          arrival_time?: string | null
          baths?: number | null
          beds?: number | null
          buyer_note?: string | null
          created_at?: string
          display_order?: number
          id?: string
          lat?: number | null
          list_price?: number | null
          lng?: number | null
          mls_number?: string | null
          photo_url?: string | null
          showing_date?: string | null
          sqft?: number | null
          tour_id: string
        }
        Update: {
          address?: string
          agent_note?: string | null
          arrival_time?: string | null
          baths?: number | null
          beds?: number | null
          buyer_note?: string | null
          created_at?: string
          display_order?: number
          id?: string
          lat?: number | null
          list_price?: number | null
          lng?: number | null
          mls_number?: string | null
          photo_url?: string | null
          showing_date?: string | null
          sqft?: number | null
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tour_stops_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "tours"
            referencedColumns: ["id"]
          },
        ]
      }
      tours: {
        Row: {
          agent_id: string | null
          archived: boolean
          area: string | null
          buyer_name: string
          co_agent_name: string | null
          created_at: string
          id: string
          intro_message: string | null
          slug: string
          start_location: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["app_tour_status"]
          tour_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          archived?: boolean
          area?: string | null
          buyer_name: string
          co_agent_name?: string | null
          created_at?: string
          id?: string
          intro_message?: string | null
          slug: string
          start_location?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["app_tour_status"]
          tour_date?: string | null
          updated_at?: string
        }
        Update: {
          agent_id?: string | null
          archived?: boolean
          area?: string | null
          buyer_name?: string
          co_agent_name?: string | null
          created_at?: string
          id?: string
          intro_message?: string | null
          slug?: string
          start_location?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["app_tour_status"]
          tour_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tours_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "tour_agent_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      communities_public: {
        Row: {
          canonical_url: string | null
          city: string | null
          county: string | null
          faqs: Json | null
          gate_enabled: boolean | null
          gate_headline: string | null
          gate_subheadline: string | null
          hero_image_url: string | null
          hero_overlay_opacity: number | null
          highlights: Json | null
          id: string | null
          meta_description: string | null
          name: string | null
          published: boolean | null
          related_communities: Json | null
          seo_title: string | null
          slug: string | null
          sort_order: number | null
          tagline: string | null
          teaser_summary: string | null
          thank_you_message: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          canonical_url?: string | null
          city?: string | null
          county?: string | null
          faqs?: Json | null
          gate_enabled?: boolean | null
          gate_headline?: string | null
          gate_subheadline?: string | null
          hero_image_url?: string | null
          hero_overlay_opacity?: number | null
          highlights?: Json | null
          id?: string | null
          meta_description?: string | null
          name?: string | null
          published?: boolean | null
          related_communities?: Json | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number | null
          tagline?: string | null
          teaser_summary?: string | null
          thank_you_message?: string | null
          updated_at?: string | null
        }
        Update: {
          canonical_url?: string | null
          city?: string | null
          county?: string | null
          faqs?: Json | null
          gate_enabled?: boolean | null
          gate_headline?: string | null
          gate_subheadline?: string | null
          hero_image_url?: string | null
          hero_overlay_opacity?: number | null
          highlights?: Json | null
          id?: string | null
          meta_description?: string | null
          name?: string | null
          published?: boolean | null
          related_communities?: Json | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number | null
          tagline?: string | null
          teaser_summary?: string | null
          thank_you_message?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      private_editions_public: {
        Row: {
          active: boolean | null
          dek: string | null
          edition_label: string | null
          from_the_desk: string | null
          hero_image_url: string | null
          id: string | null
          is_featured: boolean | null
          issue_number: string | null
          market: string | null
          published_at: string | null
          slug: string | null
          sort_order: number | null
          subtitle: string | null
          title: string | null
          volume: string | null
          watermark: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          dek?: string | null
          edition_label?: string | null
          from_the_desk?: string | null
          hero_image_url?: string | null
          id?: string | null
          is_featured?: boolean | null
          issue_number?: string | null
          market?: string | null
          published_at?: string | null
          slug?: string | null
          sort_order?: number | null
          subtitle?: string | null
          title?: string | null
          volume?: string | null
          watermark?: string | null
        }
        Update: {
          active?: boolean | null
          dek?: string | null
          edition_label?: string | null
          from_the_desk?: string | null
          hero_image_url?: string | null
          id?: string | null
          is_featured?: boolean | null
          issue_number?: string | null
          market?: string | null
          published_at?: string | null
          slug?: string | null
          sort_order?: number | null
          subtitle?: string | null
          title?: string | null
          volume?: string | null
          watermark?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_my_tour_feedback: {
        Args: { _tour_id: string; _visitor_token: string }
        Returns: {
          comment: string
          rating: number
          stop_id: string
          updated_at: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      save_tour_feedback: {
        Args: {
          _comment: string
          _rating: number
          _stop_id: string
          _tour_id: string
          _visitor_token: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "tour_editor"
      app_tour_status: "draft" | "published"
      lead_zapier_status: "pending" | "sent" | "failed" | "blocked"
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
      app_role: ["admin", "tour_editor"],
      app_tour_status: ["draft", "published"],
      lead_zapier_status: ["pending", "sent", "failed", "blocked"],
    },
  },
} as const
