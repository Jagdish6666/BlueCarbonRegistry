-- Add blockchain-specific fields and tables for SIH compliance

-- Add blockchain transaction hash to existing submissions table
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS blockchain_tx_hash TEXT;

-- Create blockchain_transactions table for immutable record keeping
CREATE TABLE IF NOT EXISTS public.blockchain_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_hash TEXT NOT NULL UNIQUE,
  block_number BIGINT,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('project_registration', 'credit_issuance', 'credit_transfer', 'verification_update')),
  submission_id UUID REFERENCES public.submissions(id),
  carbon_credit_id UUID REFERENCES public.carbon_credits(id),
  from_address TEXT,
  to_address TEXT,
  gas_used BIGINT,
  gas_price BIGINT,
  transaction_fee NUMERIC(18,8),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  block_timestamp TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create smart_contracts table to track deployed contracts
CREATE TABLE IF NOT EXISTS public.smart_contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_address TEXT NOT NULL UNIQUE,
  contract_type TEXT NOT NULL CHECK (contract_type IN ('carbon_credit_token', 'mrv_registry', 'verification_oracle')),
  abi_json JSONB NOT NULL,
  deployment_tx_hash TEXT NOT NULL,
  deployed_at TIMESTAMP WITH TIME ZONE NOT NULL,
  deployed_by UUID REFERENCES public.profiles(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  network_id INTEGER NOT NULL DEFAULT 1, -- 1 for mainnet, can be changed for testnets
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create drone_survey_data table for field data integration
CREATE TABLE IF NOT EXISTS public.drone_survey_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id UUID NOT NULL REFERENCES public.submissions(id),
  survey_date DATE NOT NULL,
  pilot_name TEXT,
  flight_duration_minutes INTEGER,
  area_covered_hectares NUMERIC(10,2),
  altitude_meters INTEGER,
  weather_conditions TEXT,
  vegetation_coverage_percentage NUMERIC(5,2),
  species_identified TEXT[],
  image_urls TEXT[],
  gps_coordinates JSONB, -- Array of lat/lng coordinates for flight path
  soil_ph_levels JSONB, -- Array of pH measurements
  water_quality_data JSONB, -- Various water quality metrics
  biomass_estimates JSONB, -- Estimated biomass data
  carbon_stock_estimate NUMERIC(10,2),
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_by UUID REFERENCES public.profiles(id),
  verified_at TIMESTAMP WITH TIME ZONE,
  blockchain_tx_hash TEXT, -- Reference to blockchain transaction
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.blockchain_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smart_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drone_survey_data ENABLE ROW LEVEL SECURITY;

-- RLS Policies for blockchain_transactions
CREATE POLICY "Admins can view all blockchain transactions" 
ON public.blockchain_transactions 
FOR SELECT 
USING (get_current_user_role() = 'admin');

CREATE POLICY "Users can view transactions related to their submissions" 
ON public.blockchain_transactions 
FOR SELECT 
USING (
  submission_id IN (
    SELECT id FROM public.submissions WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can insert blockchain transactions" 
ON public.blockchain_transactions 
FOR INSERT 
WITH CHECK (get_current_user_role() = 'admin');

-- RLS Policies for smart_contracts
CREATE POLICY "Admins can manage smart contracts" 
ON public.smart_contracts 
FOR ALL 
USING (get_current_user_role() = 'admin');

CREATE POLICY "All authenticated users can view active contracts" 
ON public.smart_contracts 
FOR SELECT 
USING (is_active = true);

-- RLS Policies for drone_survey_data
CREATE POLICY "Admins can view all drone survey data" 
ON public.drone_survey_data 
FOR SELECT 
USING (get_current_user_role() = 'admin');

CREATE POLICY "Users can view drone data for their own submissions" 
ON public.drone_survey_data 
FOR SELECT 
USING (
  submission_id IN (
    SELECT id FROM public.submissions WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert drone data for their own submissions" 
ON public.drone_survey_data 
FOR INSERT 
WITH CHECK (
  submission_id IN (
    SELECT id FROM public.submissions WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Admins can update drone survey verification" 
ON public.drone_survey_data 
FOR UPDATE 
USING (get_current_user_role() = 'admin');

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_hash ON public.blockchain_transactions(transaction_hash);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_submission ON public.blockchain_transactions(submission_id);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_type ON public.blockchain_transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_smart_contracts_address ON public.smart_contracts(contract_address);
CREATE INDEX IF NOT EXISTS idx_smart_contracts_type ON public.smart_contracts(contract_type);
CREATE INDEX IF NOT EXISTS idx_drone_survey_submission ON public.drone_survey_data(submission_id);
CREATE INDEX IF NOT EXISTS idx_drone_survey_date ON public.drone_survey_data(survey_date);

-- Add triggers for updated_at
CREATE TRIGGER update_blockchain_transactions_updated_at
  BEFORE UPDATE ON public.blockchain_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_smart_contracts_updated_at
  BEFORE UPDATE ON public.smart_contracts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_drone_survey_data_updated_at
  BEFORE UPDATE ON public.drone_survey_data
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
