import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Leaf, Shield, Users, Building2, TreePine, Globe, ArrowRight, CheckCircle } from 'lucide-react';

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-cyan-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex items-center gap-2">
              <Leaf className="h-12 w-12 text-emerald-600" />
              <Shield className="h-12 w-12 text-blue-600" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Blue Carbon MRV
            </h1>
          </div>
          
          <h2 className="text-3xl font-semibold text-slate-800 mb-4">
            National Centre for Coastal Research (NCCR)
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
            Advanced Monitoring, Reporting & Verification System for Blue Carbon Projects. 
            Join India's leading platform for coastal ecosystem restoration and carbon credit management.
          </p>

          {/* Real-time Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-12">
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <div className="text-3xl font-bold text-emerald-600 mb-2">50+</div>
              <div className="text-sm text-slate-600">Active Projects</div>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <div className="text-3xl font-bold text-blue-600 mb-2">15K+</div>
              <div className="text-sm text-slate-600">Carbon Credits Issued</div>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <div className="text-3xl font-bold text-cyan-600 mb-2">25+</div>
              <div className="text-sm text-slate-600">Registered Companies</div>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <div className="text-3xl font-bold text-purple-600 mb-2">100+</div>
              <div className="text-sm text-slate-600">Community Partners</div>
            </div>
          </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/login">
                <Button size="lg" className="px-8 py-3 text-lg">
                  Access Admin Portal
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
        </div>

        {/* Registration Options */}
        <div className="mb-16">
          <h3 className="text-2xl font-semibold text-center text-slate-800 mb-8">
            Register Your Organization
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {/* Company Registration */}
            <Card className="hover:shadow-lg transition-shadow border-2 hover:border-blue-200">
              <CardHeader className="text-center pb-3">
                <Building2 className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                <CardTitle className="text-lg">Companies</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600 mb-4">
                  Register your company to purchase carbon credits and offset emissions
                </p>
                <Badge variant="secondary" className="mb-4">Carbon Credit Buyers</Badge>
                <ul className="text-xs text-slate-600 space-y-1 mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Purchase verified credits
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Compliance reporting
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Real-time pricing
                  </li>
                </ul>
                <Button variant="outline" className="w-full">
                  Register Company
                </Button>
              </CardContent>
            </Card>

            {/* NGO Registration */}
            <Card className="hover:shadow-lg transition-shadow border-2 hover:border-emerald-200">
              <CardHeader className="text-center pb-3">
                <Users className="h-12 w-12 text-emerald-600 mx-auto mb-3" />
                <CardTitle className="text-lg">NGOs</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600 mb-4">
                  Non-governmental organizations implementing restoration projects
                </p>
                <Badge variant="secondary" className="mb-4">Project Implementers</Badge>
                <ul className="text-xs text-slate-600 space-y-1 mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Submit restoration projects
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Monitor progress
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Earn carbon credits
                  </li>
                </ul>
                <Button variant="outline" className="w-full">
                  Register NGO
                </Button>
              </CardContent>
            </Card>

            {/* Community Registration */}
            <Card className="hover:shadow-lg transition-shadow border-2 hover:border-cyan-200">
              <CardHeader className="text-center pb-3">
                <TreePine className="h-12 w-12 text-cyan-600 mx-auto mb-3" />
                <CardTitle className="text-lg">Communities</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600 mb-4">
                  Local communities participating in blue carbon initiatives
                </p>
                <Badge variant="secondary" className="mb-4">Local Partners</Badge>
                <ul className="text-xs text-slate-600 space-y-1 mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Community-based projects
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Local engagement
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Sustainable livelihoods
                  </li>
                </ul>
                <Button variant="outline" className="w-full">
                  Register Community
                </Button>
              </CardContent>
            </Card>

            {/* Panchayat Registration */}
            <Card className="hover:shadow-lg transition-shadow border-2 hover:border-purple-200">
              <CardHeader className="text-center pb-3">
                <Globe className="h-12 w-12 text-purple-600 mx-auto mb-3" />
                <CardTitle className="text-lg">Panchayats</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600 mb-4">
                  Village councils supporting coastal restoration efforts
                </p>
                <Badge variant="secondary" className="mb-4">Governance Partners</Badge>
                <ul className="text-xs text-slate-600 space-y-1 mb-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Policy implementation
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Local governance
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    Real-time tracking
                  </li>
                </ul>
                <Button variant="outline" className="w-full">
                  Register Panchayat
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* How It Works */}
        <div className="text-center">
          <h3 className="text-2xl font-semibold text-slate-800 mb-8">
            How Our Platform Works
          </h3>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TreePine className="h-8 w-8 text-emerald-600" />
              </div>
              <h4 className="font-semibold text-lg mb-2">1. Project Submission</h4>
              <p className="text-slate-600">
                Organizations submit restoration projects with documentation and monitoring data
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h4 className="font-semibold text-lg mb-2">2. NCCR Verification</h4>
              <p className="text-slate-600">
                Expert verification ensures project authenticity and compliance with standards
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-cyan-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="h-8 w-8 text-cyan-600" />
              </div>
              <h4 className="font-semibold text-lg mb-2">3. Credit Marketplace</h4>
              <p className="text-slate-600">
                Companies purchase verified credits to offset emissions and support restoration
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
