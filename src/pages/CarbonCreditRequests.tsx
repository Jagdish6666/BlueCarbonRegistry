import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { CreditCard, Plus, DollarSign, Clock, Check, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface CarbonCreditRequest {
  id: string;
  credits_requested: number;
  unit_price: number;
  total_amount: number;
  purpose?: string;
  justification?: string;
  status: string;
  requested_at: string;
  processed_at?: string;
  admin_notes?: string;
  blockchain_tx_hash?: string;
  requester_id: string;
  profiles?: {
    name: string;
    email: string;
    entity_type: string;
    company_name?: string;
    organization?: string;
  } | null;
}

const CarbonCreditRequests = () => {
  const [requests, setRequests] = useState<CarbonCreditRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewRequest, setShowNewRequest] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const [newRequest, setNewRequest] = useState({
    credits_requested: '',
    purpose: '',
    justification: '',
  });

  useEffect(() => {
    fetchRequests();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('carbon-credit-requests')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'carbon_purchase_requests'
        },
        () => {
          fetchRequests();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchRequests = async () => {
    try {
      let query = supabase
        .from('carbon_purchase_requests')
        .select(`
          *,
          profiles:requester_id (
            name,
            email,
            entity_type,
            company_name,
            organization
          )
        `)
        .order('requested_at', { ascending: false });

      // If not admin, only show own requests
      if (user?.role !== 'admin') {
        query = query.eq('requester_id', user?.id);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRequests((data as any) || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch credit requests",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createRequest = async () => {
    if (!user) return;
    
    if (!newRequest.credits_requested || !newRequest.purpose) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    setActionLoading(true);
    try {
      const { error } = await supabase
        .from('carbon_purchase_requests')
        .insert({
          requester_id: user.id,
          credits_requested: parseFloat(newRequest.credits_requested),
          unit_price: 50,
          total_amount: parseFloat(newRequest.credits_requested) * 50,
          purpose: newRequest.purpose,
          justification: newRequest.justification,
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Carbon credit request submitted successfully",
      });

      setNewRequest({ credits_requested: '', purpose: '', justification: '' });
      setShowNewRequest(false);
    } catch (error) {
      console.error('Error creating request:', error);
      toast({
        title: "Error",
        description: "Failed to create request",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const updateRequestStatus = async (requestId: string, status: 'approved' | 'rejected', adminNotes?: string) => {
    setActionLoading(true);
    try {
      const updateData: any = {
        status,
        processed_at: new Date().toISOString(),
        processed_by: user?.id,
      };

      if (adminNotes) {
        updateData.admin_notes = adminNotes;
      }

      // If approved, generate blockchain transaction hash
      if (status === 'approved') {
        updateData.blockchain_tx_hash = `0x${Math.random().toString(16).substr(2, 40)}`;
      }

      const { error } = await supabase
        .from('carbon_purchase_requests')
        .update(updateData)
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Request ${status} successfully`,
      });
    } catch (error) {
      console.error('Error updating request:', error);
      toast({
        title: "Error",
        description: "Failed to update request status",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="default" className="bg-green-500"><Check className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Carbon Credit Requests</h1>
          <p className="text-muted-foreground">
            {user?.role === 'admin' ? 'Manage all carbon credit purchase requests' : 'Your carbon credit purchase requests'}
          </p>
        </div>
        {user?.role !== 'admin' && (
          <Dialog open={showNewRequest} onOpenChange={setShowNewRequest}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Request Credits
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Carbon Credits</DialogTitle>
                <DialogDescription>
                  Submit a request to purchase carbon credits from NCCR
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="credits">Credits Requested *</Label>
                  <Input
                    id="credits"
                    type="number"
                    placeholder="1000"
                    value={newRequest.credits_requested}
                    onChange={(e) => setNewRequest(prev => ({ ...prev, credits_requested: e.target.value }))}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Current rate: ₹50 per credit
                  </p>
                </div>

                <div>
                  <Label htmlFor="purpose">Purpose *</Label>
                  <Input
                    id="purpose"
                    placeholder="Carbon offset for manufacturing operations"
                    value={newRequest.purpose}
                    onChange={(e) => setNewRequest(prev => ({ ...prev, purpose: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="justification">Justification</Label>
                  <Textarea
                    id="justification"
                    placeholder="Detailed justification for credit requirement..."
                    value={newRequest.justification}
                    onChange={(e) => setNewRequest(prev => ({ ...prev, justification: e.target.value }))}
                    rows={3}
                  />
                </div>

                {newRequest.credits_requested && (
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Amount:</span>
                      <span className="font-semibold">
                        ₹{(parseFloat(newRequest.credits_requested) * 50).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={createRequest} disabled={actionLoading} className="flex-1">
                    {actionLoading ? 'Submitting...' : 'Submit Request'}
                  </Button>
                  <Button variant="outline" onClick={() => setShowNewRequest(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Requests List */}
      <div className="grid gap-4">
        {requests.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No carbon credit requests found</p>
              {user?.role !== 'admin' && (
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => setShowNewRequest(true)}
                >
                  Create Your First Request
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold">
                        {request.credits_requested.toLocaleString()} Credits
                      </h3>
                      {getStatusBadge(request.status)}
                    </div>
                    
                    {request.profiles && (
                      <p className="text-sm text-muted-foreground">
                        {request.profiles.company_name || request.profiles.organization || request.profiles.name}
                        <span className="mx-2">•</span>
                        {request.profiles.email}
                      </p>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        ₹{request.total_amount.toLocaleString()}
                      </div>
                      <div>
                        Requested: {new Date(request.requested_at).toLocaleDateString()}
                      </div>
                    </div>
                    
                    {request.purpose && (
                      <p className="text-sm"><strong>Purpose:</strong> {request.purpose}</p>
                    )}
                    
                    {request.justification && (
                      <p className="text-sm text-muted-foreground">
                        <strong>Justification:</strong> {request.justification}
                      </p>
                    )}
                    
                    {request.admin_notes && (
                      <div className="p-2 bg-muted rounded text-sm">
                        <strong>Admin Notes:</strong> {request.admin_notes}
                      </div>
                    )}
                    
                    {request.blockchain_tx_hash && (
                      <div className="text-xs text-muted-foreground font-mono">
                        Blockchain TX: {request.blockchain_tx_hash}
                      </div>
                    )}
                  </div>
                  
                  {user?.role === 'admin' && request.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => updateRequestStatus(request.id, 'approved')}
                        disabled={actionLoading}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateRequestStatus(request.id, 'rejected')}
                        disabled={actionLoading}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default CarbonCreditRequests;
