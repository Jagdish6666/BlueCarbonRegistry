"use client"

import type React from "react"

import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, useAuth } from "@/contexts/AuthContext"
import { Layout } from "@/components/Layout"
import Login from "./pages/Login"
import Index from "./pages/Index"
import Dashboard from "./pages/Dashboard"
import MapPage from "./pages/MapPage"
import Reports from "./pages/Reports"
import Upload from "./pages/Upload"
import Projects from "./pages/Projects"
import Monitoring from "./pages/Monitoring"
import Users from "./pages/Users"
import Compliance from "./pages/Compliance"
import Settings from "./pages/Settings"
import BlockchainDashboard from "./pages/BlockchainDashboard"
import DroneDataUpload from "./pages/DroneDataUpload"
import Registration from "./pages/Registration"
import AdminRegistrations from "./pages/AdminRegistrations"
import CarbonCreditRequests from "./pages/CarbonCreditRequests"
import AdminWorkflowDashboard from "./pages/AdminWorkflowDashboard"
import MobileFieldWork from "./pages/MobileFieldWork"
import NotFound from "./pages/NotFound"
import DataPipelineDashboard from "./pages/DataPipelineDashboard"
import AdvancedAnalytics from "./pages/AdvancedAnalytics"

const queryClient = new QueryClient()

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth()
  console.log("ProtectedRoute - isAuthenticated:", isAuthenticated, "user:", user)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Registration />} />
            <Route path="/landing" element={<Index />} />
            <Route path="/unauthorized" element={<Index />} />
            <Route path="/" element={<Index />} />

            {/* Mobile Field Work - Standalone Route */}
            <Route
              path="/mobile"
              element={
                <ProtectedRoute>
                  <MobileFieldWork />
                </ProtectedRoute>
              }
            />

            {/* Direct access routes for better navigation */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
            </Route>
            <Route
              path="/map"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<MapPage />} />
            </Route>
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Reports />} />
            </Route>
            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Upload />} />
            </Route>
            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Projects />} />
            </Route>
            <Route
              path="/monitoring"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Monitoring />} />
            </Route>
            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Users />} />
            </Route>
            <Route
              path="/compliance"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Compliance />} />
            </Route>
            <Route
              path="/blockchain"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<BlockchainDashboard />} />
            </Route>
            <Route
              path="/drone-data"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DroneDataUpload />} />
            </Route>
            <Route
              path="/analytics"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdvancedAnalytics />} />
            </Route>
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Settings />} />
            </Route>

            {/* Admin nested routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="map" element={<MapPage />} />
              <Route path="reports" element={<Reports />} />
              <Route path="upload" element={<Upload />} />
              <Route path="projects" element={<Projects />} />
              <Route path="monitoring" element={<Monitoring />} />
              <Route path="users" element={<Users />} />
              <Route path="compliance" element={<Compliance />} />
              <Route path="blockchain" element={<BlockchainDashboard />} />
              <Route path="drone-data" element={<DroneDataUpload />} />
              <Route path="registrations" element={<AdminRegistrations />} />
              <Route path="credit-requests" element={<CarbonCreditRequests />} />
              <Route path="workflow" element={<AdminWorkflowDashboard />} />
              <Route path="pipeline" element={<DataPipelineDashboard />} />
              <Route path="analytics" element={<AdvancedAnalytics />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
)

export default App
