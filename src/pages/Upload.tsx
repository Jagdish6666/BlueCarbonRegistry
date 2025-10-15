import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload as UploadIcon, 
  MapPin, 
  Camera, 
  FileText, 
  TreePine,
  Waves,
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react';

interface UploadForm {
  projectName: string;
  location: string;
  coordinates: {
    latitude: string;
    longitude: string;
  };
  area: string;
  ecosystemType: string;
  description: string;
  expectedCarbonSequestration: string;
}

export const Upload: React.FC = () => {
  const [formData, setFormData] = useState<UploadForm>({
    projectName: '',
    location: '',
    coordinates: {
      latitude: '',
      longitude: ''
    },
    area: '',
    ecosystemType: '',
    description: '',
    expectedCarbonSequestration: ''
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof UploadForm] as any,
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Project submitted successfully!",
        description: "Your blue carbon restoration project has been submitted for review.",
      });
      
      // Reset form
      setFormData({
        projectName: '',
        location: '',
        coordinates: { latitude: '', longitude: '' },
        area: '',
        ecosystemType: '',
        description: '',
        expectedCarbonSequestration: ''
      });
      setUploadedFiles([]);
    } catch (error) {
      toast({
        title: "Submission failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <Camera className="w-4 h-4" />;
      case 'pdf':
      case 'doc':
      case 'docx':
        return <FileText className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Submit Restoration Project</h1>
        <p className="text-muted-foreground">
          Upload field data and documentation for your blue carbon restoration project
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Project Information */}
        <Card className="hover-lift transition-smooth">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-foreground">
              <TreePine className="w-5 h-5 text-success" />
              <span>Project Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="projectName" className="text-foreground">Project Name *</Label>
                <Input
                  id="projectName"
                  placeholder="e.g., Mangrove Restoration at Sundarbans"
                  value={formData.projectName}
                  onChange={(e) => handleInputChange('projectName', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ecosystemType" className="text-foreground">Ecosystem Type *</Label>
                <Select 
                  value={formData.ecosystemType} 
                  onValueChange={(value) => handleInputChange('ecosystemType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select ecosystem type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mangroves">Mangroves</SelectItem>
                    <SelectItem value="seagrass">Seagrass Beds</SelectItem>
                    <SelectItem value="saltmarsh">Salt Marshes</SelectItem>
                    <SelectItem value="wetlands">Coastal Wetlands</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-foreground">Location *</Label>
              <Input
                id="location"
                placeholder="e.g., West Bengal, India"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude" className="text-foreground">Latitude *</Label>
                <Input
                  id="latitude"
                  placeholder="21.9497"
                  value={formData.coordinates.latitude}
                  onChange={(e) => handleInputChange('coordinates.latitude', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude" className="text-foreground">Longitude *</Label>
                <Input
                  id="longitude"
                  placeholder="88.8852"
                  value={formData.coordinates.longitude}
                  onChange={(e) => handleInputChange('coordinates.longitude', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area" className="text-foreground">Area (hectares) *</Label>
                <Input
                  id="area"
                  placeholder="50.5"
                  type="number"
                  step="0.1"
                  value={formData.area}
                  onChange={(e) => handleInputChange('area', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expectedCarbon" className="text-foreground">Expected Carbon Sequestration (tons CO₂) *</Label>
              <Input
                id="expectedCarbon"
                placeholder="1250.8"
                type="number"
                step="0.1"
                value={formData.expectedCarbonSequestration}
                onChange={(e) => handleInputChange('expectedCarbonSequestration', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground">Project Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe the restoration project, methodologies, community involvement, expected outcomes..."
                rows={4}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* File Upload Section */}
        <Card className="hover-lift transition-smooth">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-foreground">
              <UploadIcon className="w-5 h-5 text-primary" />
              <span>Supporting Documentation</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-smooth">
              <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                    <UploadIcon className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <p className="text-lg font-medium text-foreground">Upload files</p>
                    <p className="text-muted-foreground">
                      Drag and drop or click to select photos, maps, permits, and other documents
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Supported: JPG, PNG, PDF, DOC, DOCX (Max 10MB each)
                    </p>
                  </div>
                </div>
              </label>
            </div>

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <Label className="text-foreground">Uploaded Files ({uploadedFiles.length})</Label>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-accent rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getFileIcon(file.name)}
                        <div>
                          <p className="text-sm font-medium text-foreground">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="text-destructive hover:text-destructive"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Guidelines */}
        <Card className="border-warning/20 bg-warning/5">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-warning mt-0.5" />
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">Submission Guidelines</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Ensure all coordinates are in decimal degrees format</li>
                  <li>• Include high-quality photos of the restoration site</li>
                  <li>• Provide any required permits or approvals</li>
                  <li>• Carbon sequestration estimates should be based on scientific methods</li>
                  <li>• All submissions are subject to verification by NCCR experts</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-center">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-ocean-gradient hover:shadow-glow transition-smooth text-white font-medium"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Submitting Project...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                Submit for Verification
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Upload;
