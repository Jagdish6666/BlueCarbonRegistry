import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Building, Globe, Users, MapPin } from 'lucide-react';

const Registration = () => {
  const [entityType, setEntityType] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    website: '',
    organization: '',
    companyName: '',
    industryType: '',
    annualCarbonEmissions: '',
    registrationNumber: '',
    locationName: '',
    contactPersonName: '',
    contactPersonPhone: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive"
      });
      return;
    }

    if (!entityType) {
      toast({
        title: "Error", 
        description: "Please select an entity type",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      // Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            role: entityType === 'company' ? 'community' : entityType,
            entity_type: entityType,
            company_name: formData.companyName,
            industry_type: formData.industryType,
            annual_carbon_emissions: formData.annualCarbonEmissions ? parseFloat(formData.annualCarbonEmissions) : null,
            phone: formData.phone,
            address: formData.address,
            website: formData.website,
            organization: formData.organization,
            registration_number: formData.registrationNumber,
            location_name: formData.locationName,
            contact_person_name: formData.contactPersonName,
            contact_person_phone: formData.contactPersonPhone,
          }
        }
      });

      if (authError) throw authError;

      toast({
        title: "Registration Submitted",
        description: "Your registration has been submitted for approval. You will be notified once it's reviewed.",
      });

      // Reset form
      setFormData({
        name: '', email: '', password: '', confirmPassword: '', phone: '', address: '',
        website: '', organization: '', companyName: '', industryType: '', annualCarbonEmissions: '',
        registrationNumber: '', locationName: '', contactPersonName: '', contactPersonPhone: '',
      });
      setEntityType('');

    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const renderEntitySpecificFields = () => {
    switch (entityType) {
      case 'company':
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  placeholder="Your Company Ltd."
                  required
                />
              </div>
              <div>
                <Label htmlFor="industryType">Industry Type</Label>
                <Select onValueChange={(value) => handleInputChange('industryType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manufacturing">Manufacturing</SelectItem>
                    <SelectItem value="energy">Energy</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="agriculture">Agriculture</SelectItem>
                    <SelectItem value="transport">Transportation</SelectItem>
                    <SelectItem value="construction">Construction</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="registrationNumber">Registration Number</Label>
                <Input
                  id="registrationNumber"
                  value={formData.registrationNumber}
                  onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                  placeholder="CIN/Registration Number"
                />
              </div>
              <div>
                <Label htmlFor="annualCarbonEmissions">Annual Carbon Emissions (tCO2)</Label>
                <Input
                  id="annualCarbonEmissions"
                  type="number"
                  value={formData.annualCarbonEmissions}
                  onChange={(e) => handleInputChange('annualCarbonEmissions', e.target.value)}
                  placeholder="10000"
                />
              </div>
            </div>
          </>
        );
      
      case 'ngo':
        return (
          <div>
            <Label htmlFor="organization">NGO Name *</Label>
            <Input
              id="organization"
              value={formData.organization}
              onChange={(e) => handleInputChange('organization', e.target.value)}
              placeholder="Environmental Protection Foundation"
              required
            />
          </div>
        );
      
      case 'panchayat':
        return (
          <div>
            <Label htmlFor="organization">Panchayat Name *</Label>
            <Input
              id="organization"
              value={formData.organization}
              onChange={(e) => handleInputChange('organization', e.target.value)}
              placeholder="Village Panchayat Name"
              required
            />
          </div>
        );
      
      case 'community':
        return (
          <div>
            <Label htmlFor="organization">Community Group Name</Label>
            <Input
              id="organization"
              value={formData.organization}
              onChange={(e) => handleInputChange('organization', e.target.value)}
              placeholder="Community Organization Name"
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'company': return <Building className="w-5 h-5" />;
      case 'ngo': return <Globe className="w-5 h-5" />;
      case 'community': return <Users className="w-5 h-5" />;
      case 'panchayat': return <MapPin className="w-5 h-5" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary">Register with NCCR</CardTitle>
          <CardDescription>
            Join the National Centre for Coastal Research carbon credit program
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Entity Type Selection */}
            <div>
              <Label htmlFor="entityType">Entity Type *</Label>
              <Select value={entityType} onValueChange={setEntityType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your entity type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="company">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      Company/Corporation
                    </div>
                  </SelectItem>
                  <SelectItem value="ngo">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      NGO/Non-Profit
                    </div>
                  </SelectItem>
                  <SelectItem value="community">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Community Group
                    </div>
                  </SelectItem>
                  <SelectItem value="panchayat">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Panchayat/Government
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Entity-specific fields */}
            {entityType && (
              <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  {getEntityIcon(entityType)}
                  {entityType.charAt(0).toUpperCase() + entityType.slice(1)} Information
                </div>
                {renderEntitySpecificFields()}
              </div>
            )}

            {/* Contact Information */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+91-9876543210"
                />
              </div>
              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://example.com"
                />
              </div>
            </div>

            {/* Location */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="locationName">Location</Label>
                <Input
                  id="locationName"
                  value={formData.locationName}
                  onChange={(e) => handleInputChange('locationName', e.target.value)}
                  placeholder="Mumbai, Maharashtra"
                />
              </div>
              <div>
                <Label htmlFor="contactPersonPhone">Contact Person Phone</Label>
                <Input
                  id="contactPersonPhone"
                  value={formData.contactPersonPhone}
                  onChange={(e) => handleInputChange('contactPersonPhone', e.target.value)}
                  placeholder="+91-9876543210"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Complete address..."
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Registration'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Registration;
