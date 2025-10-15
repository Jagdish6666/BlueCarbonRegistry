import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { carbonCreditTrend, restorationByState } from '@/data/mockData';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { 
  Activity, 
  Satellite, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Eye,
  Download,
  RefreshCw,
  Bell
} from 'lucide-react';

const monitoringData = [
  { date: '2024-01', coverage: 85, quality: 92, alerts: 2 },
  { date: '2024-02', coverage: 88, quality: 89, alerts: 1 },
  { date: '2024-03', coverage: 91, quality: 94, alerts: 0 },
  { date: '2024-04', coverage: 87, quality: 91, alerts: 3 },
  { date: '2024-05', coverage: 93, quality: 96, alerts: 1 },
  { date: '2024-06', coverage: 95, quality: 93, alerts: 0 },
  { date: '2024-07', coverage: 89, quality: 88, alerts: 4 },
  { date: '2024-08', coverage: 96, quality: 97, alerts: 0 }
];

const alerts = [
  {
    id: '1',
    type: 'warning',
    title: 'Vegetation Loss Detected',
    location: 'Sundarbans Project Site A',
    severity: 'medium',
    timestamp: '2 hours ago',
    description: 'Satellite imagery shows 3% vegetation loss in monitoring zone'
  },
  {
    id: '2',
    type: 'info',
    title: 'Monitoring Schedule Update',
    location: 'Chilika Lake Project',
    severity: 'low',
    timestamp: '1 day ago',
    description: 'Next scheduled satellite pass in 48 hours'
  },
  {
    id: '3',
    type: 'success',
    title: 'Growth Milestone Achieved',
    location: 'Pulicat Lake Restoration',
    severity: 'low',
    timestamp: '3 days ago',
    description: 'Mangrove coverage increased by 15% this quarter'
  }
];

export const Monitoring: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('6months');
  const [selectedMetric, setSelectedMetric] = useState('coverage');

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-success" />;
      default:
        return <Activity className="w-4 h-4 text-primary" />;
    }
  };

  const getAlertBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge className="bg-warning text-warning-foreground">Medium</Badge>;
      default:
        return <Badge variant="secondary">Low</Badge>;
    }
  };

  const renderCustomTooltip = (active: any, payload: any, label: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card p-3 border border-border rounded-lg shadow-card">
          <p className="text-foreground font-medium">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey}: ${entry.value}${entry.dataKey === 'coverage' || entry.dataKey === 'quality' ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Environmental Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Real-time satellite monitoring and ecosystem health tracking
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
          <Button className="bg-ocean-gradient hover:shadow-glow transition-smooth text-white">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Satellite Coverage</p>
                <p className="text-2xl font-bold text-primary">96%</p>
                <p className="text-xs text-success mt-1">+7% this month</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Satellite className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Data Quality</p>
                <p className="text-2xl font-bold text-success">97%</p>
                <p className="text-xs text-success mt-1">Excellent</p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold text-warning">1</p>
                <p className="text-xs text-muted-foreground mt-1">Medium priority</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Bell className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monitoring Sites</p>
                <p className="text-2xl font-bold text-secondary">24</p>
                <p className="text-xs text-primary mt-1">All operational</p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monitoring Metrics Chart */}
        <Card className="hover-lift transition-smooth">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-foreground">Monitoring Performance</CardTitle>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="coverage">Coverage</SelectItem>
                  <SelectItem value="quality">Data Quality</SelectItem>
                  <SelectItem value="alerts">Alerts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {selectedMetric === 'alerts' ? (
                  <BarChart data={monitoringData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip content={({ active, payload, label }) => 
                      renderCustomTooltip(active, payload, label)
                    } />
                    <Bar dataKey="alerts" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <AreaChart data={monitoringData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip content={({ active, payload, label }) => 
                      renderCustomTooltip(active, payload, label)
                    } />
                    <ReferenceLine y={90} stroke="hsl(var(--success))" strokeDasharray="3 3" />
                    <Area 
                      type="monotone" 
                      dataKey={selectedMetric}
                      stroke={selectedMetric === 'coverage' ? 'hsl(var(--primary))' : 'hsl(var(--success))'}
                      fill={selectedMetric === 'coverage' ? 'hsl(var(--primary))' : 'hsl(var(--success))'}
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        <Card className="hover-lift transition-smooth">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-foreground">
              <span>Recent Alerts</span>
              <Badge variant="secondary">{alerts.length} Total</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {alerts.map((alert) => (
                <div key={alert.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-accent transition-smooth">
                  <div className="flex-shrink-0 mt-1">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-foreground">{alert.title}</h4>
                      {getAlertBadge(alert.severity)}
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{alert.location}</p>
                    <p className="text-xs text-muted-foreground mb-2">{alert.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{alert.timestamp}</span>
                      <Button size="sm" variant="ghost">
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Satellite Monitoring Status */}
      <Card className="hover-lift transition-smooth">
        <CardHeader>
          <CardTitle className="text-foreground">Satellite Monitoring Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                <Satellite className="w-8 h-8 text-success" />
              </div>
              <h3 className="font-semibold text-foreground">Sentinel-2</h3>
              <p className="text-sm text-muted-foreground">Last Pass: 2 hours ago</p>
              <Badge className="status-success">Operational</Badge>
            </div>
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Satellite className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Landsat-8</h3>
              <p className="text-sm text-muted-foreground">Last Pass: 1 day ago</p>
              <Badge className="bg-primary text-primary-foreground">Operational</Badge>
            </div>
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center mx-auto">
                <Satellite className="w-8 h-8 text-warning" />
              </div>
              <h3 className="font-semibold text-foreground">MODIS</h3>
              <p className="text-sm text-muted-foreground">Last Pass: 6 hours ago</p>
              <Badge className="bg-warning text-warning-foreground">Scheduled</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Monitoring;
