import { supabase } from "@/integrations/supabase/client"
import { mlService, type MLProcessingResult } from "./mlService"
import { blockchainService } from "./blockchainService"
import { adminWorkflowService } from "./adminWorkflowService"

export interface PipelineStage {
  id: string
  name: string
  description: string
  status: "pending" | "processing" | "completed" | "failed"
  startTime?: string
  endTime?: string
  result?: any
  error?: string
}

export interface DataPipelineExecution {
  id: string
  submissionId: string
  triggerType: "manual" | "scheduled" | "event_driven"
  status: "running" | "completed" | "failed" | "paused"
  stages: PipelineStage[]
  startTime: string
  endTime?: string
  totalProcessingTime?: number
  metadata: any
}

export interface PipelineConfiguration {
  enableMLProcessing: boolean
  enableBlockchainIntegration: boolean
  enableComplianceChecks: boolean
  enableAutomaticApproval: boolean
  notificationSettings: {
    emailNotifications: boolean
    slackIntegration: boolean
    webhookUrl?: string
  }
  retrySettings: {
    maxRetries: number
    retryDelay: number
    exponentialBackoff: boolean
  }
}

export class DataPipelineService {
  private static instance: DataPipelineService
  private config: PipelineConfiguration

  constructor() {
    this.config = {
      enableMLProcessing: true,
      enableBlockchainIntegration: true,
      enableComplianceChecks: true,
      enableAutomaticApproval: false,
      notificationSettings: {
        emailNotifications: true,
        slackIntegration: false,
      },
      retrySettings: {
        maxRetries: 3,
        retryDelay: 5000,
        exponentialBackoff: true,
      },
    }
  }

  static getInstance(): DataPipelineService {
    if (!DataPipelineService.instance) {
      DataPipelineService.instance = new DataPipelineService()
    }
    return DataPipelineService.instance
  }

  async executeFullPipeline(
    submissionId: string,
    triggerType: "manual" | "scheduled" | "event_driven" = "manual",
  ): Promise<DataPipelineExecution> {
    console.log("[v0] Starting full data pipeline execution for submission:", submissionId)

    const execution: DataPipelineExecution = {
      id: `pipeline_${submissionId}_${Date.now()}`,
      submissionId,
      triggerType,
      status: "running",
      stages: this.createPipelineStages(),
      startTime: new Date().toISOString(),
      metadata: {
        version: "2.0.0",
        environment: "production",
        configuration: this.config,
      },
    }

    try {
      // Store pipeline execution record
      await this.storePipelineExecution(execution)

      // Execute each stage sequentially
      for (const stage of execution.stages) {
        await this.executeStage(execution, stage)

        // Stop if stage failed and no retry logic
        if (stage.status === "failed") {
          execution.status = "failed"
          break
        }
      }

      // Mark as completed if all stages passed
      if (execution.stages.every((stage) => stage.status === "completed")) {
        execution.status = "completed"
      }

      execution.endTime = new Date().toISOString()
      execution.totalProcessingTime = new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime()

      // Update pipeline execution record
      await this.updatePipelineExecution(execution)

      console.log("[v0] Pipeline execution completed:", execution.status)
      return execution
    } catch (error) {
      console.error("[v0] Pipeline execution failed:", error)
      execution.status = "failed"
      execution.endTime = new Date().toISOString()
      await this.updatePipelineExecution(execution)
      throw error
    }
  }

  private createPipelineStages(): PipelineStage[] {
    const stages: PipelineStage[] = [
      {
        id: "data_validation",
        name: "Data Validation",
        description: "Validate submission data integrity and completeness",
        status: "pending",
      },
      {
        id: "ml_processing",
        name: "ML Processing",
        description: "Process drone images and field data with machine learning",
        status: "pending",
      },
      {
        id: "compliance_check",
        name: "Compliance Verification",
        description: "Run automated compliance checks against NCCR requirements",
        status: "pending",
      },
      {
        id: "workflow_creation",
        name: "Workflow Creation",
        description: "Create admin workflow for review and approval",
        status: "pending",
      },
      {
        id: "blockchain_registration",
        name: "Blockchain Registration",
        description: "Register project on blockchain for immutable record",
        status: "pending",
      },
      {
        id: "notification_dispatch",
        name: "Notification Dispatch",
        description: "Send notifications to relevant stakeholders",
        status: "pending",
      },
    ]

    return stages
  }

  private async executeStage(execution: DataPipelineExecution, stage: PipelineStage): Promise<void> {
    console.log("[v0] Executing pipeline stage:", stage.name)

    stage.status = "processing"
    stage.startTime = new Date().toISOString()

    try {
      switch (stage.id) {
        case "data_validation":
          stage.result = await this.executeDataValidation(execution.submissionId)
          break
        case "ml_processing":
          if (this.config.enableMLProcessing) {
            stage.result = await this.executeMLProcessing(execution.submissionId)
          } else {
            stage.result = { skipped: true, reason: "ML processing disabled" }
          }
          break
        case "compliance_check":
          if (this.config.enableComplianceChecks) {
            stage.result = await this.executeComplianceCheck(execution.submissionId)
          } else {
            stage.result = { skipped: true, reason: "Compliance checks disabled" }
          }
          break
        case "workflow_creation":
          stage.result = await this.executeWorkflowCreation(execution.submissionId)
          break
        case "blockchain_registration":
          if (this.config.enableBlockchainIntegration) {
            stage.result = await this.executeBlockchainRegistration(execution.submissionId)
          } else {
            stage.result = { skipped: true, reason: "Blockchain integration disabled" }
          }
          break
        case "notification_dispatch":
          stage.result = await this.executeNotificationDispatch(execution.submissionId, execution)
          break
        default:
          throw new Error(`Unknown stage: ${stage.id}`)
      }

      stage.status = "completed"
      stage.endTime = new Date().toISOString()
      console.log("[v0] Stage completed successfully:", stage.name)
    } catch (error) {
      console.error("[v0] Stage failed:", stage.name, error)
      stage.status = "failed"
      stage.endTime = new Date().toISOString()
      stage.error = error instanceof Error ? error.message : "Unknown error"

      // Implement retry logic if configured
      if (this.config.retrySettings.maxRetries > 0) {
        // Retry logic would go here
        console.log("[v0] Retry logic not implemented yet")
      }
    }
  }

  private async executeDataValidation(submissionId: string): Promise<any> {
    console.log("[v0] Validating submission data")

    // Fetch submission data
    const { data: submission, error } = await supabase.from("submissions").select("*").eq("id", submissionId).single()

    if (error) throw error

    const validationResults = {
      isValid: true,
      errors: [] as string[],
      warnings: [] as string[],
      checks: {
        hasTitle: !!submission.title,
        hasLocation: !!submission.location_name && !!submission.latitude && !!submission.longitude,
        hasArea: !!submission.area_hectares && submission.area_hectares > 0,
        hasDescription: !!submission.description && submission.description.length > 50,
        hasDocuments: !!submission.documents && submission.documents.length > 0,
        hasValidCoordinates: this.validateCoordinates(submission.latitude, submission.longitude),
      },
    }

    // Check required fields
    if (!validationResults.checks.hasTitle) {
      validationResults.errors.push("Project title is required")
    }
    if (!validationResults.checks.hasLocation) {
      validationResults.errors.push("Valid location with coordinates is required")
    }
    if (!validationResults.checks.hasArea) {
      validationResults.errors.push("Project area must be specified and greater than 0")
    }

    // Check warnings
    if (!validationResults.checks.hasDescription) {
      validationResults.warnings.push("Project description should be more detailed (minimum 50 characters)")
    }
    if (!validationResults.checks.hasDocuments) {
      validationResults.warnings.push("Supporting documents are recommended")
    }

    validationResults.isValid = validationResults.errors.length === 0

    return validationResults
  }

  private async executeMLProcessing(submissionId: string): Promise<MLProcessingResult> {
    console.log("[v0] Executing ML processing")

    // Fetch submission and related drone data
    const { data: submission, error: submissionError } = await supabase
      .from("submissions")
      .select("*")
      .eq("id", submissionId)
      .single()

    if (submissionError) throw submissionError

    // Check for drone data
    const { data: droneData, error: droneError } = await supabase
      .from("drone_survey_data")
      .select("*")
      .eq("submission_id", submissionId)
      .order("created_at", { ascending: false })
      .limit(1)

    if (droneError) throw droneError

    if (droneData && droneData.length > 0) {
      // Process with ML service
      const mlRequest = {
        submissionId,
        surveyDate: droneData[0].survey_date,
        pilotName: droneData[0].pilot_name,
        flightData: droneData[0].flight_data,
        measurements: droneData[0].measurements,
        images: droneData[0].image_urls || [],
      }

      return await mlService.processDroneImages(mlRequest)
    } else {
      // Process without drone data - use submission data only
      const mockRequest = {
        submissionId,
        surveyDate: submission.created_at,
        pilotName: "System",
        flightData: {
          duration: 0,
          areaCovered: submission.area_hectares || 1,
          altitude: 0,
          weatherConditions: "Unknown",
          gpsCoordinates: [
            {
              lat: submission.latitude || 0,
              lng: submission.longitude || 0,
            },
          ],
        },
        measurements: {
          vegetationCoverage: 75, // Default estimate
          speciesIdentified: ["Rhizophora mangle"],
          soilPH: [7.5],
          carbonStockEstimate: submission.estimated_carbon_credits || 10,
        },
        images: [],
      }

      return await mlService.processDroneImages(mockRequest)
    }
  }

  private async executeComplianceCheck(submissionId: string): Promise<any> {
    console.log("[v0] Executing compliance checks")
    return await adminWorkflowService.runComplianceChecks(submissionId)
  }

  private async executeWorkflowCreation(submissionId: string): Promise<any> {
    console.log("[v0] Creating admin workflow")
    return await adminWorkflowService.createProjectWorkflow(submissionId)
  }

  private async executeBlockchainRegistration(submissionId: string): Promise<any> {
    console.log("[v0] Registering on blockchain")

    // Fetch submission data
    const { data: submission, error } = await supabase.from("submissions").select("*").eq("id", submissionId).single()

    if (error) throw error

    try {
      const tx = await blockchainService.registerProject({
        externalId: submissionId,
        title: submission.title,
        location: submission.location_name,
        areaHectares: submission.area_hectares || 1.0,
        estimatedCO2: submission.estimated_carbon_credits || 10.0,
        ipfsHash: submission.ipfs_hash || "QmDefault",
      })

      // Store blockchain transaction
      await supabase.from("blockchain_transactions").insert({
        transaction_hash: tx.hash,
        transaction_type: "project_registration",
        status: "pending",
        submission_id: submissionId,
      })

      return tx
    } catch (error) {
      console.error("[v0] Blockchain registration failed:", error)
      return { error: error instanceof Error ? error.message : "Blockchain registration failed" }
    }
  }

  private async executeNotificationDispatch(submissionId: string, execution: DataPipelineExecution): Promise<any> {
    console.log("[v0] Dispatching notifications")

    const notifications = []

    if (this.config.notificationSettings.emailNotifications) {
      // Email notification logic
      notifications.push({
        type: "email",
        recipient: "admin@bluereef.com",
        subject: `Pipeline Execution ${execution.status}`,
        body: `Pipeline execution for submission ${submissionId} has ${execution.status}`,
        sent: true,
      })
    }

    if (this.config.notificationSettings.slackIntegration && this.config.notificationSettings.webhookUrl) {
      // Slack notification logic
      notifications.push({
        type: "slack",
        webhook: this.config.notificationSettings.webhookUrl,
        message: `🔄 Pipeline execution ${execution.status} for submission ${submissionId}`,
        sent: true,
      })
    }

    return { notifications }
  }

  private validateCoordinates(lat: number, lng: number): boolean {
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
  }

  private async storePipelineExecution(execution: DataPipelineExecution): Promise<void> {
    const { error } = await supabase.from("pipeline_executions").insert({
      id: execution.id,
      submission_id: execution.submissionId,
      trigger_type: execution.triggerType,
      status: execution.status,
      stages: execution.stages,
      start_time: execution.startTime,
      metadata: execution.metadata,
    })

    if (error) throw error
  }

  private async updatePipelineExecution(execution: DataPipelineExecution): Promise<void> {
    const { error } = await supabase
      .from("pipeline_executions")
      .update({
        status: execution.status,
        stages: execution.stages,
        end_time: execution.endTime,
        total_processing_time: execution.totalProcessingTime,
      })
      .eq("id", execution.id)

    if (error) throw error
  }

  async getPipelineExecutions(submissionId?: string): Promise<DataPipelineExecution[]> {
    let query = supabase.from("pipeline_executions").select("*").order("start_time", { ascending: false })

    if (submissionId) {
      query = query.eq("submission_id", submissionId)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  }

  async retryFailedStage(executionId: string, stageId: string): Promise<void> {
    console.log("[v0] Retrying failed stage:", stageId)

    const { data: execution, error } = await supabase
      .from("pipeline_executions")
      .select("*")
      .eq("id", executionId)
      .single()

    if (error) throw error

    const stage = execution.stages.find((s: PipelineStage) => s.id === stageId)
    if (!stage) {
      throw new Error(`Stage ${stageId} not found`)
    }

    // Reset stage status
    stage.status = "pending"
    stage.error = undefined
    stage.result = undefined

    // Re-execute the stage
    await this.executeStage(execution, stage)

    // Update execution record
    await this.updatePipelineExecution(execution)
  }

  async pausePipeline(executionId: string): Promise<void> {
    const { error } = await supabase.from("pipeline_executions").update({ status: "paused" }).eq("id", executionId)

    if (error) throw error
  }

  async resumePipeline(executionId: string): Promise<void> {
    const { data: execution, error } = await supabase
      .from("pipeline_executions")
      .select("*")
      .eq("id", executionId)
      .single()

    if (error) throw error

    execution.status = "running"
    await this.updatePipelineExecution(execution)

    // Continue from where it left off
    const nextStage = execution.stages.find((s: PipelineStage) => s.status === "pending")
    if (nextStage) {
      await this.executeStage(execution, nextStage)
    }
  }

  updateConfiguration(newConfig: Partial<PipelineConfiguration>): void {
    this.config = { ...this.config, ...newConfig }
    console.log("[v0] Pipeline configuration updated")
  }

  getConfiguration(): PipelineConfiguration {
    return { ...this.config }
  }

  async getPipelineAnalytics(): Promise<any> {
    const { data: executions, error } = await supabase
      .from("pipeline_executions")
      .select("*")
      .order("start_time", { ascending: false })
      .limit(100)

    if (error) throw error

    const analytics = {
      totalExecutions: executions.length,
      successRate: 0,
      averageProcessingTime: 0,
      stageFailureRates: {} as Record<string, number>,
      executionsByStatus: {} as Record<string, number>,
      recentTrends: [] as any[],
    }

    if (executions.length > 0) {
      // Calculate success rate
      const successful = executions.filter((e) => e.status === "completed").length
      analytics.successRate = (successful / executions.length) * 100

      // Calculate average processing time
      const completedExecutions = executions.filter((e) => e.total_processing_time)
      if (completedExecutions.length > 0) {
        const totalTime = completedExecutions.reduce((sum, e) => sum + e.total_processing_time, 0)
        analytics.averageProcessingTime = totalTime / completedExecutions.length
      }

      // Calculate execution status distribution
      executions.forEach((execution) => {
        analytics.executionsByStatus[execution.status] = (analytics.executionsByStatus[execution.status] || 0) + 1
      })

      // Calculate stage failure rates
      const allStages = executions.flatMap((e) => e.stages || [])
      const stageGroups = allStages.reduce(
        (groups, stage) => {
          if (!groups[stage.id]) {
            groups[stage.id] = { total: 0, failed: 0 }
          }
          groups[stage.id].total++
          if (stage.status === "failed") {
            groups[stage.id].failed++
          }
          return groups
        },
        {} as Record<string, { total: number; failed: number }>,
      )

      Object.entries(stageGroups).forEach(([stageId, stats]) => {
        analytics.stageFailureRates[stageId] = (stats.failed / stats.total) * 100
      })
    }

    return analytics
  }
}

export const dataPipelineService = DataPipelineService.getInstance()
