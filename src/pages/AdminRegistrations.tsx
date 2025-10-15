import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Building, Globe, Users, MapPin, Check, X, Eye, Search } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface Registration {
  id: string;
  name: string;
  email: string;
  entity_type: 'individual' | 'company' | 'ngo' | 'community' | 'panchayat';
  registration_status: 'pending' | 'approved' | 'rejected';
  company_name?: string;
  industry_type?: string;
  organization?: string;
  annual_carbon_emissions?: number;
  location_name?: string;
  phone?: string;
  address?: string;
  website?: string;
  contact_person_name?: string;
  contact_person_phone?: string;
  created_at: string;
  approved_at?: string;
  approved_by?: string;
}

const AdminRegistrations = () => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchRegistrations();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('admin-registrations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        () => {
          fetchRegistrations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    let filtered = registrations;
    
    if (searchTerm) {
      filtered = filtered.filter(reg => 
        reg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.organization?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(reg => reg.registration_status === statusFilter);
    }
    
    setFilteredRegistrations(filtered);
  }, [registrations, searchTerm, statusFilter]);

  const fetchRegistrations = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('entity_type', 'individual')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRegistrations(data || []);
    } catch (error) {
      console.error('Error fetching registrations:', error);
      toast({
        title: "Error",
        description: "Failed to fetch registrations",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateRegistrationStatus = async (registrationId: string, status: 'approved' | 'rejected') => {
    if (!user) return;
    
    setActionLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          registration_status: status,
          approved_by: user.id,
          approved_at: new Date().toISOString()
        })
        .eq('id', registrationId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Registration ${status} successfully`,
      });

      setSelectedRegistration(null);
    } catch (error) {
      console.error('Error updating registration:', error);
      toast({
        title: "Error",
        description: "Failed to update registration status",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'company': return <Building className="w-4 h-4" />;
      case 'ngo': return <Globe className="w-4 h-4" />;
      case 'community': return <Users className="w-4 h-4" />;
      case 'panchayat': return <MapPin className="w-4 h-4" />;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'approved':
        return <Badge variant="default" className="bg-green-500">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading registrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Entity Registrations</h1>
        <p className="text-muted-foreground">Manage company, NGO, community, and panchayat registrations</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search by name, email, company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'pending', 'approved', 'rejected'].map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registrations List */}
      <div className="grid gap-4">
        {filteredRegistrations.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No registrations found</p>
            </CardContent>
          </Card>
        ) : (
          filteredRegistrations.map((registration) => (
            <Card key={registration.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getEntityIcon(registration.entity_type)}
                    <div>
                      <h3 className="font-semibold">
                        {registration.company_name || registration.organization || registration.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{registration.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {registration.entity_type.charAt(0).toUpperCase() + registration.entity_type.slice(1)}
                        </span>
                        {registration.location_name && (
                          <>
                            <span className="text-xs text-muted-foreground">•</span>
                            <span className="text-xs text-muted-foreground">{registration.location_name}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(registration.registration_status)}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedRegistration(registration)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            {getEntityIcon(registration.entity_type)}
                            Registration Details
                          </DialogTitle>
                          <DialogDescription>
                            Review and manage this registration
                          </DialogDescription>
                        </DialogHeader>
                        
                        {selectedRegistration && (
                          <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="text-sm font-medium">Name</label>
                                <p className="text-sm text-muted-foreground">{selectedRegistration.name}</p>
                              </div>
                              <div>
                                <label className="text-sm font-medium">Email</label>
                                <p className="text-sm text-muted-foreground">{selectedRegistration.email}</p>
                              </div>
                              <div>
                                <label className="text-sm font-medium">Entity Type</label>
                                <p className="text-sm text-muted-foreground">
                                  {selectedRegistration.entity_type.charAt(0).toUpperCase() + selectedRegistration.entity_type.slice(1)}
                                </p>
                              </div>
                              <div>
                                <label className="text-sm font-medium">Status</label>
                                <div className="mt-1">
                                  {getStatusBadge(selectedRegistration.registration_status)}
                                </div>
                              </div>
                            </div>

                            {selectedRegistration.company_name && (
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Company Name</label>
                                  <p className="text-sm text-muted-foreground">{selectedRegistration.company_name}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Industry</label>
                                  <p className="text-sm text-muted-foreground">{selectedRegistration.industry_type || 'N/A'}</p>
                                </div>
                              </div>
                            )}

                            {selectedRegistration.organization && (
                              <div>
                                <label className="text-sm font-medium">Organization</label>
                                <p className="text-sm text-muted-foreground">{selectedRegistration.organization}</p>
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="text-sm font-medium">Phone</label>
                                <p className="text-sm text-muted-foreground">{selectedRegistration.phone || 'N/A'}</p>
                              </div>
                              <div>
                                <label className="text-sm font-medium">Website</label>
                                <p className="text-sm text-muted-foreground">{selectedRegistration.website || 'N/A'}</p>
                              </div>
                            </div>

                            {selectedRegistration.address && (
                              <div>
                                <label className="text-sm font-medium">Address</label>
                                <p className="text-sm text-muted-foreground">{selectedRegistration.address}</p>
                              </div>
                            )}

                            {selectedRegistration.annual_carbon_emissions && (
                              <div>
                                <label className="text-sm font-medium">Annual Carbon Emissions</label>
                                <p className="text-sm text-muted-foreground">
                                  {selectedRegistration.annual_carbon_emissions.toLocaleString()} tCO2
                                </p>
                              </div>
                            )}

                            <div>
                              <label className="text-sm font-medium">Registered On</label>
                              <p className="text-sm text-muted-foreground">
                                {new Date(selectedRegistration.created_at).toLocaleDateString()}
                              </p>
                            </div>

                            {selectedRegistration.registration_status === 'pending' && (
                              <div className="flex gap-2 pt-4 border-t">
                                <Button
                                  onClick={() => updateRegistrationStatus(selectedRegistration.id, 'approved')}
                                  disabled={actionLoading}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  <Check className="w-4 h-4 mr-2" />
                                  Approve
                                </Button>
                                <Button
                                  variant="destructive"
                                  onClick={() => updateRegistrationStatus(selectedRegistration.id, 'rejected')}
                                  disabled={actionLoading}
                                  className="flex-1"
                                >
                                  <X className="w-4 h-4 mr-2" />
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminRegistrations;
