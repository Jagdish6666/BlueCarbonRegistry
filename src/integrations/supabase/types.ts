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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown | null
          new_data: Json | null
          old_data: Json | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown | null
          new_data?: Json | null
          old_data?: Json | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown | null
          new_data?: Json | null
          old_data?: Json | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      blockchain_transactions: {
        Row: {
          block_number: number | null
          block_timestamp: string | null
          carbon_credit_id: string | null
          created_at: string
          from_address: string | null
          gas_price: number | null
          gas_used: number | null
          id: string
          status: string
          submission_id: string | null
          to_address: string | null
          transaction_fee: number | null
          transaction_hash: string
          transaction_type: string
          updated_at: string
        }
        Insert: {
          block_number?: number | null
          block_timestamp?: string | null
          carbon_credit_id?: string | null
          created_at?: string
          from_address?: string | null
          gas_price?: number | null
          gas_used?: number | null
          id?: string
          status?: string
          submission_id?: string | null
          to_address?: string | null
          transaction_fee?: number | null
          transaction_hash: string
          transaction_type: string
          updated_at?: string
        }
        Update: {
          block_number?: number | null
          block_timestamp?: string | null
          carbon_credit_id?: string | null
          created_at?: string
          from_address?: string | null
          gas_price?: number | null
          gas_used?: number | null
          id?: string
          status?: string
          submission_id?: string | null
          to_address?: string | null
          transaction_fee?: number | null
          transaction_hash?: string
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blockchain_transactions_carbon_credit_id_fkey"
            columns: ["carbon_credit_id"]
            isOneToOne: false
            referencedRelation: "carbon_credits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blockchain_transactions_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      carbon_credit_requests: {
        Row: {
          admin_notes: string | null
          company_id: string
          created_at: string | null
          credits_approved: number | null
          credits_requested: number
          id: string
          justification: string | null
          payment_deadline: string | null
          payment_status: Database["public"]["Enums"]["payment_status"] | null
          processed_at: string | null
          processed_by: string | null
          purpose: string | null
          requested_at: string | null
          status: Database["public"]["Enums"]["credit_request_status"] | null
          total_amount: number
          unit_price: number
          updated_at: string | null
        }
        Insert: {
          admin_notes?: string | null
          company_id: string
          created_at?: string | null
          credits_approved?: number | null
          credits_requested: number
          id?: string
          justification?: string | null
          payment_deadline?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"] | null
          processed_at?: string | null
          processed_by?: string | null
          purpose?: string | null
          requested_at?: string | null
          status?: Database["public"]["Enums"]["credit_request_status"] | null
          total_amount: number
          unit_price: number
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          company_id?: string
          created_at?: string | null
          credits_approved?: number | null
          credits_requested?: number
          id?: string
          justification?: string | null
          payment_deadline?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"] | null
          processed_at?: string | null
          processed_by?: string | null
          purpose?: string | null
          requested_at?: string | null
          status?: Database["public"]["Enums"]["credit_request_status"] | null
          total_amount?: number
          unit_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "carbon_credit_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carbon_credit_requests_processed_by_fkey"
            columns: ["processed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      carbon_credits: {
        Row: {
          blockchain_tx_hash: string | null
          created_at: string
          credits_issued: number
          id: string
          issued_at: string
          issued_by: string
          recipient_id: string
          submission_id: string
          token_contract_address: string | null
          token_id: string | null
        }
        Insert: {
          blockchain_tx_hash?: string | null
          created_at?: string
          credits_issued: number
          id?: string
          issued_at?: string
          issued_by: string
          recipient_id: string
          submission_id: string
          token_contract_address?: string | null
          token_id?: string | null
        }
        Update: {
          blockchain_tx_hash?: string | null
          created_at?: string
          credits_issued?: number
          id?: string
          issued_at?: string
          issued_by?: string
          recipient_id?: string
          submission_id?: string
          token_contract_address?: string | null
          token_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "carbon_credits_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      carbon_pricing: {
        Row: {
          base_price: number
          calculated_by: string | null
          created_at: string | null
          current_price: number
          demand_factor: number | null
          effective_from: string | null
          factors_data: Json | null
          id: string
          market_multiplier: number | null
          seasonal_factor: number | null
          supply_factor: number | null
        }
        Insert: {
          base_price?: number
          calculated_by?: string | null
          created_at?: string | null
          current_price: number
          demand_factor?: number | null
          effective_from?: string | null
          factors_data?: Json | null
          id?: string
          market_multiplier?: number | null
          seasonal_factor?: number | null
          supply_factor?: number | null
        }
        Update: {
          base_price?: number
          calculated_by?: string | null
          created_at?: string | null
          current_price?: number
          demand_factor?: number | null
          effective_from?: string | null
          factors_data?: Json | null
          id?: string
          market_multiplier?: number | null
          seasonal_factor?: number | null
          supply_factor?: number | null
        }
        Relationships: []
      }
      carbon_purchase_requests: {
        Row: {
          admin_notes: string | null
          blockchain_tx_hash: string | null
          created_at: string | null
          credits_requested: number
          id: string
          justification: string | null
          processed_at: string | null
          processed_by: string | null
          purpose: string | null
          requested_at: string | null
          requester_id: string
          status: string | null
          total_amount: number
          unit_price: number
          updated_at: string | null
        }
        Insert: {
          admin_notes?: string | null
          blockchain_tx_hash?: string | null
          created_at?: string | null
          credits_requested: number
          id?: string
          justification?: string | null
          processed_at?: string | null
          processed_by?: string | null
          purpose?: string | null
          requested_at?: string | null
          requester_id: string
          status?: string | null
          total_amount: number
          unit_price?: number
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          blockchain_tx_hash?: string | null
          created_at?: string | null
          credits_requested?: number
          id?: string
          justification?: string | null
          processed_at?: string | null
          processed_by?: string | null
          purpose?: string | null
          requested_at?: string | null
          requester_id?: string
          status?: string | null
          total_amount?: number
          unit_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "carbon_purchase_requests_processed_by_fkey"
            columns: ["processed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carbon_purchase_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          annual_carbon_emissions: number | null
          approved_at: string | null
          approved_by: string | null
          carbon_credits_owned: number | null
          company_size: string | null
          contact_person_email: string
          contact_person_name: string
          contact_person_phone: string | null
          created_at: string | null
          documents: string[] | null
          email: string
          id: string
          industry_type: string | null
          location_lat: number | null
          location_lng: number | null
          location_name: string | null
          name: string
          phone: string | null
          registration_date: string | null
          registration_number: string | null
          status: Database["public"]["Enums"]["company_status"] | null
          total_credits_purchased: number | null
          updated_at: string | null
          verification_documents: string[] | null
          website: string | null
        }
        Insert: {
          address?: string | null
          annual_carbon_emissions?: number | null
          approved_at?: string | null
          approved_by?: string | null
          carbon_credits_owned?: number | null
          company_size?: string | null
          contact_person_email: string
          contact_person_name: string
          contact_person_phone?: string | null
          created_at?: string | null
          documents?: string[] | null
          email: string
          id?: string
          industry_type?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          name: string
          phone?: string | null
          registration_date?: string | null
          registration_number?: string | null
          status?: Database["public"]["Enums"]["company_status"] | null
          total_credits_purchased?: number | null
          updated_at?: string | null
          verification_documents?: string[] | null
          website?: string | null
        }
        Update: {
          address?: string | null
          annual_carbon_emissions?: number | null
          approved_at?: string | null
          approved_by?: string | null
          carbon_credits_owned?: number | null
          company_size?: string | null
          contact_person_email?: string
          contact_person_name?: string
          contact_person_phone?: string | null
          created_at?: string | null
          documents?: string[] | null
          email?: string
          id?: string
          industry_type?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          name?: string
          phone?: string | null
          registration_date?: string | null
          registration_number?: string | null
          status?: Database["public"]["Enums"]["company_status"] | null
          total_credits_purchased?: number | null
          updated_at?: string | null
          verification_documents?: string[] | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      drone_survey_data: {
        Row: {
          altitude_meters: number | null
          area_covered_hectares: number | null
          biomass_estimates: Json | null
          blockchain_tx_hash: string | null
          carbon_stock_estimate: number | null
          created_at: string
          flight_duration_minutes: number | null
          gps_coordinates: Json | null
          id: string
          image_urls: string[] | null
          pilot_name: string | null
          soil_ph_levels: Json | null
          species_identified: string[] | null
          submission_id: string
          survey_date: string
          updated_at: string
          vegetation_coverage_percentage: number | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          water_quality_data: Json | null
          weather_conditions: string | null
        }
        Insert: {
          altitude_meters?: number | null
          area_covered_hectares?: number | null
          biomass_estimates?: Json | null
          blockchain_tx_hash?: string | null
          carbon_stock_estimate?: number | null
          created_at?: string
          flight_duration_minutes?: number | null
          gps_coordinates?: Json | null
          id?: string
          image_urls?: string[] | null
          pilot_name?: string | null
          soil_ph_levels?: Json | null
          species_identified?: string[] | null
          submission_id: string
          survey_date: string
          updated_at?: string
          vegetation_coverage_percentage?: number | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          water_quality_data?: Json | null
          weather_conditions?: string | null
        }
        Update: {
          altitude_meters?: number | null
          area_covered_hectares?: number | null
          biomass_estimates?: Json | null
          blockchain_tx_hash?: string | null
          carbon_stock_estimate?: number | null
          created_at?: string
          flight_duration_minutes?: number | null
          gps_coordinates?: Json | null
          id?: string
          image_urls?: string[] | null
          pilot_name?: string | null
          soil_ph_levels?: Json | null
          species_identified?: string[] | null
          submission_id?: string
          survey_date?: string
          updated_at?: string
          vegetation_coverage_percentage?: number | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          water_quality_data?: Json | null
          weather_conditions?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drone_survey_data_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drone_survey_data_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          email_sent_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          is_email_sent: boolean | null
          is_read: boolean | null
          message: string
          recipient_id: string
          recipient_type: string
          sender_id: string | null
          title: string
          type: string
        }
        Insert: {
          created_at?: string | null
          email_sent_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_email_sent?: boolean | null
          is_read?: boolean | null
          message: string
          recipient_id: string
          recipient_type: string
          sender_id?: string | null
          title: string
          type: string
        }
        Update: {
          created_at?: string | null
          email_sent_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_email_sent?: boolean | null
          is_read?: boolean | null
          message?: string
          recipient_id?: string
          recipient_type?: string
          sender_id?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          company_id: string
          created_at: string | null
          credit_request_id: string
          currency: string | null
          gateway_response: Json | null
          id: string
          paid_at: string | null
          payment_method: string | null
          status: Database["public"]["Enums"]["payment_status"] | null
          transaction_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          company_id: string
          created_at?: string | null
          credit_request_id: string
          currency?: string | null
          gateway_response?: Json | null
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          transaction_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          company_id?: string
          created_at?: string | null
          credit_request_id?: string
          currency?: string | null
          gateway_response?: Json | null
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          transaction_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_credit_request_id_fkey"
            columns: ["credit_request_id"]
            isOneToOne: false
            referencedRelation: "carbon_credit_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          annual_carbon_emissions: number | null
          approved_at: string | null
          approved_by: string | null
          company_name: string | null
          contact_person_name: string | null
          contact_person_phone: string | null
          created_at: string | null
          email: string
          entity_type: Database["public"]["Enums"]["entity_type"] | null
          id: string
          industry_type: string | null
          location_lat: number | null
          location_lng: number | null
          location_name: string | null
          name: string
          organization: string | null
          phone: string | null
          registration_number: string | null
          registration_status:
            | Database["public"]["Enums"]["registration_status"]
            | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string | null
          verification_documents: string[] | null
          website: string | null
        }
        Insert: {
          address?: string | null
          annual_carbon_emissions?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          contact_person_name?: string | null
          contact_person_phone?: string | null
          created_at?: string | null
          email: string
          entity_type?: Database["public"]["Enums"]["entity_type"] | null
          id: string
          industry_type?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          name: string
          organization?: string | null
          phone?: string | null
          registration_number?: string | null
          registration_status?:
            | Database["public"]["Enums"]["registration_status"]
            | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
          verification_documents?: string[] | null
          website?: string | null
        }
        Update: {
          address?: string | null
          annual_carbon_emissions?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          contact_person_name?: string | null
          contact_person_phone?: string | null
          created_at?: string | null
          email?: string
          entity_type?: Database["public"]["Enums"]["entity_type"] | null
          id?: string
          industry_type?: string | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          name?: string
          organization?: string | null
          phone?: string | null
          registration_number?: string | null
          registration_status?:
            | Database["public"]["Enums"]["registration_status"]
            | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
          verification_documents?: string[] | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_monitoring: {
        Row: {
          biodiversity_observations: string | null
          carbon_stock_current: number | null
          challenges_faced: string | null
          community_engagement_notes: string | null
          corrective_actions: string | null
          created_at: string | null
          gps_coordinates: Json | null
          id: string
          maintenance_activities: string[] | null
          monitoring_date: string
          monitoring_officer: string | null
          new_growth_areas: number | null
          photos: string[] | null
          soil_quality_notes: string | null
          submission_id: string
          survival_rate_percentage: number | null
          updated_at: string | null
          vegetation_health_score: number | null
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
          weather_conditions: string | null
        }
        Insert: {
          biodiversity_observations?: string | null
          carbon_stock_current?: number | null
          challenges_faced?: string | null
          community_engagement_notes?: string | null
          corrective_actions?: string | null
          created_at?: string | null
          gps_coordinates?: Json | null
          id?: string
          maintenance_activities?: string[] | null
          monitoring_date: string
          monitoring_officer?: string | null
          new_growth_areas?: number | null
          photos?: string[] | null
          soil_quality_notes?: string | null
          submission_id: string
          survival_rate_percentage?: number | null
          updated_at?: string | null
          vegetation_health_score?: number | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
          weather_conditions?: string | null
        }
        Update: {
          biodiversity_observations?: string | null
          carbon_stock_current?: number | null
          challenges_faced?: string | null
          community_engagement_notes?: string | null
          corrective_actions?: string | null
          created_at?: string | null
          gps_coordinates?: Json | null
          id?: string
          maintenance_activities?: string[] | null
          monitoring_date?: string
          monitoring_officer?: string | null
          new_growth_areas?: number | null
          photos?: string[] | null
          soil_quality_notes?: string | null
          submission_id?: string
          survival_rate_percentage?: number | null
          updated_at?: string | null
          vegetation_health_score?: number | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
          weather_conditions?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_monitoring_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_monitoring_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      real_time_notifications: {
        Row: {
          created_at: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          is_read: boolean | null
          message: string
          notification_type: string
          recipient_id: string
          sender_id: string | null
          title: string
        }
        Insert: {
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          notification_type: string
          recipient_id: string
          sender_id?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          notification_type?: string
          recipient_id?: string
          sender_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "real_time_notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "real_time_notifications_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_contracts: {
        Row: {
          abi_json: Json
          contract_address: string
          contract_type: string
          created_at: string
          deployed_at: string
          deployed_by: string | null
          deployment_tx_hash: string
          id: string
          is_active: boolean
          network_id: number
          updated_at: string
        }
        Insert: {
          abi_json: Json
          contract_address: string
          contract_type: string
          created_at?: string
          deployed_at: string
          deployed_by?: string | null
          deployment_tx_hash: string
          id?: string
          is_active?: boolean
          network_id?: number
          updated_at?: string
        }
        Update: {
          abi_json?: Json
          contract_address?: string
          contract_type?: string
          created_at?: string
          deployed_at?: string
          deployed_by?: string | null
          deployment_tx_hash?: string
          id?: string
          is_active?: boolean
          network_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_contracts_deployed_by_fkey"
            columns: ["deployed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          approved_by: string | null
          area_hectares: number | null
          blockchain_tx_hash: string | null
          contact_person_email: string | null
          contact_person_name: string | null
          contact_person_phone: string | null
          created_at: string
          description: string | null
          drone_survey_data: Json | null
          estimated_carbon_sequestration: number | null
          expected_completion_date: string | null
          id: string
          images: string[] | null
          location_lat: number | null
          location_lng: number | null
          location_name: string | null
          monitoring_frequency: string | null
          planting_date: string | null
          project_timeline: string | null
          rejection_reason: string | null
          restoration_type: Database["public"]["Enums"]["restoration_type"]
          species_planted: string[] | null
          status: Database["public"]["Enums"]["submission_status"]
          title: string
          updated_at: string
          user_id: string
          verification_documents: string[] | null
        }
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          area_hectares?: number | null
          blockchain_tx_hash?: string | null
          contact_person_email?: string | null
          contact_person_name?: string | null
          contact_person_phone?: string | null
          created_at?: string
          description?: string | null
          drone_survey_data?: Json | null
          estimated_carbon_sequestration?: number | null
          expected_completion_date?: string | null
          id?: string
          images?: string[] | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          monitoring_frequency?: string | null
          planting_date?: string | null
          project_timeline?: string | null
          rejection_reason?: string | null
          restoration_type: Database["public"]["Enums"]["restoration_type"]
          species_planted?: string[] | null
          status?: Database["public"]["Enums"]["submission_status"]
          title: string
          updated_at?: string
          user_id: string
          verification_documents?: string[] | null
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          area_hectares?: number | null
          blockchain_tx_hash?: string | null
          contact_person_email?: string | null
          contact_person_name?: string | null
          contact_person_phone?: string | null
          created_at?: string
          description?: string | null
          drone_survey_data?: Json | null
          estimated_carbon_sequestration?: number | null
          expected_completion_date?: string | null
          id?: string
          images?: string[] | null
          location_lat?: number | null
          location_lng?: number | null
          location_name?: string | null
          monitoring_frequency?: string | null
          planting_date?: string | null
          project_timeline?: string | null
          rejection_reason?: string | null
          restoration_type?: Database["public"]["Enums"]["restoration_type"]
          species_planted?: string[] | null
          status?: Database["public"]["Enums"]["submission_status"]
          title?: string
          updated_at?: string
          user_id?: string
          verification_documents?: string[] | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_admin_auth_user: {
        Args: {
          user_email: string
          user_name?: string
          user_organization?: string
          user_password: string
        }
        Returns: Json
      }
      create_admin_user: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
    Enums: {
      company_status: "pending" | "approved" | "rejected" | "suspended"
      credit_request_status: "pending" | "approved" | "rejected" | "paid"
      entity_type: "individual" | "company" | "ngo" | "community" | "panchayat"
      payment_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "refunded"
      registration_status: "pending" | "approved" | "rejected"
      restoration_type:
        | "mangrove_plantation"
        | "seagrass_restoration"
        | "salt_marsh_restoration"
        | "coral_restoration"
        | "coastal_afforestation"
      submission_status: "pending" | "approved" | "rejected" | "under_review"
      user_role: "admin" | "ngo" | "community" | "panchayat"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      company_status: ["pending", "approved", "rejected", "suspended"],
      credit_request_status: ["pending", "approved", "rejected", "paid"],
      entity_type: ["individual", "company", "ngo", "community", "panchayat"],
      payment_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "refunded",
      ],
      registration_status: ["pending", "approved", "rejected"],
      restoration_type: [
        "mangrove_plantation",
        "seagrass_restoration",
        "salt_marsh_restoration",
        "coral_restoration",
        "coastal_afforestation",
      ],
      submission_status: ["pending", "approved", "rejected", "under_review"],
      user_role: ["admin", "ngo", "community", "panchayat"],
    },
  },
} as const
