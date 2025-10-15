export type UserRole = 'admin' | 'ngo' | 'community' | 'panchayat';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
}

export interface Project {
  id: string;
  name: string;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  area: number; // in hectares - mapped from area_hectares
  carbonSequestration: number; // in tons - mapped from estimated_carbon_sequestration
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'completed';
  submittedBy: string; // mapped from submitted_by
  submittedAt: Date; // mapped from created_at
  approvedAt?: Date; // mapped from updated_at when approved
  carbonCredits: number; // mapped from carbon_credits_issued
  images: string[]; // from file_uploads
  description: string;
  ecosystemType?: 'mangrove' | 'seagrass' | 'salt_marsh' | 'mixed';
}

export interface MonitoringRecord {
  id: string;
  projectId: string;
  dataType: 'field_measurement' | 'drone_survey' | 'satellite_imagery' | 'water_quality';
  collectedBy: string;
  collectionDate: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  carbonStockEstimate?: number;
  vegetationCoverage?: number;
  notes?: string;
}

export interface CarbonCredit {
  id: string;
  projectId: string;
  creditAmount: number;
  serialNumber: string;
  issuanceDate: string;
  vintageYear: number;
  status: 'issued' | 'transferred' | 'retired';
  currentOwner: string;
}

export interface MetricCard {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: string;
}

export interface ChartData {
  name: string;
  value: number;
  credits?: number;
  area?: number;
}
