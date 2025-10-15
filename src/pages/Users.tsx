import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  UserPlus, 
  Users as UsersIcon, 
  Shield, 
  TreePine,
  Building,
  Edit,
  Trash2,
  Eye,
  Mail,
  Calendar,
  MapPin
} from 'lucide-react';

interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'ngo' | 'community' | 'panchayat';
  organization: string;
  location: string;
  joinedDate: Date;
  lastActive: Date;
  status: 'active' | 'inactive' | 'suspended';
  projectsCount: number;
  creditsEarned: number;
}

const mockUsers: UserData[] = [
  {
    id: '1',
    name: 'Dr. Rajesh Kumar',
    email: 'rajesh@nccr.gov.in',
    role: 'admin',
    organization: 'National Centre for Coastal Research',
    location: 'Chennai, Tamil Nadu',
    joinedDate: new Date('2024-01-15'),
    lastActive: new Date('2024-08-20'),
    status: 'active',
    projectsCount: 0,
    creditsEarned: 0
  },
  {
    id: '2',
    name: 'Priya Sharma',
    email: 'priya@sundarbantrust.org',
    role: 'ngo',
    organization: 'Sundarban Wildlife Trust',
    location: 'Kolkata, West Bengal',
    joinedDate: new Date('2024-02-01'),
    lastActive: new Date('2024-08-19'),
    status: 'active',
    projectsCount: 3,
    creditsEarned: 1250
  },
  {
    id: '3',
    name: 'Arjun Patel',
    email: 'arjun@chilika.org',
    role: 'ngo',
    organization: 'Chilika Development Authority',
    location: 'Bhubaneswar, Odisha',
    joinedDate: new Date('2024-03-10'),
    lastActive: new Date('2024-08-18'),
    status: 'active',
    projectsCount: 2,
    creditsEarned: 620
  },
  {
    id: '4',
    name: 'Lakshmi Iyer',
    email: 'lakshmi@tnforest.gov.in',
    role: 'ngo',
    organization: 'Tamil Nadu Forest Department',
    location: 'Chennai, Tamil Nadu',
    joinedDate: new Date('2024-04-05'),
    lastActive: new Date('2024-08-17'),
    status: 'active',
    projectsCount: 1,
    creditsEarned: 890
  },
  {
    id: '5',
    name: 'Ravi Menon',
    email: 'ravi@mumbaicoastal.org',
    role: 'community',
    organization: 'Mumbai Coastal Community',
    location: 'Mumbai, Maharashtra',
    joinedDate: new Date('2024-05-12'),
    lastActive: new Date('2024-08-15'),
    status: 'active',
    projectsCount: 1,
    creditsEarned: 420
  },
  {
    id: '6',
    name: 'Meera Nair',
    email: 'meera@keralapanchayat.gov.in',
    role: 'panchayat',
    organization: 'Kerala Coastal Panchayat',
    location: 'Kochi, Kerala',
    joinedDate: new Date('2024-06-20'),
    lastActive: new Date('2024-08-10'),
    status: 'active',
    projectsCount: 0,
    creditsEarned: 0
  }
];

const getRoleIcon = (role: string) => {
  switch (role) {
    case 'admin':
      return <Shield className="w-4 h-4 text-primary" />;
    case 'ngo':
      return <TreePine className="w-4 h-4 text-success" />;
    case 'community':
      return <UsersIcon className="w-4 h-4 text-warning" />;
    case 'panchayat':
      return <Building className="w-4 h-4 text-secondary" />;
    default:
      return <UsersIcon className="w-4 h-4 text-muted-foreground" />;
  }
};

const getRoleBadge = (role: string) => {
  switch (role) {
    case 'admin':
      return <Badge className="bg-primary text-primary-foreground">Admin</Badge>;
    case 'ngo':
      return <Badge className="bg-success text-success-foreground">NGO</Badge>;
    case 'community':
      return <Badge className="bg-warning text-warning-foreground">Community</Badge>;
    case 'panchayat':
      return <Badge className="bg-secondary text-secondary-foreground">Panchayat</Badge>;
    default:
      return <Badge variant="secondary">{role}</Badge>;
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'active':
      return <Badge className="status-success">Active</Badge>;
    case 'inactive':
      return <Badge variant="secondary">Inactive</Badge>;
    case 'suspended':
      return <Badge variant="destructive">Suspended</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export const Users: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.organization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const userStats = {
    total: mockUsers.length,
    admin: mockUsers.filter(u => u.role === 'admin').length,
    ngo: mockUsers.filter(u => u.role === 'ngo').length,
    community: mockUsers.filter(u => u.role === 'community').length,
    panchayat: mockUsers.filter(u => u.role === 'panchayat').length,
    active: mockUsers.filter(u => u.status === 'active').length
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage system users and their permissions
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button className="bg-ocean-gradient hover:shadow-glow transition-smooth text-white">
            <UserPlus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* User Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground">{userStats.total}</div>
            <div className="text-sm text-muted-foreground">Total Users</div>
          </CardContent>
        </Card>
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{userStats.admin}</div>
            <div className="text-sm text-muted-foreground">Admins</div>
          </CardContent>
        </Card>
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-success">{userStats.ngo}</div>
            <div className="text-sm text-muted-foreground">NGOs</div>
          </CardContent>
        </Card>
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-warning">{userStats.community}</div>
            <div className="text-sm text-muted-foreground">Community</div>
          </CardContent>
        </Card>
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-secondary">{userStats.panchayat}</div>
            <div className="text-sm text-muted-foreground">Panchayat</div>
          </CardContent>
        </Card>
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-success">{userStats.active}</div>
            <div className="text-sm text-muted-foreground">Active</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search users, emails, or organizations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="ngo">NGO</SelectItem>
                <SelectItem value="community">Community</SelectItem>
                <SelectItem value="panchayat">Panchayat</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card className="hover-lift transition-smooth">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-foreground">
            <span>Users ({filteredUsers.length})</span>
            <Badge variant="secondary">Admin View</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredUsers.map((user) => (
              <div key={user.id} className="border border-border rounded-lg p-4 hover:bg-accent/50 transition-smooth">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={`/api/placeholder/48/48`} alt={user.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        {getRoleIcon(user.role)}
                        <h3 className="text-lg font-semibold text-foreground">{user.name}</h3>
                        {getRoleBadge(user.role)}
                        {getStatusBadge(user.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center space-x-2">
                          <Mail className="w-4 h-4" />
                          <span>{user.email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Building className="w-4 h-4" />
                          <span>{user.organization}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4" />
                          <span>{user.location}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span>Joined {user.joinedDate.toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-sm">
                        <div>
                          <span className="text-muted-foreground">Projects: </span>
                          <span className="font-semibold text-primary">{user.projectsCount}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Credits Earned: </span>
                          <span className="font-semibold text-success">{user.creditsEarned}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Last Active: </span>
                          <span className="font-semibold text-foreground">{user.lastActive.toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Users;
