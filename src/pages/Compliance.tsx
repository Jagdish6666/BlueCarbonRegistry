import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  FileText, 
  Calendar,
  Download,
  Eye,
  RefreshCw,
  Award,
  Lock,
  Globe
} from 'lucide-react';

interface ComplianceItem {
  id: string;
  title: string;
  description: string;
  status: 'compliant' | 'warning' | 'non-compliant';
  lastChecked: Date;
  nextDue: Date;
  progress: number;
  category: 'verification' | 'reporting' | 'blockchain' | 'environmental';
}

const complianceItems: ComplianceItem[] = [
  {
    id: '1',
    title: 'MRV Protocol Compliance',
    description: 'Adherence to international MRV standards for carbon measurement',
    status: 'compliant',
    lastChecked: new Date('2024-08-15'),
    nextDue: new Date('2024-09-15'),
    progress: 100,
    category: 'verification'
  },
  {
    id: '2',
    title: 'Carbon Credit Verification',
    description: 'Third-party verification of carbon credit calculations',
    status: 'compliant',
    lastChecked: new Date('2024-08-10'),
    nextDue: new Date('2024-11-10'),
    progress: 95,
    category: 'verification'
  },
  {
    id: '3',
    title: 'Blockchain Transaction Integrity',
    description: 'Verification of smart contract execution and data immutability',
    status: 'compliant',
    lastChecked: new Date('2024-08-20'),
    nextDue: new Date('2024-09-20'),
    progress: 100,
    category: 'blockchain'
  },
  {
    id: '4',
    title: 'Environmental Impact Assessment',
    description: 'Regular assessment of ecosystem restoration effectiveness',
    status: 'warning',
    lastChecked: new Date('2024-07-25'),
    nextDue: new Date('2024-08-25'),
    progress: 75,
    category: 'environmental'
  },
  {
    id: '5',
    title: 'Regulatory Reporting',
    description: 'Compliance with national and international carbon market regulations',
    status: 'compliant',
    lastChecked: new Date('2024-08-18'),
    nextDue: new Date('2024-09-18'),
    progress: 100,
    category: 'reporting'
  },
  {
    id: '6',
    title: 'Data Privacy & Security',
    description: 'Protection of stakeholder data and system security protocols',
    status: 'compliant',
    lastChecked: new Date('2024-08-19'),
    nextDue: new Date('2024-09-19'),
    progress: 98,
    category: 'blockchain'
  }
];

const certifications = [
  {
    id: '1',
    name: 'Verra VCS Standard',
    status: 'active',
    validUntil: new Date('2025-12-31'),
    issuer: 'Verra',
    type: 'Carbon Credit Verification'
  },
  {
    id: '2',
    name: 'Gold Standard',
    status: 'active',
    validUntil: new Date('2025-06-30'),
    issuer: 'Gold Standard Foundation',
    type: 'Sustainable Development'
  },
  {
    id: '3',
    name: 'ISO 14064-2',
    status: 'pending',
    validUntil: new Date('2024-12-31'),
    issuer: 'ISO',
    type: 'GHG Quantification'
  }
];

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'compliant':
      return <CheckCircle className="w-4 h-4 text-success" />;
    case 'warning':
      return <AlertTriangle className="w-4 h-4 text-warning" />;
    case 'non-compliant':
      return <AlertTriangle className="w-4 h-4 text-destructive" />;
    default:
      return <Shield className="w-4 h-4 text-muted-foreground" />;
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'compliant':
      return <Badge className="status-success">Compliant</Badge>;
    case 'warning':
      return <Badge className="bg-warning text-warning-foreground">Warning</Badge>;
    case 'non-compliant':
      return <Badge variant="destructive">Non-Compliant</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'verification':
      return <Award className="w-4 h-4" />;
    case 'reporting':
      return <FileText className="w-4 h-4" />;
    case 'blockchain':
      return <Lock className="w-4 h-4" />;
    case 'environmental':
      return <Globe className="w-4 h-4" />;
    default:
      return <Shield className="w-4 h-4" />;
  }
};

export const Compliance: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredItems = selectedCategory === 'all' 
    ? complianceItems 
    : complianceItems.filter(item => item.category === selectedCategory);

  const complianceStats = {
    total: complianceItems.length,
    compliant: complianceItems.filter(item => item.status === 'compliant').length,
    warning: complianceItems.filter(item => item.status === 'warning').length,
    nonCompliant: complianceItems.filter(item => item.status === 'non-compliant').length,
    overallScore: Math.round(complianceItems.reduce((acc, item) => acc + item.progress, 0) / complianceItems.length)
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Compliance Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Monitor regulatory compliance and certification status
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Status
          </Button>
          <Button className="bg-ocean-gradient hover:shadow-glow transition-smooth text-white">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <div className="text-3xl font-bold text-foreground mb-1">{complianceStats.overallScore}%</div>
            <div className="text-sm text-muted-foreground">Overall Score</div>
          </CardContent>
        </Card>
        
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground">{complianceStats.total}</div>
            <div className="text-sm text-muted-foreground">Total Items</div>
          </CardContent>
        </Card>
        
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-success">{complianceStats.compliant}</div>
            <div className="text-sm text-muted-foreground">Compliant</div>
          </CardContent>
        </Card>
        
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-warning">{complianceStats.warning}</div>
            <div className="text-sm text-muted-foreground">Warnings</div>
          </CardContent>
        </Card>
        
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-destructive">{complianceStats.nonCompliant}</div>
            <div className="text-sm text-muted-foreground">Non-Compliant</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="compliance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="compliance">Compliance Items</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
        </TabsList>

        <TabsContent value="compliance" className="space-y-6">
          {/* Category Filter */}
          <div className="flex items-center space-x-2">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'ghost'}
              onClick={() => setSelectedCategory('all')}
              size="sm"
            >
              All Categories
            </Button>
            <Button
              variant={selectedCategory === 'verification' ? 'default' : 'ghost'}
              onClick={() => setSelectedCategory('verification')}
              size="sm"
            >
              Verification
            </Button>
            <Button
              variant={selectedCategory === 'reporting' ? 'default' : 'ghost'}
              onClick={() => setSelectedCategory('reporting')}
              size="sm"
            >
              Reporting
            </Button>
            <Button
              variant={selectedCategory === 'blockchain' ? 'default' : 'ghost'}
              onClick={() => setSelectedCategory('blockchain')}
              size="sm"
            >
              Blockchain
            </Button>
            <Button
              variant={selectedCategory === 'environmental' ? 'default' : 'ghost'}
              onClick={() => setSelectedCategory('environmental')}
              size="sm"
            >
              Environmental
            </Button>
          </div>

          {/* Compliance Items */}
          <Card className="hover-lift transition-smooth">
            <CardHeader>
              <CardTitle className="text-foreground">
                Compliance Items ({filteredItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredItems.map((item) => (
                  <div key={item.id} className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-smooth">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-1">
                          {getStatusIcon(item.status)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            {getCategoryIcon(item.category)}
                            <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                            {getStatusBadge(item.status)}
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4" />
                              <span>Last Checked: {item.lastChecked.toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4" />
                              <span>Next Due: {item.nextDue.toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Award className="w-4 h-4" />
                              <span>Category: {item.category}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="w-4 h-4 mr-1" />
                          Report
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Compliance Progress</span>
                        <span className="font-semibold text-foreground">{item.progress}%</span>
                      </div>
                      <Progress value={item.progress} className="h-2" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certifications" className="space-y-6">
          {/* Certifications */}
          <Card className="hover-lift transition-smooth">
            <CardHeader>
              <CardTitle className="text-foreground">Active Certifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certifications.map((cert) => (
                  <Card key={cert.id} className="hover-lift transition-smooth">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                          <Award className="w-6 h-6 text-success" />
                        </div>
                        <Badge className={cert.status === 'active' ? 'status-success' : 'status-pending'}>
                          {cert.status}
                        </Badge>
                      </div>
                      
                      <h3 className="text-lg font-semibold text-foreground mb-2">{cert.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{cert.type}</p>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Issuer:</span>
                          <span className="font-medium text-foreground">{cert.issuer}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Valid Until:</span>
                          <span className="font-medium text-foreground">{cert.validUntil.toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <Button size="sm" variant="outline" className="w-full mt-4">
                        <Eye className="w-4 h-4 mr-2" />
                        View Certificate
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Compliance;
