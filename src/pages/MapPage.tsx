import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { mockProjects } from '@/data/mockData';
import { Project } from '@/types';
import { 
  MapPin, 
  Layers, 
  Filter, 
  ZoomIn, 
  ZoomOut,
  Maximize,
  TreePine,
  Waves,
  Calendar,
  User
} from 'lucide-react';

export const MapPage: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [mapLayer, setMapLayer] = useState<'satellite' | 'terrain' | 'street'>('satellite');

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'approved':
        return 'bg-success';
      case 'pending':
        return 'bg-warning';
      case 'rejected':
        return 'bg-destructive';
      case 'active':
        return 'bg-primary';
      default:
        return 'bg-muted';
    }
  };

  return (
    <div className="h-full flex animate-fade-in">
      {/* Map Area */}
      <div className="flex-1 relative">
        {/* Map Placeholder */}
        <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 relative overflow-hidden">
          {/* Map Controls */}
          <div className="absolute top-4 left-4 z-10 space-y-2">
            <Card className="shadow-card">
              <CardContent className="p-2">
                <div className="flex space-x-1">
                  <Button
                    size="sm"
                    variant={mapLayer === 'satellite' ? 'default' : 'ghost'}
                    onClick={() => setMapLayer('satellite')}
                  >
                    Satellite
                  </Button>
                  <Button
                    size="sm"
                    variant={mapLayer === 'terrain' ? 'default' : 'ghost'}
                    onClick={() => setMapLayer('terrain')}
                  >
                    Terrain
                  </Button>
                  <Button
                    size="sm"
                    variant={mapLayer === 'street' ? 'default' : 'ghost'}
                    onClick={() => setMapLayer('street')}
                  >
                    Street
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardContent className="p-2">
                <div className="space-y-2">
                  <Button size="sm" variant="ghost" className="w-full justify-center">
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="w-full justify-center">
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="w-full justify-center">
                    <Maximize className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Layer Controls */}
          <div className="absolute top-4 right-4 z-10">
            <Card className="shadow-card">
              <CardContent className="p-3">
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Layers</span>
                </div>
                <div className="mt-2 space-y-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-xs">Restoration Sites</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-xs">Carbon Zones</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" className="rounded" />
                    <span className="text-xs">Protected Areas</span>
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Map Content - Simulated coastal regions */}
          <div className="absolute inset-0">
            {/* Coastline simulation */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-blue-400 to-transparent opacity-60"></div>
            <div className="absolute bottom-16 left-0 w-full h-8 bg-gradient-to-t from-yellow-200 to-transparent opacity-40"></div>
            
            {/* Project Markers */}
            {mockProjects.map((project, index) => (
              <div
                key={project.id}
                className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 animate-pulse-glow`}
                style={{
                  left: `${20 + index * 20}%`,
                  top: `${30 + index * 15}%`,
                }}
                onClick={() => setSelectedProject(project)}
              >
                <div className={`w-6 h-6 rounded-full ${getStatusColor(project.status)} border-2 border-white shadow-lg flex items-center justify-center`}>
                  <TreePine className="w-3 h-3 text-white" />
                </div>
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-card px-2 py-1 rounded shadow-lg border border-border whitespace-nowrap">
                  <div className="text-xs font-medium text-foreground">{project.name}</div>
                  <div className="text-xs text-muted-foreground">{project.area} ha</div>
                </div>
              </div>
            ))}

            {/* Legend */}
            <div className="absolute bottom-4 left-4">
              <Card className="shadow-card">
                <CardContent className="p-3">
                  <div className="text-sm font-medium text-foreground mb-2">Project Status</div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-success"></div>
                      <span className="text-xs text-muted-foreground">Approved</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-warning"></div>
                      <span className="text-xs text-muted-foreground">Pending</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-primary"></div>
                      <span className="text-xs text-muted-foreground">Active</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Side Panel */}
      <div className="w-96 border-l border-border bg-card overflow-y-auto">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Restoration Sites</h2>
            <Button size="sm" variant="ghost">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {mockProjects.length} projects across coastal India
          </p>
        </div>

        {/* Selected Project Details */}
        {selectedProject && (
          <div className="p-4 border-b border-border bg-accent/50">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base text-foreground">{selectedProject.name}</CardTitle>
                  <Badge className={getStatusColor(selectedProject.status).replace('bg-', 'status-')}>
                    {selectedProject.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{selectedProject.location}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-foreground">Area</span>
                    <div className="text-primary font-semibold">{selectedProject.area} ha</div>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Carbon</span>
                    <div className="text-success font-semibold">{selectedProject.carbonSequestration} tons</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{selectedProject.submittedBy}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {selectedProject.submittedAt.toLocaleDateString()}
                  </span>
                </div>
                <Button 
                  size="sm" 
                  className="w-full bg-ocean-gradient hover:shadow-glow transition-smooth text-white"
                  onClick={() => setSelectedProject(null)}
                >
                  View Full Details
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Project List */}
        <div className="p-4 space-y-3">
          {mockProjects.map((project) => (
            <Card 
              key={project.id} 
              className={`cursor-pointer hover-lift transition-smooth ${
                selectedProject?.id === project.id ? 'ring-2 ring-primary shadow-ocean' : ''
              }`}
              onClick={() => setSelectedProject(project)}
            >
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(project.status)} mt-1.5 flex-shrink-0`}></div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground text-sm truncate">{project.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{project.location}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-primary font-medium">{project.area} ha</span>
                      <span className="text-xs text-success font-medium">{project.carbonCredits} credits</span>
                    </div>
                  </div>
                  <Waves className="w-4 h-4 text-primary flex-shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MapPage;
