import { Project, MetricCard, ChartData } from '@/types';

export const mockUser = {
  id: '1',
  name: 'Dr. Rajesh Kumar',
  email: 'rajesh@nccr.gov.in',
  role: 'admin' as const,
  organization: 'National Centre for Coastal Research'
};

export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'Sundarbans Mangrove Restoration',
    location: 'West Bengal, India',
    coordinates: { lat: 21.9497, lng: 88.8852 },
    area: 50.5,
    carbonSequestration: 1250.8,
    status: 'approved',
    submittedBy: 'Sundarban Wildlife Trust',
    submittedAt: new Date('2024-01-15'),
    approvedAt: new Date('2024-02-01'),
    carbonCredits: 1250,
    images: ['/api/placeholder/400/300'],
    description: 'Large-scale mangrove restoration project in the Sundarbans delta region'
  },
  {
    id: '2',
    name: 'Chilika Lake Seagrass Restoration',
    location: 'Odisha, India',
    coordinates: { lat: 19.7645, lng: 85.4548 },
    area: 25.3,
    carbonSequestration: 620.4,
    status: 'pending',
    submittedBy: 'Chilika Development Authority',
    submittedAt: new Date('2024-08-10'),
    carbonCredits: 0,
    images: ['/api/placeholder/400/300'],
    description: 'Seagrass bed restoration in Chilika Lake ecosystem'
  },
  {
    id: '3',
    name: 'Pulicat Lake Mangrove Plantation',
    location: 'Tamil Nadu, India',
    coordinates: { lat: 13.4167, lng: 80.3167 },
    area: 35.8,
    carbonSequestration: 890.2,
    status: 'active',
    submittedBy: 'Tamil Nadu Forest Department',
    submittedAt: new Date('2024-06-20'),
    approvedAt: new Date('2024-07-05'),
    carbonCredits: 890,
    images: ['/api/placeholder/400/300'],
    description: 'Community-based mangrove plantation in Pulicat Lake'
  },
  {
    id: '4',
    name: 'Mumbai Coastal Salt Marsh Restoration',
    location: 'Maharashtra, India',
    coordinates: { lat: 19.0760, lng: 72.8777 },
    area: 18.7,
    carbonSequestration: 420.5,
    status: 'approved',
    submittedBy: 'Bombay Natural History Society',
    submittedAt: new Date('2024-05-05'),
    approvedAt: new Date('2024-05-20'),
    carbonCredits: 420,
    images: ['/api/placeholder/400/300'],
    description: 'Urban coastal restoration project in Mumbai metropolitan area'
  }
];

export const adminMetrics: MetricCard[] = [
  {
    title: 'Total Carbon Credits',
    value: '2,560',
    change: '+12.5%',
    trend: 'up',
    icon: 'Leaf'
  },
  {
    title: 'Active Projects',
    value: '24',
    change: '+3',
    trend: 'up',
    icon: 'TreePine'
  },
  {
    title: 'Restored Area',
    value: '1,249 ha',
    change: '+8.2%',
    trend: 'up',
    icon: 'MapPin'
  },
  {
    title: 'Pending Approvals',
    value: '6',
    change: '-2',
    trend: 'down',
    icon: 'Clock'
  }
];

export const ngoMetrics: MetricCard[] = [
  {
    title: 'My Carbon Credits',
    value: '1,250',
    change: '+5.2%',
    trend: 'up',
    icon: 'Award'
  },
  {
    title: 'Projects Submitted',
    value: '3',
    change: '+1',
    trend: 'up',
    icon: 'FileText'
  },
  {
    title: 'Area Restored',
    value: '50.5 ha',
    change: '+12.3%',
    trend: 'up',
    icon: 'Waves'
  },
  {
    title: 'Communities Engaged',
    value: '8',
    change: '+2',
    trend: 'up',
    icon: 'Users'
  }
];

export const carbonCreditTrend: ChartData[] = [
  { name: 'Jan', value: 400, credits: 400 },
  { name: 'Feb', value: 650, credits: 650 },
  { name: 'Mar', value: 800, credits: 800 },
  { name: 'Apr', value: 1100, credits: 1100 },
  { name: 'May', value: 1450, credits: 1450 },
  { name: 'Jun', value: 1800, credits: 1800 },
  { name: 'Jul', value: 2200, credits: 2200 },
  { name: 'Aug', value: 2560, credits: 2560 }
];

export const restorationByState: ChartData[] = [
  { name: 'West Bengal', value: 450, area: 45 },
  { name: 'Tamil Nadu', value: 380, area: 38 },
  { name: 'Odisha', value: 320, area: 32 },
  { name: 'Gujarat', value: 280, area: 28 },
  { name: 'Maharashtra', value: 240, area: 24 },
  { name: 'Kerala', value: 180, area: 18 }
];

export const ecosystemTypes: ChartData[] = [
  { name: 'Mangroves', value: 45 },
  { name: 'Seagrass Beds', value: 30 },
  { name: 'Salt Marshes', value: 15 },
  { name: 'Coastal Wetlands', value: 10 }
];
