"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"
import { dataPipelineService, type DataPipelineExecution } from "@/services/dataPipelineService"
import {
  Play,
  Pause,
  RotateCcw,
  Settings,
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  BarChart3,
  Zap,
  Database,
  Cpu,
  Shield,
  Bell,
  Search,
  Eye,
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
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface PipelineAnalytics {
  totalExecutions: number
  successRate: number
  averageProcessingTime: number
  stageFailureRates: Record<string, number>
  executionsByStatus: Record<string, number>
}

export const DataPipelineDashboard: React.FC = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [executions, setExecutions] = useState<DataPipelineExecution[]>([])
  const [analytics, setAnalytics] = useState<PipelineAnalytics>({
    totalExecutions: 0,
    successRate: 0,
    averageProcessingTime: 0,
    stageFailureRates: {},
    executionsByStatus: {},
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedExecution, setSelectedExecution] = useState<DataPipelineExecution | null>(null)
  const [config, setConfig] = useState(dataPipelineService.getConfiguration())

  useEffect(() => {
    if (user?.role === "admin") {
      fetchPipelineData()
    }
  }, [user])

  const fetchPipelineData = async () => {
    try {
      setLoading(true)
      const [executionsData, analyticsData] = await Promise.all([
        dataPipelineService.getPipelineExecutions(),
        dataPipelineService.getPipelineAnalytics(),
      ])

      setExecutions(executionsData)
      setAnalytics(analyticsData)
    } catch (error) {
      console.error("[v0] Error fetching pipeline data:", error)
      toast({
        title: "Error",
        description: "Failed to fetch pipeline data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const executePipeline = async (submissionId: string) => {
    try {
      console.log("[v0] Executing pipeline for submission:", submissionId)
      await dataPipelineService.executeFullPipeline(submissionId, "manual")

      toast({
        title: "Pipeline Started",
        description: "Data pipeline execution has been initiated",
      })

      fetchPipelineData() // Refresh data
    } catch (error) {
      console.error("[v0] Error executing pipeline:", error)
      toast({
        title: "Error",
        description: "Failed to execute pipeline",
        variant: "destructive",
      })
    }
  }

  const retryStage = async (executionId: string, stageId: string) => {
    try {
      await dataPipelineService.retryFailedStage(executionId, stageId)
      toast({
        title: "Stage Retried",
        description: "Pipeline stage has been retried",
      })
      fetchPipelineData()
    } catch (error) {
      console.error("[v0] Error retrying stage:", error)
      toast({
        title: "Error",
        description: "Failed to retry stage",
        variant: "destructive",
      })
    }
  }

  const pauseExecution = async (executionId: string) => {
    try {
      await dataPipelineService.pausePipeline(executionId)
      toast({
        title: "Pipeline Paused",
        description: "Pipeline execution has been paused",
      })
      fetchPipelineData()
    } catch (error) {
      console.error("[v0] Error pausing pipeline:", error)
      toast({
        title: "Error",
        description: "Failed to pause pipeline",
        variant: "destructive",
      })
    }
  }

  const resumeExecution = async (executionId: string) => {
    try {
      await dataPipelineService.resumePipeline(executionId)
      toast({
        title: "Pipeline Resumed",
        description: "Pipeline execution has been resumed",
      })
      fetchPipelineData()
    } catch (error) {
      console.error("[v0] Error resuming pipeline:", error)
      toast({
        title: "Error",
        description: "Failed to resume pipeline",
        variant: "destructive",
      })
    }
  }

  const updateConfiguration = () => {
    dataPipelineService.updateConfiguration(config)
    toast({
      title: "Configuration Updated",
      description: "Pipeline configuration has been saved",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running":
        return (
          <Badge variant="default">
            <Activity className="w-3 h-3 mr-1 animate-pulse" />
            Running
          </Badge>
        )
      case "completed":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        )
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        )
      case "paused":
        return (
          <Badge variant="secondary">
            <Pause className="w-3 h-3 mr-1" />
            Paused
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getStageIcon = (stageId: string) => {
    switch (stageId) {
      case "data_validation":
        return <Shield className="w-4 h-4" />
      case "ml_processing":
        return <Cpu className="w-4 h-4" />
      case "compliance_check":
        return <CheckCircle className="w-4 h-4" />
      case "workflow_creation":
        return <Activity className="w-4 h-4" />
      case "blockchain_registration":
        return <Database className="w-4 h-4" />
      case "notification_dispatch":
        return <Bell className="w-4 h-4" />
      default:
        return <Zap className="w-4 h-4" />
    }
  }

  const filteredExecutions = executions.filter((execution) => {
    const matchesSearch =
      !searchTerm ||
      execution.submissionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      execution.id.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || execution.status === statusFilter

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
          <h1 className="text-3xl font-bold text-foreground">Data Pipeline Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Automated processing pipeline for submission data, ML analysis, and blockchain integration
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={fetchPipelineData}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Configure
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Pipeline Configuration</DialogTitle>
                <DialogDescription>Configure automated data pipeline settings</DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Processing Options</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="ml-processing">Enable ML Processing</Label>
                      <Switch
                        id="ml-processing"
                        checked={config.enableMLProcessing}
                        onCheckedChange={(checked) => setConfig({ ...config, enableMLProcessing: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="blockchain">Enable Blockchain Integration</Label>
                      <Switch
                        id="blockchain"
                        checked={config.enableBlockchainIntegration}
                        onCheckedChange={(checked) => setConfig({ ...config, enableBlockchainIntegration: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="compliance">Enable Compliance Checks</Label>
                      <Switch
                        id="compliance"
                        checked={config.enableComplianceChecks}
                        onCheckedChange={(checked) => setConfig({ ...config, enableComplianceChecks: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-approval">Enable Automatic Approval</Label>
                      <Switch
                        id="auto-approval"
                        checked={config.enableAutomaticApproval}
                        onCheckedChange={(checked) => setConfig({ ...config, enableAutomaticApproval: checked })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Notification Settings</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-notifications">Email Notifications</Label>
                      <Switch
                        id="email-notifications"
                        checked={config.notificationSettings.emailNotifications}
                        onCheckedChange={(checked) =>
                          setConfig({
                            ...config,
                            notificationSettings: { ...config.notificationSettings, emailNotifications: checked },
                          })
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="slack-integration">Slack Integration</Label>
                      <Switch
                        id="slack-integration"
                        checked={config.notificationSettings.slackIntegration}
                        onCheckedChange={(checked) =>
                          setConfig({
                            ...config,
                            notificationSettings: { ...config.notificationSettings, slackIntegration: checked },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline">Cancel</Button>
                  <Button onClick={updateConfiguration}>Save Configuration</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Executions</p>
                <p className="text-2xl font-bold text-primary">{analytics.totalExecutions}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold text-success">{analytics.successRate.toFixed(1)}%</p>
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
                <p className="text-sm text-muted-foreground">Avg Processing Time</p>
                <p className="text-2xl font-bold text-info">
                  {(analytics.averageProcessingTime / 1000 / 60).toFixed(1)}m
                </p>
              </div>
              <div className="w-12 h-12 bg-info/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-lift transition-smooth">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Running Now</p>
                <p className="text-2xl font-bold text-warning">{analytics.executionsByStatus.running || 0}</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="executions" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="executions">Pipeline Executions</TabsTrigger>
          <TabsTrigger value="stages">Stage Analytics</TabsTrigger>
          <TabsTrigger value="monitoring">Real-time Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="executions" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search executions..."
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
                    <SelectItem value="running">Running</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Executions List */}
          <div className="space-y-4">
            {filteredExecutions.map((execution) => (
              <Card key={execution.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">Execution {execution.id.slice(-8)}</h3>
                        {getStatusBadge(execution.status)}
                        <Badge variant="outline">{execution.triggerType}</Badge>
                      </div>

                      <p className="text-sm text-muted-foreground">
                        Submission: {execution.submissionId.slice(0, 8)}...
                      </p>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Started: {new Date(execution.startTime).toLocaleString()}</span>
                        {execution.endTime && (
                          <span>
                            Duration:{" "}
                            {(
                              (new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime()) /
                              1000 /
                              60
                            ).toFixed(1)}
                            m
                          </span>
                        )}
                      </div>

                      {/* Stage Progress */}
                      <div className="flex items-center space-x-2">
                        {execution.stages.map((stage) => (
                          <div
                            key={stage.id}
                            className={`w-3 h-3 rounded-full ${
                              stage.status === "completed"
                                ? "bg-success"
                                : stage.status === "failed"
                                  ? "bg-destructive"
                                  : stage.status === "processing"
                                    ? "bg-primary animate-pulse"
                                    : "bg-muted"
                            }`}
                            title={stage.name}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {execution.status === "running" && (
                        <Button size="sm" variant="outline" onClick={() => pauseExecution(execution.id)}>
                          <Pause className="w-4 h-4" />
                        </Button>
                      )}
                      {execution.status === "paused" && (
                        <Button size="sm" variant="outline" onClick={() => resumeExecution(execution.id)}>
                          <Play className="w-4 h-4" />
                        </Button>
                      )}

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" onClick={() => setSelectedExecution(execution)}>
                            <Eye className="w-4 h-4 mr-1" />
                            Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Pipeline Execution Details</DialogTitle>
                            <DialogDescription>
                              Detailed view of pipeline execution stages and results
                            </DialogDescription>
                          </DialogHeader>

                          {selectedExecution && (
                            <div className="space-y-6">
                              {/* Execution Info */}
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="text-muted-foreground">Execution ID:</span>
                                  <p className="font-mono">{selectedExecution.id}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Submission ID:</span>
                                  <p className="font-mono">{selectedExecution.submissionId}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Status:</span>
                                  <div className="mt-1">{getStatusBadge(selectedExecution.status)}</div>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Trigger Type:</span>
                                  <p className="capitalize">{selectedExecution.triggerType}</p>
                                </div>
                              </div>

                              {/* Stages */}
                              <div>
                                <h4 className="font-medium mb-3">Pipeline Stages</h4>
                                <div className="space-y-3">
                                  {selectedExecution.stages.map((stage, index) => (
                                    <div key={stage.id} className="border rounded-lg p-4">
                                      <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-3">
                                          {getStageIcon(stage.id)}
                                          <div>
                                            <p className="font-medium">{stage.name}</p>
                                            <p className="text-sm text-muted-foreground">{stage.description}</p>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Badge
                                            variant={
                                              stage.status === "completed"
                                                ? "default"
                                                : stage.status === "failed"
                                                  ? "destructive"
                                                  : stage.status === "processing"
                                                    ? "default"
                                                    : "secondary"
                                            }
                                          >
                                            {stage.status}
                                          </Badge>
                                          {stage.status === "failed" && (
                                            <Button
                                              size="sm"
                                              variant="outline"
                                              onClick={() => retryStage(selectedExecution.id, stage.id)}
                                            >
                                              <RotateCcw className="w-3 h-3 mr-1" />
                                              Retry
                                            </Button>
                                          )}
                                        </div>
                                      </div>

                                      {stage.error && (
                                        <div className="mt-2 p-2 bg-destructive/10 rounded text-sm text-destructive">
                                          <strong>Error:</strong> {stage.error}
                                        </div>
                                      )}

                                      {stage.result && (
                                        <div className="mt-2 p-2 bg-muted rounded text-sm">
                                          <strong>Result:</strong> {JSON.stringify(stage.result, null, 2)}
                                        </div>
                                      )}

                                      {stage.startTime && (
                                        <div className="mt-2 text-xs text-muted-foreground">
                                          Started: {new Date(stage.startTime).toLocaleString()}
                                          {stage.endTime && (
                                            <span className="ml-4">
                                              Duration:{" "}
                                              {(
                                                (new Date(stage.endTime).getTime() -
                                                  new Date(stage.startTime).getTime()) /
                                                1000
                                              ).toFixed(1)}
                                              s
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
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

        <TabsContent value="stages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stage Performance Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.stageFailureRates).map(([stageId, failureRate]) => (
                  <div key={stageId} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getStageIcon(stageId)}
                      <span className="font-medium capitalize">{stageId.replace("_", " ")}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-muted-foreground">Failure Rate:</span>
                      <Badge variant={failureRate > 10 ? "destructive" : failureRate > 5 ? "secondary" : "default"}>
                        {failureRate.toFixed(1)}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Real-time Pipeline Monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Live Monitoring Dashboard</h3>
                <p className="text-muted-foreground">Real-time pipeline execution monitoring and alerts</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default DataPipelineDashboard
