"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/AuthContext"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { adminWorkflowService, type ProjectWorkflow } from "@/services/adminWorkflowService"
import {
  Workflow,
  CheckCircle,
  Clock,
  AlertTriangle,
  BarChart3,
  Settings,
  Search,
  Eye,
  CheckSquare,
  XSquare,
  RotateCcw,
  UserCheck,
  TrendingUp,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface WorkflowSummary {
  totalWorkflows: number
  pendingReview: number
  inProgress: number
  completed: number
  rejected: number
  averageProcessingTime: number
}

export const AdminWorkflowDashboard: React.FC = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [workflows, setWorkflows] = useState<ProjectWorkflow[]>([])
  const [summary, setSummary] = useState<WorkflowSummary>({
    totalWorkflows: 0,
    pendingReview: 0,
    inProgress: 0,
    completed: 0,
    rejected: 0,
    averageProcessingTime: 0,
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedWorkflow, setSelectedWorkflow] = useState<ProjectWorkflow | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (user?.role === "admin") {
      fetchWorkflowData()
    }
  }, [user])

  const fetchWorkflowData = async () => {
    try {
      setLoading(true)

      // Fetch workflows
      const { data: workflowData, error: workflowError } = await supabase
        .from("project_workflows")
        .select(`
          *,
          submissions:project_id (
            title,
            location_name,
            user_id,
            profiles:user_id (
              name,
              email
            )
          )
        `)
        .order("created_at", { ascending: false })

      if (workflowError) throw workflowError

      setWorkflows(workflowData || [])

      // Calculate summary
      const totalWorkflows = workflowData?.length || 0
      const pendingReview = workflowData?.filter((w) => w.status === "submitted").length || 0
      const inProgress = workflowData?.filter((w) => w.status === "under_review").length || 0
      const completed = workflowData?.filter((w) => w.status === "approved").length || 0
      const rejected = workflowData?.filter((w) => w.status === "rejected").length || 0

      setSummary({
        totalWorkflows,
        pendingReview,
        inProgress,
        completed,
        rejected,
        averageProcessingTime: 5.2, // Mock data
      })
    } catch (error) {
      console.error("[v0] Error fetching workflow data:", error)
      toast({
        title: "Error",
        description: "Failed to fetch workflow data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleWorkflowAction = async (
    workflowId: string,
    action: "approve" | "reject" | "request_changes",
    notes?: string,
  ) => {
    setActionLoading(true)
    try {
      await adminWorkflowService.performAdminAction({
        type: action,
        targetId: workflowId,
        targetType: "project",
        performedBy: user?.id || "",
        reason: action === "reject" ? "Project does not meet requirements" : undefined,
        notes: notes,
      })

      toast({
        title: "Success",
        description: `Workflow ${action}d successfully`,
      })

      fetchWorkflowData() // Refresh data
      setSelectedWorkflow(null)
    } catch (error) {
      console.error("[v0] Error performing workflow action:", error)
      toast({
        title: "Error",
        description: "Failed to perform workflow action",
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }

  const runComplianceCheck = async (projectId: string) => {
    try {
      console.log("[v0] Running compliance check for project:", projectId)
      const results = await adminWorkflowService.runComplianceChecks(projectId)

      toast({
        title: "Compliance Check Complete",
        description: `${results.filter((r) => r.status === "passed").length}/${results.length} checks passed`,
      })

      fetchWorkflowData() // Refresh data
    } catch (error) {
      console.error("[v0] Error running compliance check:", error)
      toast({
        title: "Error",
        description: "Failed to run compliance check",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "submitted":
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            Pending Review
          </Badge>
        )
      case "under_review":
        return (
          <Badge variant="default">
            <Eye className="w-3 h-3 mr-1" />
            Under Review
          </Badge>
        )
      case "approved":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="destructive">
            <XSquare className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "urgent":
        return <Badge variant="destructive">Urgent</Badge>
      case "high":
        return <Badge className="bg-orange-500">High</Badge>
      case "medium":
        return <Badge variant="default">Medium</Badge>
      case "low":
        return <Badge variant="secondary">Low</Badge>
      default:
        return <Badge variant="outline">{priority}</Badge>
    }
  }

  const filteredWorkflows = workflows.filter((workflow) => {
    const matchesSearch =
      !searchTerm ||
      workflow.projectId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (workflow as any).submissions?.title?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || workflow.status === statusFilter

    return matchesSearch && matchesStatus
  })

  if (user?.role !== "admin") {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="text-center py-8">
            <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">Admin Access Required</h3>
            <p className="text-muted-foreground">This dashboard is only available for administrators.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Workflow Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage project workflows and compliance for NCCR requirements</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={fetchWorkflowData}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Workflows</p>
                <p className="text-2xl font-bold text-primary">{summary.totalWorkflows}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Workflow className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-warning">{summary.pendingReview}</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-info">{summary.inProgress}</p>
              </div>
              <div className="w-12 h-12 bg-info/10 rounded-lg flex items-center justify-center">
                <Eye className="w-6 h-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-success">{summary.completed}</p>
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
                <p className="text-sm text-muted-foreground">Avg. Processing</p>
                <p className="text-2xl font-bold text-secondary">{summary.averageProcessingTime}d</p>
              </div>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="workflows" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="workflows">Active Workflows</TabsTrigger>
          <TabsTrigger value="compliance">Compliance Monitoring</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search workflows..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="submitted">Pending Review</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Workflows List */}
          <div className="space-y-4">
            {filteredWorkflows.map((workflow) => (
              <Card key={workflow.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {(workflow as any).submissions?.title || `Project ${workflow.projectId.slice(0, 8)}`}
                        </h3>
                        {getStatusBadge(workflow.status)}
                        {getPriorityBadge(workflow.priority)}
                      </div>

                      <p className="text-sm text-muted-foreground">
                        Location: {(workflow as any).submissions?.location_name || "Unknown"}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>
                          Step {workflow.currentStep + 1} of {workflow.steps.length}
                        </span>
                        <span>Created: {new Date(workflow.createdAt).toLocaleDateString()}</span>
                        {workflow.assignedReviewer && (
                          <span className="flex items-center gap-1">
                            <UserCheck className="w-3 h-3" />
                            Assigned
                          </span>
                        )}
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${((workflow.currentStep + 1) / workflow.steps.length) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => runComplianceCheck(workflow.projectId)}>
                        <CheckSquare className="w-4 h-4 mr-1" />
                        Check Compliance
                      </Button>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" onClick={() => setSelectedWorkflow(workflow)}>
                            <Eye className="w-4 h-4 mr-1" />
                            Review
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Workflow Review</DialogTitle>
                            <DialogDescription>Review and manage this project workflow</DialogDescription>
                          </DialogHeader>

                          {selectedWorkflow && (
                            <div className="space-y-6">
                              {/* Workflow Steps */}
                              <div>
                                <h4 className="font-medium mb-3">Workflow Steps</h4>
                                <div className="space-y-2">
                                  {selectedWorkflow.steps.map((step, index) => (
                                    <div
                                      key={step.id}
                                      className="flex items-center justify-between p-3 border rounded-lg"
                                    >
                                      <div className="flex items-center gap-3">
                                        <div
                                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                                            step.status === "completed"
                                              ? "bg-success text-success-foreground"
                                              : step.status === "failed"
                                                ? "bg-destructive text-destructive-foreground"
                                                : index === selectedWorkflow.currentStep
                                                  ? "bg-primary text-primary-foreground"
                                                  : "bg-muted text-muted-foreground"
                                          }`}
                                        >
                                          {index + 1}
                                        </div>
                                        <div>
                                          <p className="font-medium">{step.name}</p>
                                          <p className="text-sm text-muted-foreground">{step.description}</p>
                                        </div>
                                      </div>
                                      <Badge
                                        variant={
                                          step.status === "completed"
                                            ? "default"
                                            : step.status === "failed"
                                              ? "destructive"
                                              : "secondary"
                                        }
                                      >
                                        {step.status}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Compliance Checks */}
                              <div>
                                <h4 className="font-medium mb-3">Compliance Checks</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  {selectedWorkflow.complianceChecks.map((check) => (
                                    <div key={check.id} className="p-3 border rounded-lg">
                                      <div className="flex items-center justify-between mb-2">
                                        <p className="font-medium text-sm">{check.name}</p>
                                        <Badge
                                          variant={
                                            check.status === "passed"
                                              ? "default"
                                              : check.status === "failed"
                                                ? "destructive"
                                                : "secondary"
                                          }
                                        >
                                          {check.status}
                                        </Badge>
                                      </div>
                                      <p className="text-xs text-muted-foreground">{check.description}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Actions */}
                              {selectedWorkflow.status === "submitted" && (
                                <div className="flex gap-2 pt-4 border-t">
                                  <Button
                                    onClick={() => handleWorkflowAction(selectedWorkflow.id, "approve")}
                                    disabled={actionLoading}
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve
                                  </Button>
                                  <Button
                                    variant="outline"
                                    onClick={() => handleWorkflowAction(selectedWorkflow.id, "request_changes")}
                                    disabled={actionLoading}
                                    className="flex-1"
                                  >
                                    <RotateCcw className="w-4 h-4 mr-2" />
                                    Request Changes
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    onClick={() => handleWorkflowAction(selectedWorkflow.id, "reject")}
                                    disabled={actionLoading}
                                    className="flex-1"
                                  >
                                    <XSquare className="w-4 h-4 mr-2" />
                                    Reject
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>NCCR Compliance Monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Settings className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Compliance Dashboard</h3>
                <p className="text-muted-foreground">Real-time compliance monitoring and reporting tools</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Workflow Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Analytics Dashboard</h3>
                <p className="text-muted-foreground">Performance metrics and workflow optimization insights</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AdminWorkflowDashboard
