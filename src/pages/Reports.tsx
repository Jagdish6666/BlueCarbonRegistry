import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  carbonCreditTrend, 
  restorationByState, 
  ecosystemTypes 
} from '@/data/mockData';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { 
  Download, 
  Calendar, 
  TrendingUp, 
  BarChart3, 
  PieChart as PieChartIcon,
  FileText,
  Share2,
  Filter
} from 'lucide-react';

const COLORS = {
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  secondary: 'hsl(var(--secondary))',
  accent: 'hsl(var(--accent))',
  muted: 'hsl(var(--muted))'
};

const PIE_COLORS = [COLORS.primary, COLORS.success, COLORS.warning, COLORS.secondary];

export const Reports: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [selectedChart, setSelectedChart] = useState('trend');

  const handleExportReport = () => {
    // Simulate report export
    console.log('Exporting report...');
  };

  const renderCustomTooltip = (active: any, payload: any, label: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card p-3 border border-border rounded-lg shadow-card">
          <p className="text-foreground font-medium">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.dataKey}: ${entry.value}`}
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
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">MRV Reports</h1>
          <p className="text-muted-foreground mt-1">
            Monitoring, Reporting & Verification analytics and insights
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="q4">Q4 2024</SelectItem>
              <SelectItem value="monthly">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          
          <Button className="bg-ocean-gradient hover:shadow-glow transition-smooth text-white">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Carbon Sequestered</p>
                <p className="text-2xl font-bold text-success">3,181.9 tons</p>
                <p className="text-xs text-success mt-1">+15.2% from last quarter</p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Projects</p>
                <p className="text-2xl font-bold text-primary">24</p>
                <p className="text-xs text-primary mt-1">4 new this month</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Carbon Credits Issued</p>
                <p className="text-2xl font-bold text-warning">2,560</p>
                <p className="text-xs text-warning mt-1">85% verification rate</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <PieChartIcon className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Restored Area</p>
                <p className="text-2xl font-bold text-secondary">1,249 ha</p>
                <p className="text-xs text-secondary mt-1">Across 6 coastal states</p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Selection */}
      <div className="flex items-center space-x-2">
        <Button
          variant={selectedChart === 'trend' ? 'default' : 'ghost'}
          onClick={() => setSelectedChart('trend')}
          size="sm"
        >
          Carbon Trend
        </Button>
        <Button
          variant={selectedChart === 'states' ? 'default' : 'ghost'}
          onClick={() => setSelectedChart('states')}
          size="sm"
        >
          By State
        </Button>
        <Button
          variant={selectedChart === 'ecosystem' ? 'default' : 'ghost'}
          onClick={() => setSelectedChart('ecosystem')}
          size="sm"
        >
          Ecosystem Types
        </Button>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Primary Chart */}
        <Card className="lg:col-span-2 hover-lift transition-smooth">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-foreground">
              <span>
                {selectedChart === 'trend' && 'Carbon Credits Trend Analysis'}
                {selectedChart === 'states' && 'Restoration by State'}
                {selectedChart === 'ecosystem' && 'Ecosystem Distribution'}
              </span>
              <Badge variant="secondary">Live Data</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                {selectedChart === 'trend' ? (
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
                      content={({ active, payload, label }) => 
                        renderCustomTooltip(active, payload, label)
                      }
                    />
                    <Line 
                      type="monotone" 
                      dataKey="credits" 
                      stroke={COLORS.primary}
                      strokeWidth={3}
                      dot={{ fill: COLORS.primary, strokeWidth: 2, r: 5 }}
                      activeDot={{ r: 7, stroke: COLORS.primary, strokeWidth: 2 }}
                    />
                  </LineChart>
                ) : selectedChart === 'states' ? (
                  <BarChart data={restorationByState}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => 
                        renderCustomTooltip(active, payload, label)
                      }
                    />
                    <Bar 
                      dataKey="area" 
                      fill={COLORS.success}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                ) : (
                  <PieChart>
                    <Pie
                      data={ecosystemTypes}
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {ecosystemTypes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Actions */}
      <Card className="hover-lift transition-smooth">
        <CardHeader>
          <CardTitle className="text-foreground">Generate Custom Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex-col space-y-2 hover:bg-primary hover:text-primary-foreground transition-smooth"
              onClick={handleExportReport}
            >
              <FileText className="w-6 h-6" />
              <span>MRV Compliance Report</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col space-y-2 hover:bg-success hover:text-success-foreground transition-smooth"
              onClick={handleExportReport}
            >
              <TrendingUp className="w-6 h-6" />
              <span>Carbon Impact Analysis</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col space-y-2 hover:bg-warning hover:text-warning-foreground transition-smooth"
              onClick={handleExportReport}
            >
              <Share2 className="w-6 h-6" />
              <span>Stakeholder Summary</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
