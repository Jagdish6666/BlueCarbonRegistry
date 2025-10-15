-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE user_role AS ENUM ('admin', 'ngo', 'community', 'panchayat');
CREATE TYPE project_status AS ENUM ('pending', 'approved', 'rejected', 'active', 'completed');
CREATE TYPE ecosystem_type AS ENUM ('mangrove', 'seagrass', 'salt_marsh', 'mixed');
CREATE TYPE monitoring_data_type AS ENUM ('field_measurement', 'drone_survey', 'satellite_imagery', 'water_quality');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE credit_status AS ENUM ('issued', 'transferred', 'retired');

-- Create profiles table
CREATE TABLE profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role user_role NOT NULL,
    organization TEXT,
    phone TEXT,
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create blue_carbon_projects table
CREATE TABLE blue_carbon_projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    coordinates JSONB NOT NULL,
    area_hectares DECIMAL NOT NULL CHECK (area_hectares > 0),
    status project_status DEFAULT 'pending' NOT NULL,
    submitted_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    approved_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    estimated_carbon_sequestration DECIMAL NOT NULL CHECK (estimated_carbon_sequestration >= 0),
    carbon_credits_issued DECIMAL DEFAULT 0 CHECK (carbon_credits_issued >= 0),
    ecosystem_type ecosystem_type NOT NULL
);

-- Create monitoring_data table
CREATE TABLE monitoring_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES blue_carbon_projects(id) ON DELETE CASCADE NOT NULL,
    collected_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    data_type monitoring_data_type NOT NULL,
    biomass_data JSONB,
    water_quality_data JSONB,
    vegetation_coverage DECIMAL CHECK (vegetation_coverage >= 0 AND vegetation_coverage <= 100),
    carbon_stock_estimate DECIMAL CHECK (carbon_stock_estimate >= 0),
    collection_date DATE NOT NULL,
    verification_status verification_status DEFAULT 'pending' NOT NULL,
    verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    notes TEXT
);

-- Create carbon_credits table
CREATE TABLE carbon_credits (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES blue_carbon_projects(id) ON DELETE CASCADE NOT NULL,
    credit_amount DECIMAL NOT NULL CHECK (credit_amount > 0),
    issuance_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    vintage_year INTEGER NOT NULL CHECK (vintage_year >= 2000),
    verification_standard TEXT NOT NULL,
    serial_number TEXT UNIQUE NOT NULL,
    status credit_status DEFAULT 'issued' NOT NULL,
    blockchain_hash TEXT,
    issued_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    current_owner UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create file_uploads table
CREATE TABLE file_uploads (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    project_id UUID REFERENCES blue_carbon_projects(id) ON DELETE CASCADE,
    monitoring_data_id UUID REFERENCES monitoring_data(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL CHECK (file_size > 0),
    uploaded_by UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    description TEXT,
    
    -- Ensure at least one reference exists
    CHECK (project_id IS NOT NULL OR monitoring_data_id IS NOT NULL)
);

-- Create indexes for better performance
CREATE INDEX idx_blue_carbon_projects_status ON blue_carbon_projects(status);
CREATE INDEX idx_blue_carbon_projects_submitted_by ON blue_carbon_projects(submitted_by);
CREATE INDEX idx_blue_carbon_projects_ecosystem_type ON blue_carbon_projects(ecosystem_type);
CREATE INDEX idx_monitoring_data_project_id ON monitoring_data(project_id);
CREATE INDEX idx_monitoring_data_verification_status ON monitoring_data(verification_status);
CREATE INDEX idx_carbon_credits_project_id ON carbon_credits(project_id);
CREATE INDEX idx_carbon_credits_current_owner ON carbon_credits(current_owner);
CREATE INDEX idx_file_uploads_project_id ON file_uploads(project_id);
CREATE INDEX idx_file_uploads_monitoring_data_id ON file_uploads(monitoring_data_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_blue_carbon_projects_updated_at BEFORE UPDATE ON blue_carbon_projects 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE blue_carbon_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE monitoring_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE carbon_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_uploads ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Blue carbon projects policies
CREATE POLICY "Users can view all projects" ON blue_carbon_projects
    FOR SELECT USING (true);
CREATE POLICY "Users can insert their own projects" ON blue_carbon_projects
    FOR INSERT WITH CHECK (auth.uid() = submitted_by);
CREATE POLICY "Users can update their own projects" ON blue_carbon_projects
    FOR UPDATE USING (auth.uid() = submitted_by);
CREATE POLICY "Admins can update all projects" ON blue_carbon_projects
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Monitoring data policies
CREATE POLICY "Users can view monitoring data" ON monitoring_data
    FOR SELECT USING (true);
CREATE POLICY "Users can insert their own monitoring data" ON monitoring_data
    FOR INSERT WITH CHECK (auth.uid() = collected_by);
CREATE POLICY "Admins can verify monitoring data" ON monitoring_data
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Carbon credits policies
CREATE POLICY "Users can view carbon credits" ON carbon_credits
    FOR SELECT USING (true);
CREATE POLICY "Admins can issue carbon credits" ON carbon_credits
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );
CREATE POLICY "Owners can transfer their carbon credits" ON carbon_credits
    FOR UPDATE USING (auth.uid() = current_owner OR 
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- File uploads policies
CREATE POLICY "Users can view file uploads" ON file_uploads
    FOR SELECT USING (true);
CREATE POLICY "Users can upload files" ON file_uploads
    FOR INSERT WITH CHECK (auth.uid() = uploaded_by);

-- Create storage bucket for file uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('blue-carbon-files', 'blue-carbon-files', true);

-- Storage policies
CREATE POLICY "Users can upload files" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'blue-carbon-files' AND auth.uid() IS NOT NULL);
CREATE POLICY "Users can view files" ON storage.objects
    FOR SELECT USING (bucket_id = 'blue-carbon-files');

-- Function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, email, name, role)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'name', 'New User'),
        COALESCE(new.raw_user_meta_data->>'role', 'community')::user_role
    );
    RETURN new;
END;
$$ language plpgsql security definer;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
