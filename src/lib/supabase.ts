import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cslodcpkkawtlamxmgte.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzbG9kY3Bra2F3dGxhbXhtZ3RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxMzYyMDgsImV4cCI6MjA3MzcxMjIwOH0.lC-Heim9CpH1WZBSsbMK38mRlUES0vBzsAhFNxLVcDI';

if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your-project') || supabaseKey.includes('your-anon-key')) {
  console.warn('⚠️ Supabase not configured properly. Please update your Supabase project URL and anon key.');
  // Create a mock client for development
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database Types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: 'admin' | 'ngo' | 'community' | 'panchayat';
          organization: string | null;
          phone: string | null;
          address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          role: 'admin' | 'ngo' | 'community' | 'panchayat';
          organization?: string | null;
          phone?: string | null;
          address?: string | null;
        };
        Update: {
          name?: string;
          role?: 'admin' | 'ngo' | 'community' | 'panchayat';
          organization?: string | null;
          phone?: string | null;
          address?: string | null;
        };
      };
      blue_carbon_projects: {
        Row: {
          id: string;
          name: string;
          description: string;
          location: string;
          coordinates: {
            lat: number;
            lng: number;
          };
          area_hectares: number;
          status: 'pending' | 'approved' | 'rejected' | 'active' | 'completed';
          submitted_by: string;
          approved_by: string | null;
          created_at: string;
          updated_at: string;
          estimated_carbon_sequestration: number;
          carbon_credits_issued: number;
          ecosystem_type: 'mangrove' | 'seagrass' | 'salt_marsh' | 'mixed';
        };
        Insert: {
          name: string;
          description: string;
          location: string;
          coordinates: {
            lat: number;
            lng: number;
          };
          area_hectares: number;
          submitted_by: string;
          estimated_carbon_sequestration: number;
          ecosystem_type: 'mangrove' | 'seagrass' | 'salt_marsh' | 'mixed';
        };
        Update: {
          name?: string;
          description?: string;
          location?: string;
          coordinates?: {
            lat: number;
            lng: number;
          };
          area_hectares?: number;
          status?: 'pending' | 'approved' | 'rejected' | 'active' | 'completed';
          approved_by?: string | null;
          estimated_carbon_sequestration?: number;
          carbon_credits_issued?: number;
        };
      };
      monitoring_data: {
        Row: {
          id: string;
          project_id: string;
          collected_by: string;
          data_type: 'field_measurement' | 'drone_survey' | 'satellite_imagery' | 'water_quality';
          biomass_data: any | null;
          water_quality_data: any | null;
          vegetation_coverage: number | null;
          carbon_stock_estimate: number | null;
          collection_date: string;
          verification_status: 'pending' | 'verified' | 'rejected';
          verified_by: string | null;
          created_at: string;
          notes: string | null;
        };
        Insert: {
          project_id: string;
          collected_by: string;
          data_type: 'field_measurement' | 'drone_survey' | 'satellite_imagery' | 'water_quality';
          biomass_data?: any | null;
          water_quality_data?: any | null;
          vegetation_coverage?: number | null;
          carbon_stock_estimate?: number | null;
          collection_date: string;
          notes?: string | null;
        };
        Update: {
          biomass_data?: any | null;
          water_quality_data?: any | null;
          vegetation_coverage?: number | null;
          carbon_stock_estimate?: number | null;
          verification_status?: 'pending' | 'verified' | 'rejected';
          verified_by?: string | null;
          notes?: string | null;
        };
      };
      carbon_credits: {
        Row: {
          id: string;
          project_id: string;
          credit_amount: number;
          issuance_date: string;
          vintage_year: number;
          verification_standard: string;
          serial_number: string;
          status: 'issued' | 'transferred' | 'retired';
          blockchain_hash: string | null;
          issued_by: string;
          current_owner: string;
          created_at: string;
        };
        Insert: {
          project_id: string;
          credit_amount: number;
          vintage_year: number;
          verification_standard: string;
          serial_number: string;
          issued_by: string;
          current_owner: string;
        };
        Update: {
          status?: 'issued' | 'transferred' | 'retired';
          blockchain_hash?: string | null;
          current_owner?: string;
        };
      };
      file_uploads: {
        Row: {
          id: string;
          project_id: string | null;
          monitoring_data_id: string | null;
          file_name: string;
          file_path: string;
          file_type: string;
          file_size: number;
          uploaded_by: string;
          upload_date: string;
          description: string | null;
        };
        Insert: {
          project_id?: string | null;
          monitoring_data_id?: string | null;
          file_name: string;
          file_path: string;
          file_type: string;
          file_size: number;
          uploaded_by: string;
          description?: string | null;
        };
        Update: {
          description?: string | null;
        };
      };
    };
  };
}
