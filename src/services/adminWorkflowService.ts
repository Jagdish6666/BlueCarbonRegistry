import { supabase } from "@/integrations/supabase/client"
import { blockchainService } from "./blockchainService"

export interface WorkflowStep {
  id: string
  name: string
  description: string
  status: "pending" | "in_progress" | "completed" | "failed"
  assignedTo?: string
  completedAt?: string
  notes?: string
  requiredDocuments?: string[]
  dependencies?: string[]
}

export interface ProjectWorkflow {
  id: string
  projectId: string
  currentStep: number
  status: "draft" | "submitted" | "under_review" | "approved" | "rejected" | "active" | "completed"
  steps: WorkflowStep[]
  createdAt: string
  updatedAt: string
  assignedReviewer?: string
  priority: "low" | "medium" | "high" | "urgent"
  complianceChecks: ComplianceCheck[]
}

export interface ComplianceCheck {
  id: string
  name: string
  description: string
  status: "pending" | "passed" | "failed"
  result?: any
  checkedAt?: string
  checkedBy?: string
  notes?: string
}

export interface AdminAction {
  id: string
  type: "approve" | "reject" | "request_changes" | "assign_reviewer" | "escalate"
  targetId: string
  targetType: "project" | "registration" | "credit_request" | "verification"
  performedBy: string
  reason?: string
  notes?: string
  timestamp: string
  metadata?: any
}

export class AdminWorkflowService {
  private static instance: AdminWorkflowService

  static getInstance(): AdminWorkflowService {
    if (!AdminWorkflowService.instance) {
      AdminWorkflowService.instance = new AdminWorkflowService()
    }
    return AdminWorkflowService.instance
  }

  // Project Workflow Management
  async createProjectWorkflow(projectId: string): Promise<ProjectWorkflow> {
    try {
      console.log("[v0] Creating project workflow for:", projectId)

      const defaultSteps: WorkflowStep[] = [
        {
          id: "initial_review",
          name: "Initial Document Review",
          description: "Review submitted project documents and basic information",
          status: "pending",
          requiredDocuments: ["project_proposal", "location_map", "baseline_study"],
          dependencies: [],
        },
        {
          id: "technical_assessment",
          name: "Technical Assessment",
          description: "Evaluate technical feasibility and methodology",
          status: "pending",
          requiredDocuments: ["technical_specifications", "methodology_document"],
          dependencies: ["initial_review"],
        },
        {
          id: "environmental_impact",
          name: "Environmental Impact Assessment",
          description: "Assess environmental impact and sustainability",
          status: "pending",
          requiredDocuments: ["eia_report", "biodiversity_assessment"],
          dependencies: ["technical_assessment"],
        },
        {
          id: "stakeholder_consultation",
          name: "Stakeholder Consultation",
          description: "Conduct community and stakeholder consultations",
          status: "pending",
          requiredDocuments: ["consultation_report", "community_agreement"],
          dependencies: ["environmental_impact"],
        },
        {
          id: "financial_review",
          name: "Financial Review",
          description: "Review project budget and financial sustainability",
          status: "pending",
          requiredDocuments: ["budget_breakdown", "funding_confirmation"],
          dependencies: ["stakeholder_consultation"],
        },
        {
          id: "final_approval",
          name: "Final Approval",
          description: "Final review and approval decision",
          status: "pending",
          requiredDocuments: [],
          dependencies: ["financial_review"],
        },
      ]

      const complianceChecks: ComplianceCheck[] = [
        {
          id: "nccr_guidelines",
          name: "NCCR Guidelines Compliance",
          description: "Verify compliance with National Centre for Coastal Research guidelines",
          status: "pending",
        },
        {
          id: "vcs_standards",
          name: "VCS Standards Compliance",
          description: "Verify compliance with Verified Carbon Standard",
          status: "pending",
        },
        {
          id: "biodiversity_safeguards",
          name: "Biodiversity Safeguards",
          description: "Ensure biodiversity protection measures are in place",
          status: "pending",
        },
        {
          id: "community_consent",
          name: "Community Consent",
          description: "Verify free, prior, and informed consent from local communities",
          status: "pending",
        },
        {
          id: "additionality_test",
          name: "Additionality Test",
          description: "Verify that the project provides additional carbon benefits",
          status: "pending",
        },
      ]

      const workflow: ProjectWorkflow = {
        id: `workflow_${projectId}_${Date.now()}`,
        projectId,
        currentStep: 0,
        status: "submitted",
        steps: defaultSteps,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        priority: "medium",
        complianceChecks,
      }

      // Store workflow in database
      const { error } = await supabase.from("project_workflows").insert({
        id: workflow.id,
        project_id: projectId,
        current_step: workflow.currentStep,
        status: workflow.status,
        steps: workflow.steps,
        compliance_checks: workflow.complianceChecks,
        priority: workflow.priority,
      })

      if (error) throw error

      console.log("[v0] Project workflow created successfully")
      return workflow
    } catch (error) {
      console.error("[v0] Error creating project workflow:", error)
      throw new Error("Failed to create project workflow")
    }
  }

  async updateWorkflowStep(
    workflowId: string,
    stepId: string,
    status: "completed" | "failed",
    notes?: string,
    assignedTo?: string,
  ): Promise<void> {
    try {
      console.log("[v0] Updating workflow step:", stepId, "to status:", status)

      // Fetch current workflow
      const { data: workflow, error: fetchError } = await supabase
        .from("project_workflows")
        .select("*")
        .eq("id", workflowId)
        .single()

      if (fetchError) throw fetchError

      // Update the specific step
      const updatedSteps = workflow.steps.map((step: WorkflowStep) => {
        if (step.id === stepId) {
          return {
            ...step,
            status,
            completedAt: status === "completed" ? new Date().toISOString() : undefined,
            notes,
            assignedTo,
          }
        }
        return step
      })

      // Determine next step and overall status
      let currentStep = workflow.current_step
      let overallStatus = workflow.status

      if (status === "completed") {
        const completedSteps = updatedSteps.filter((step: WorkflowStep) => step.status === "completed")
        currentStep = completedSteps.length

        if (currentStep >= updatedSteps.length) {
          overallStatus = "approved"
        }
      } else if (status === "failed") {
        overallStatus = "rejected"
      }

      // Update workflow in database
      const { error: updateError } = await supabase
        .from("project_workflows")
        .update({
          steps: updatedSteps,
          current_step: currentStep,
          status: overallStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", workflowId)

      if (updateError) throw updateError

      console.log("[v0] Workflow step updated successfully")
    } catch (error) {
      console.error("[v0] Error updating workflow step:", error)
      throw new Error("Failed to update workflow step")
    }
  }

  async runComplianceChecks(projectId: string): Promise<ComplianceCheck[]> {
    try {
      console.log("[v0] Running compliance checks for project:", projectId)

      // Fetch project data
      const { data: project, error } = await supabase.from("submissions").select("*").eq("id", projectId).single()

      if (error) throw error

      const results: ComplianceCheck[] = []

      // NCCR Guidelines Compliance
      const nccrCheck = await this.checkNCCRCompliance(project)
      results.push(nccrCheck)

      // VCS Standards Compliance
      const vcsCheck = await this.checkVCSCompliance(project)
      results.push(vcsCheck)

      // Biodiversity Safeguards
      const biodiversityCheck = await this.checkBiodiversitySafeguards(project)
      results.push(biodiversityCheck)

      // Community Consent
      const communityCheck = await this.checkCommunityConsent(project)
      results.push(communityCheck)

      // Additionality Test
      const additionalityCheck = await this.checkAdditionality(project)
      results.push(additionalityCheck)

      console.log("[v0] Compliance checks completed")
      return results
    } catch (error) {
      console.error("[v0] Error running compliance checks:", error)
      throw new Error("Failed to run compliance checks")
    }
  }

  private async checkNCCRCompliance(project: any): Promise<ComplianceCheck> {
    // Simulate NCCR compliance check
    const hasRequiredDocuments = project.documents && project.documents.length > 0
    const hasValidLocation = project.location_name && project.latitude && project.longitude
    const hasAreaSpecification = project.area_hectares && project.area_hectares > 0

    const passed = hasRequiredDocuments && hasValidLocation && hasAreaSpecification

    return {
      id: "nccr_guidelines",
      name: "NCCR Guidelines Compliance",
      description: "Verify compliance with National Centre for Coastal Research guidelines",
      status: passed ? "passed" : "failed",
      result: {
        hasRequiredDocuments,
        hasValidLocation,
        hasAreaSpecification,
        score: passed ? 100 : 60,
      },
      checkedAt: new Date().toISOString(),
      checkedBy: "system",
      notes: passed ? "All NCCR requirements met" : "Missing required documentation or location data",
    }
  }

  private async checkVCSCompliance(project: any): Promise<ComplianceCheck> {
    // Simulate VCS compliance check
    const hasMethodology = project.methodology && project.methodology.length > 0
    const hasBaseline = project.baseline_data && project.baseline_data.length > 0
    const hasMonitoringPlan = project.monitoring_plan && project.monitoring_plan.length > 0

    const passed = hasMethodology && hasBaseline && hasMonitoringPlan

    return {
      id: "vcs_standards",
      name: "VCS Standards Compliance",
      description: "Verify compliance with Verified Carbon Standard",
      status: passed ? "passed" : "failed",
      result: {
        hasMethodology,
        hasBaseline,
        hasMonitoringPlan,
        score: passed ? 100 : 70,
      },
      checkedAt: new Date().toISOString(),
      checkedBy: "system",
      notes: passed ? "VCS standards compliance verified" : "Missing methodology or monitoring plan",
    }
  }

  private async checkBiodiversitySafeguards(project: any): Promise<ComplianceCheck> {
    // Simulate biodiversity safeguards check
    const hasEIA = project.environmental_impact_assessment
    const hasBiodiversityPlan = project.biodiversity_conservation_plan
    const hasSpeciesInventory = project.species_inventory

    const passed = hasEIA && hasBiodiversityPlan

    return {
      id: "biodiversity_safeguards",
      name: "Biodiversity Safeguards",
      description: "Ensure biodiversity protection measures are in place",
      status: passed ? "passed" : "failed",
      result: {
        hasEIA,
        hasBiodiversityPlan,
        hasSpeciesInventory,
        score: passed ? 100 : 50,
      },
      checkedAt: new Date().toISOString(),
      checkedBy: "system",
      notes: passed ? "Biodiversity safeguards in place" : "Insufficient biodiversity protection measures",
    }
  }

  private async checkCommunityConsent(project: any): Promise<ComplianceCheck> {
    // Simulate community consent check
    const hasConsentDocuments = project.community_consent_documents
    const hasStakeholderEngagement = project.stakeholder_engagement_plan
    const hasBenefitSharing = project.benefit_sharing_agreement

    const passed = hasConsentDocuments && hasStakeholderEngagement

    return {
      id: "community_consent",
      name: "Community Consent",
      description: "Verify free, prior, and informed consent from local communities",
      status: passed ? "passed" : "failed",
      result: {
        hasConsentDocuments,
        hasStakeholderEngagement,
        hasBenefitSharing,
        score: passed ? 100 : 40,
      },
      checkedAt: new Date().toISOString(),
      checkedBy: "system",
      notes: passed ? "Community consent verified" : "Missing community consent documentation",
    }
  }

  private async checkAdditionality(project: any): Promise<ComplianceCheck> {
    // Simulate additionality test
    const hasBaselineScenario = project.baseline_scenario
    const hasAdditionalityProof = project.additionality_proof
    const hasFinancialAnalysis = project.financial_additionality_analysis

    const passed = hasBaselineScenario && hasAdditionalityProof

    return {
      id: "additionality_test",
      name: "Additionality Test",
      description: "Verify that the project provides additional carbon benefits",
      status: passed ? "passed" : "failed",
      result: {
        hasBaselineScenario,
        hasAdditionalityProof,
        hasFinancialAnalysis,
        score: passed ? 100 : 30,
      },
      checkedAt: new Date().toISOString(),
      checkedBy: "system",
      notes: passed ? "Additionality demonstrated" : "Insufficient additionality evidence",
    }
  }

  async performAdminAction(action: Omit<AdminAction, "id" | "timestamp">): Promise<AdminAction> {
    try {
      console.log("[v0] Performing admin action:", action.type, "on", action.targetType)

      const adminAction: AdminAction = {
        ...action,
        id: `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
      }

      // Store action in database
      const { error } = await supabase.from("admin_actions").insert({
        id: adminAction.id,
        type: adminAction.type,
        target_id: adminAction.targetId,
        target_type: adminAction.targetType,
        performed_by: adminAction.performedBy,
        reason: adminAction.reason,
        notes: adminAction.notes,
        metadata: adminAction.metadata,
        timestamp: adminAction.timestamp,
      })

      if (error) throw error

      // Execute the action
      await this.executeAdminAction(adminAction)

      console.log("[v0] Admin action performed successfully")
      return adminAction
    } catch (error) {
      console.error("[v0] Error performing admin action:", error)
      throw new Error("Failed to perform admin action")
    }
  }

  private async executeAdminAction(action: AdminAction): Promise<void> {
    switch (action.type) {
      case "approve":
        await this.executeApproval(action)
        break
      case "reject":
        await this.executeRejection(action)
        break
      case "request_changes":
        await this.executeChangeRequest(action)
        break
      case "assign_reviewer":
        await this.executeReviewerAssignment(action)
        break
      case "escalate":
        await this.executeEscalation(action)
        break
    }
  }

  private async executeApproval(action: AdminAction): Promise<void> {
    if (action.targetType === "project") {
      // Update project status
      await supabase
        .from("submissions")
        .update({
          status: "approved",
          approved_at: new Date().toISOString(),
          approved_by: action.performedBy,
        })
        .eq("id", action.targetId)

      // Register on blockchain if configured
      try {
        await blockchainService.registerProject({
          externalId: action.targetId,
          title: action.metadata?.title || "Approved Project",
          location: action.metadata?.location || "Unknown",
          areaHectares: action.metadata?.areaHectares || 1.0,
          estimatedCO2: action.metadata?.estimatedCO2 || 10.0,
          ipfsHash: action.metadata?.ipfsHash || "QmDefault",
        })
      } catch (error) {
        console.error("[v0] Blockchain registration failed:", error)
      }
    }
  }

  private async executeRejection(action: AdminAction): Promise<void> {
    if (action.targetType === "project") {
      await supabase
        .from("submissions")
        .update({
          status: "rejected",
          rejected_at: new Date().toISOString(),
          rejected_by: action.performedBy,
          rejection_reason: action.reason,
        })
        .eq("id", action.targetId)
    }
  }

  private async executeChangeRequest(action: AdminAction): Promise<void> {
    if (action.targetType === "project") {
      await supabase
        .from("submissions")
        .update({
          status: "changes_requested",
          change_request_notes: action.notes,
          change_requested_by: action.performedBy,
          change_requested_at: new Date().toISOString(),
        })
        .eq("id", action.targetId)
    }
  }

  private async executeReviewerAssignment(action: AdminAction): Promise<void> {
    if (action.targetType === "project") {
      await supabase
        .from("submissions")
        .update({
          assigned_reviewer: action.metadata?.reviewerId,
          assigned_at: new Date().toISOString(),
        })
        .eq("id", action.targetId)
    }
  }

  private async executeEscalation(action: AdminAction): Promise<void> {
    // Escalation logic - notify senior admins, update priority, etc.
    console.log("[v0] Escalating action:", action)
  }

  async getWorkflowAnalytics(): Promise<any> {
    try {
      const { data: workflows, error } = await supabase.from("project_workflows").select("*")

      if (error) throw error

      const analytics = {
        totalWorkflows: workflows.length,
        statusDistribution: {},
        averageProcessingTime: 0,
        bottlenecks: [],
        complianceRates: {},
      }

      // Calculate status distribution
      workflows.forEach((workflow: any) => {
        analytics.statusDistribution[workflow.status] = (analytics.statusDistribution[workflow.status] || 0) + 1
      })

      return analytics
    } catch (error) {
      console.error("[v0] Error getting workflow analytics:", error)
      return {}
    }
  }
}

export const adminWorkflowService = AdminWorkflowService.getInstance()
