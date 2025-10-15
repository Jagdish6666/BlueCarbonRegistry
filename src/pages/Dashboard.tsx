import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { MetricCard } from '@/components/ui/metric-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { blueCarbonApi } from '@/services/blueCarbonApi';
import { useToast } from '@/hooks/use-toast';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  MapPin, 
  Calendar, 
  User, 
  TrendingUp, 
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2
} from 'lucide-react';

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'approved':
      return <Badge className="status-success"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
    case 'pending':
      return <Badge className="status-pending"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    case 'rejected':
      return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
    case 'under_review':
      return <Badge className="bg-primary text-primary-foreground"><TrendingUp className="w-3 h-3 mr-1" />Under Review</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [recentProjects, setRecentProjects] = useState<any[]>([]);
  const [carbonCreditTrend, setCarbonCreditTrend] = useState<any[]>([]);
  
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load dashboard statistics
      const stats = await blueCarbonApi.getDashboardStats(user?.id, user?.role);
      setDashboardStats(stats);

      // Load recent projects
      const projects = await blueCarbonApi.getProjects(undefined, isAdmin ? undefined : user?.id);
      setRecentProjects(projects?.slice(0, 4) || []);

      // Generate mock carbon credit trend for now (we can update this later with real data)
      const mockTrend = [
        { name: 'Jan', credits: stats.totalCarbonCredits * 0.1 },
        { name: 'Feb', credits: stats.totalCarbonCredits * 0.2 },
        { name: 'Mar', credits: stats.totalCarbonCredits * 0.35 },
        { name: 'Apr', credits: stats.totalCarbonCredits * 0.5 },
        { name: 'May', credits: stats.totalCarbonCredits * 0.7 },
        { name: 'Jun', credits: stats.totalCarbonCredits * 0.85 },
        { name: 'Jul', credits: stats.totalCarbonCredits * 0.95 },
        { name: 'Aug', credits: stats.totalCarbonCredits }
      ];
      setCarbonCreditTrend(mockTrend);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getDashboardMetrics = () => {
    if (!dashboardStats) return [];

    if (isAdmin) {
      return [
        {
          title: 'Total Carbon Credits',
          value: dashboardStats.totalCarbonCredits.toString(),
          change: '+12.5%',
          trend: 'up' as const,
          icon: 'Leaf' as const
        },
        {
          title: 'Active Projects',
          value: dashboardStats.approvedProjects.toString(),
          change: `+${dashboardStats.pendingProjects}`,
          trend: 'up' as const,
          icon: 'TreePine' as const
        },
        {
          title: 'Restored Area',
          value: `${Math.round(dashboardStats.totalAreaRestored)} ha`,
          change: '+8.2%',
          trend: 'up' as const,
          icon: 'MapPin' as const
        },
        {
          title: 'Pending Approvals',
          value: dashboardStats.pendingProjects.toString(),
          change: '-2',
          trend: 'down' as const,
          icon: 'Clock' as const
        }
      ];
    } else {
      return [
        {
          title: 'My Carbon Credits',
          value: dashboardStats.totalCarbonCredits.toString(),
          change: '+5.2%',
          trend: 'up' as const,
          icon: 'Award' as const
        },
        {
          title: 'Projects Submitted',
          value: dashboardStats.totalProjects.toString(),
          change: `+${dashboardStats.pendingProjects}`,
          trend: 'up' as const,
          icon: 'FileText' as const
        },
        {
          title: 'Area Restored',
          value: `${Math.round(dashboardStats.totalAreaRestored)} ha`,
          change: '+12.3%',
          trend: 'up' as const,
          icon: 'Waves' as const
        },
        {
          title: 'Approved Projects',
          value: dashboardStats.approvedProjects.toString(),
          change: `+${dashboardStats.approvedProjects}`,
          trend: 'up' as const,
          icon: 'Users' as const
        }
      ];
    }
  };

  const getDashboardTitle = () => {
    switch (user?.role) {
      case 'admin':
        return 'System Overview';
      case 'ngo':
        return 'Organization Dashboard';
      case 'community':
        return 'Community Dashboard';
      case 'panchayat':
        return 'Panchayat Dashboard';
      default:
        return 'Dashboard';
    }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{getDashboardTitle()}</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user?.name}. Here's your blue carbon impact overview.
          </p>
        </div>
        <Button className="bg-ocean-gradient hover:shadow-glow transition-smooth text-white">
          <Eye className="w-4 h-4 mr-2" />
          View Full Report
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          // Loading skeleton
          Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/4"></div>
              </CardContent>
            </Card>
          ))
        ) : (
          getDashboardMetrics().map((metric, index) => (
            <MetricCard 
              key={metric.title} 
              data={metric} 
              className="animate-scale-in"
            />
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Carbon Credits Trend Chart */}
        <Card className="hover-lift transition-smooth">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-foreground">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span>Carbon Credits Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-80 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={carbonCreditTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--card-foreground))'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="credits" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: 'hsl(var(--primary-glow))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Projects */}
        <Card className="hover-lift transition-smooth">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-foreground">
              <span>Recent Projects</span>
              <Badge variant="secondary">{recentProjects.length} Active</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {loading ? (
                // Loading skeleton
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 animate-pulse">
                    <div className="w-12 h-12 bg-muted rounded-lg flex-shrink-0"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                      <div className="h-3 bg-muted rounded w-1/4"></div>
                    </div>
                  </div>
                ))
              ) : recentProjects.length > 0 ? (
                recentProjects.map((project) => (
                  <div key={project.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-accent transition-smooth">
                    <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-success" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-foreground truncate">
                          {project.title}
                        </h3>
                        {getStatusBadge(project.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{project.location_name}</p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center">
                          <User className="w-3 h-3 mr-1" />
                          {project.user?.name || 'Unknown'}
                        </span>
                        <span className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(project.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="mt-2 text-xs">
                        <span className="font-medium text-primary">{project.area_hectares || 0} ha</span>
                        <span className="text-muted-foreground mx-2">•</span>
                        <span className="font-medium text-success">{project.estimated_carbon_sequestration || 0} tons CO₂</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No projects found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {!isAdmin && (
        <Card className="hover-lift transition-smooth">
          <CardHeader>
            <CardTitle className="text-foreground">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Button 
                variant="outline" 
                className="h-20 flex-col space-y-2 hover:bg-primary hover:text-primary-foreground transition-smooth"
              >
                <MapPin className="w-6 h-6" />
                <span>Submit New Project</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col space-y-2 hover:bg-success hover:text-success-foreground transition-smooth"
              >
                <TrendingUp className="w-6 h-6" />
                <span>Upload Field Data</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-20 flex-col space-y-2 hover:bg-warning hover:text-warning-foreground transition-smooth"
              >
                <Eye className="w-6 h-6" />
                <span>View My Credits</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
