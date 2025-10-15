import { supabase } from '@/integrations/supabase/client';

export interface BlueCarbonProject {
  id?: string;
  title: string;
  description?: string;
  location_name?: string;
  location_lat?: number;
  location_lng?: number;
  area_hectares?: number;
  estimated_carbon_sequestration?: number;
  restoration_type: 'mangrove_plantation' | 'seagrass_restoration' | 'salt_marsh_restoration' | 'coral_restoration' | 'coastal_afforestation';
  planting_date?: string;
  species_planted?: string[];
  images?: string[];
  verification_documents?: string[];
  contact_person_name?: string;
  contact_person_email?: string;
  contact_person_phone?: string;
  expected_completion_date?: string;
  project_timeline?: string;
  monitoring_frequency?: string;
}

export interface MonitoringData {
  id?: string;
  submission_id: string;
  monitoring_date: string;
  carbon_stock_current?: number;
  vegetation_health_score?: number;
  survival_rate_percentage?: number;
  new_growth_areas?: number;
  gps_coordinates?: any;
  photos?: string[];
  weather_conditions?: string;
  soil_quality_notes?: string;
  biodiversity_observations?: string;
  community_engagement_notes?: string;
  monitoring_officer?: string;
  maintenance_activities?: string[];
  challenges_faced?: string;
  corrective_actions?: string;
}

export const blueCarbonApi = {
  // Projects/Submissions
  async createProject(project: BlueCarbonProject) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const { data, error } = await supabase
      .from('submissions')
      .insert({
        title: project.title,
        description: project.description,
        location_name: project.location_name,
        location_lat: project.location_lat,
        location_lng: project.location_lng,
        area_hectares: project.area_hectares,
        estimated_carbon_sequestration: project.estimated_carbon_sequestration,
        restoration_type: project.restoration_type,
        planting_date: project.planting_date,
        species_planted: project.species_planted,
        images: project.images,
        verification_documents: project.verification_documents,
        contact_person_name: project.contact_person_name,
        contact_person_email: project.contact_person_email,
        contact_person_phone: project.contact_person_phone,
        expected_completion_date: project.expected_completion_date,
        project_timeline: project.project_timeline,
        monitoring_frequency: project.monitoring_frequency,
        user_id: user.id,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getProjects(status?: string, userId?: string) {
    let query = supabase
      .from('submissions')
      .select(`
        *,
        user:profiles!submissions_user_id_fkey(name, email, organization, role),
        approver:profiles!submissions_approved_by_fkey(name, email)
      `);

    if (status) {
      query = query.eq('status', status as any);
    }

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getProjectById(id: string) {
    const { data, error } = await supabase
      .from('submissions')
      .select(`
        *,
        user:profiles!submissions_user_id_fkey(name, email, organization, role),
        approver:profiles!submissions_approved_by_fkey(name, email)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async updateProjectStatus(id: string, status: string, rejectionReason?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const updateData: any = {
      status: status as any,
      approved_by: status === 'approved' ? user.id : null,
      approved_at: status === 'approved' ? new Date().toISOString() : null,
    };

    if (status === 'rejected' && rejectionReason) {
      updateData.rejection_reason = rejectionReason;
    }

    const { data, error } = await supabase
      .from('submissions')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Monitoring Data
  async addMonitoringData(monitoringData: MonitoringData) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const { data, error } = await supabase
      .from('project_monitoring')
      .insert({
        ...monitoringData,
        verified_by: null,
        verification_status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getMonitoringData(submissionId?: string) {
    let query = supabase
      .from('project_monitoring')
      .select(`
        *,
        submission:submissions!project_monitoring_submission_id_fkey(title, location_name, user_id),
        verifier:profiles!project_monitoring_verified_by_fkey(name)
      `);

    if (submissionId) {
      query = query.eq('submission_id', submissionId);
    }

    const { data, error } = await query.order('monitoring_date', { ascending: false });
    if (error) throw error;
    return data;
  },

  async verifyMonitoringData(id: string, status: 'verified' | 'rejected') {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const { data, error } = await supabase
      .from('project_monitoring')
      .update({
        verification_status: status,
        verified_by: user.id,
        verified_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Carbon Credits
  async issueCarbonCredits(submissionId: string, creditsIssued: number, recipientId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const { data, error } = await supabase
      .from('carbon_credits')
      .insert({
        submission_id: submissionId,
        credits_issued: creditsIssued,
        recipient_id: recipientId,
        issued_by: user.id,
        issued_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getCarbonCredits(userId?: string) {
    let query = supabase
      .from('carbon_credits')
      .select(`
        *,
        submission:submissions!carbon_credits_submission_id_fkey(title, location_name, restoration_type),
        issuer:profiles!carbon_credits_issued_by_fkey(name),
        recipient:profiles!carbon_credits_recipient_id_fkey(name, organization)
      `);

    if (userId) {
      query = query.eq('recipient_id', userId);
    }

    const { data, error } = await query.order('issued_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Companies
  async createCompany(companyData: any) {
    const { data, error } = await supabase
      .from('companies')
      .insert({
        ...companyData,
        status: 'pending',
        registration_date: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getCompanies(status?: string) {
    let query = supabase
      .from('companies')
      .select('*');

    if (status) {
      query = query.eq('status', status as any);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async updateCompanyStatus(id: string, status: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const { data, error } = await supabase
      .from('companies')
      .update({
        status: status as any,
        approved_by: status === 'approved' ? user.id : null,
        approved_at: status === 'approved' ? new Date().toISOString() : null
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Carbon Credit Requests
  async createCreditRequest(requestData: any) {
    const { data, error } = await supabase
      .from('carbon_credit_requests')
      .insert({
        ...requestData,
        status: 'pending',
        requested_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getCreditRequests(status?: string) {
    let query = supabase
      .from('carbon_credit_requests')
      .select(`
        *,
        company:companies!carbon_credit_requests_company_id_fkey(name, contact_person_name, contact_person_email)
      `);

    if (status) {
      query = query.eq('status', status as any);
    }

    const { data, error } = await query.order('requested_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async updateCreditRequestStatus(id: string, status: string, creditsApproved?: number, adminNotes?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Authentication required');

    const updateData: any = {
      status: status as any,
      processed_by: user.id,
      processed_at: new Date().toISOString(),
      admin_notes: adminNotes
    };

    if (status === 'approved' && creditsApproved) {
      updateData.credits_approved = creditsApproved;
      updateData.payment_deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days from now
    }

    const { data, error } = await supabase
      .from('carbon_credit_requests')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Dashboard Analytics
  async getDashboardStats(userId?: string, userRole?: string) {
    const stats = {
      totalProjects: 0,
      activeProjects: 0,
      approvedProjects: 0,
      pendingProjects: 0,
      rejectedProjects: 0,
      totalCarbonCredits: 0,
      totalAreaRestored: 0,
      totalCompanies: 0,
      pendingCreditRequests: 0,
      totalCreditRequests: 0
    };

    // Get project counts
    let projectQuery = supabase
      .from('submissions')
      .select('status, area_hectares, estimated_carbon_sequestration');

    if (userRole !== 'admin' && userId) {
      projectQuery = projectQuery.eq('user_id', userId);
    }

    const { data: projects } = await projectQuery;
    if (projects) {
      stats.totalProjects = projects.length;
      stats.activeProjects = projects.filter(p => p.status === 'approved').length;
      stats.approvedProjects = projects.filter(p => p.status === 'approved').length;
      stats.pendingProjects = projects.filter(p => p.status === 'pending').length;
      stats.rejectedProjects = projects.filter(p => p.status === 'rejected').length;
      stats.totalAreaRestored = projects.reduce((sum, p) => sum + (p.area_hectares || 0), 0);
    }

    // Get carbon credits
    const { data: credits } = await supabase
      .from('carbon_credits')
      .select('credits_issued');
    
    if (credits) {
      stats.totalCarbonCredits = credits.reduce((sum, c) => sum + (c.credits_issued || 0), 0);
    }

    // Get company stats (admin only)
    if (userRole === 'admin') {
      const { data: companies } = await supabase
        .from('companies')
        .select('status');
      
      if (companies) {
        stats.totalCompanies = companies.length;
      }

      const { data: creditRequests } = await supabase
        .from('carbon_credit_requests')
        .select('status');
      
      if (creditRequests) {
        stats.totalCreditRequests = creditRequests.length;
        stats.pendingCreditRequests = creditRequests.filter(r => r.status === 'pending').length;
      }
    }

    return stats;
  },

  // Send Email Notification
  async sendNotificationEmail(type: string, recipientEmail: string, recipientName: string, data: any) {
    const { data: result, error } = await supabase.functions.invoke('send-notification-email', {
      body: {
        type,
        recipientEmail,
        recipientName,
        data
      }
    });

    if (error) throw error;
    return result;
  },

  // Calculate Carbon Pricing
  async calculateCarbonPricing(credits: number, companyData?: any) {
    const { data: result, error } = await supabase.functions.invoke('calculate-carbon-pricing', {
      body: {
        credits,
        companyData
      }
    });

    if (error) throw error;
    return result;
  }
};
