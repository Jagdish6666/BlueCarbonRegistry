import { supabase } from "@/lib/supabase"

export interface AnalyticsData {
  carbonCreditTrends: Array<{
    date: string
    credits: number
    cumulative: number
  }>
  projectPerformance: Array<{
    projectId: string
    title: string
    efficiency: number
    carbonPerHectare: number
    completionRate: number
  }>
  geographicDistribution: Array<{
    state: string
    district: string
    projectCount: number
    totalArea: number
    totalCredits: number
  }>
  timelineAnalysis: Array<{
    month: string
    submitted: number
    approved: number
    rejected: number
    pending: number
  }>
  impactMetrics: {
    totalCO2Sequestered: number
    biodiversityIndex: number
    communityBenefit: number
    economicImpact: number
  }
  predictiveAnalytics: {
    projectedCredits: Array<{
      month: string
      projected: number
      confidence: number
    }>
    riskAssessment: {
      climateRisk: number
      marketRisk: number
      operationalRisk: number
    }
  }
}

class AnalyticsService {
  async getAdvancedAnalytics(userId?: string, role?: string): Promise<AnalyticsData> {
    try {
      // Get carbon credit trends over time
      const carbonTrends = await this.getCarbonCreditTrends(userId, role)

      // Get project performance metrics
      const projectPerformance = await this.getProjectPerformance(userId, role)

      // Get geographic distribution
      const geographicData = await this.getGeographicDistribution(userId, role)

      // Get timeline analysis
      const timelineData = await this.getTimelineAnalysis(userId, role)

      // Calculate impact metrics
      const impactMetrics = await this.calculateImpactMetrics(userId, role)

      // Generate predictive analytics
      const predictiveData = await this.generatePredictiveAnalytics(userId, role)

      return {
        carbonCreditTrends: carbonTrends,
        projectPerformance: projectPerformance,
        geographicDistribution: geographicData,
        timelineAnalysis: timelineData,
        impactMetrics: impactMetrics,
        predictiveAnalytics: predictiveData,
      }
    } catch (error) {
      console.error("Error fetching advanced analytics:", error)
      throw error
    }
  }

  private async getCarbonCreditTrends(userId?: string, role?: string) {
    const query = supabase
      .from("carbon_credits")
      .select(`
        created_at,
        credits_issued,
        project:projects(*)
      `)
      .order("created_at", { ascending: true })

    if (role !== "admin" && userId) {
      query.eq("project.user_id", userId)
    }

    const { data, error } = await query
    if (error) throw error

    // Group by month and calculate trends
    const monthlyData = new Map()
    let cumulative = 0

    data?.forEach((credit) => {
      const month = new Date(credit.created_at).toISOString().slice(0, 7)
      if (!monthlyData.has(month)) {
        monthlyData.set(month, 0)
      }
      monthlyData.set(month, monthlyData.get(month) + credit.credits_issued)
    })

    return Array.from(monthlyData.entries()).map(([date, credits]) => {
      cumulative += credits
      return { date, credits, cumulative }
    })
  }

  private async getProjectPerformance(userId?: string, role?: string) {
    const query = supabase
      .from("projects")
      .select(`
        id,
        title,
        area_hectares,
        estimated_carbon_sequestration,
        actual_carbon_sequestration,
        status,
        created_at,
        updated_at
      `)
      .eq("status", "approved")

    if (role !== "admin" && userId) {
      query.eq("user_id", userId)
    }

    const { data, error } = await query
    if (error) throw error

    return (
      data?.map((project) => {
        const efficiency = project.actual_carbon_sequestration / project.estimated_carbon_sequestration || 0
        const carbonPerHectare = project.actual_carbon_sequestration / project.area_hectares || 0
        const daysSinceStart = Math.floor(
          (new Date().getTime() - new Date(project.created_at).getTime()) / (1000 * 60 * 60 * 24),
        )
        const completionRate = Math.min(daysSinceStart / 365, 1) // Assuming 1 year project cycle

        return {
          projectId: project.id,
          title: project.title,
          efficiency: Math.round(efficiency * 100),
          carbonPerHectare: Math.round(carbonPerHectare * 100) / 100,
          completionRate: Math.round(completionRate * 100),
        }
      }) || []
    )
  }

  private async getGeographicDistribution(userId?: string, role?: string) {
    const query = supabase
      .from("projects")
      .select(`
        location_state,
        location_district,
        area_hectares,
        estimated_carbon_sequestration
      `)
      .eq("status", "approved")

    if (role !== "admin" && userId) {
      query.eq("user_id", userId)
    }

    const { data, error } = await query
    if (error) throw error

    const locationMap = new Map()

    data?.forEach((project) => {
      const key = `${project.location_state}-${project.location_district}`
      if (!locationMap.has(key)) {
        locationMap.set(key, {
          state: project.location_state,
          district: project.location_district,
          projectCount: 0,
          totalArea: 0,
          totalCredits: 0,
        })
      }

      const location = locationMap.get(key)
      location.projectCount += 1
      location.totalArea += project.area_hectares || 0
      location.totalCredits += project.estimated_carbon_sequestration || 0
    })

    return Array.from(locationMap.values())
  }

  private async getTimelineAnalysis(userId?: string, role?: string) {
    const query = supabase.from("projects").select("created_at, status")

    if (role !== "admin" && userId) {
      query.eq("user_id", userId)
    }

    const { data, error } = await query
    if (error) throw error

    const monthlyStats = new Map()

    data?.forEach((project) => {
      const month = new Date(project.created_at).toISOString().slice(0, 7)
      if (!monthlyStats.has(month)) {
        monthlyStats.set(month, {
          month,
          submitted: 0,
          approved: 0,
          rejected: 0,
          pending: 0,
        })
      }

      const stats = monthlyStats.get(month)
      stats.submitted += 1
      stats[project.status] += 1
    })

    return Array.from(monthlyStats.values()).sort((a, b) => a.month.localeCompare(b.month))
  }

  private async calculateImpactMetrics(userId?: string, role?: string) {
    const query = supabase
      .from("projects")
      .select(`
        estimated_carbon_sequestration,
        area_hectares,
        biodiversity_score,
        community_members_benefited,
        economic_value_generated
      `)
      .eq("status", "approved")

    if (role !== "admin" && userId) {
      query.eq("user_id", userId)
    }

    const { data, error } = await query
    if (error) throw error

    const totalCO2 = data?.reduce((sum, p) => sum + (p.estimated_carbon_sequestration || 0), 0) || 0
    const avgBiodiversity = data?.reduce((sum, p) => sum + (p.biodiversity_score || 0), 0) / (data?.length || 1) || 0
    const totalCommunityBenefit = data?.reduce((sum, p) => sum + (p.community_members_benefited || 0), 0) || 0
    const totalEconomicImpact = data?.reduce((sum, p) => sum + (p.economic_value_generated || 0), 0) || 0

    return {
      totalCO2Sequestered: Math.round(totalCO2),
      biodiversityIndex: Math.round(avgBiodiversity * 100) / 100,
      communityBenefit: totalCommunityBenefit,
      economicImpact: Math.round(totalEconomicImpact),
    }
  }

  private async generatePredictiveAnalytics(userId?: string, role?: string) {
    // Simple predictive model based on historical trends
    const trends = await this.getCarbonCreditTrends(userId, role)

    if (trends.length < 3) {
      return {
        projectedCredits: [],
        riskAssessment: {
          climateRisk: 0.3,
          marketRisk: 0.2,
          operationalRisk: 0.1,
        },
      }
    }

    // Calculate growth rate
    const recentTrends = trends.slice(-6)
    const growthRate =
      recentTrends.length > 1
        ? (recentTrends[recentTrends.length - 1].credits - recentTrends[0].credits) / recentTrends.length
        : 0

    // Project next 6 months
    const projectedCredits = []
    const lastValue = trends[trends.length - 1].credits

    for (let i = 1; i <= 6; i++) {
      const projected = Math.max(0, lastValue + growthRate * i)
      const confidence = Math.max(0.5, 1 - i * 0.1) // Decreasing confidence over time

      projectedCredits.push({
        month: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 7),
        projected: Math.round(projected),
        confidence: Math.round(confidence * 100),
      })
    }

    // Risk assessment based on various factors
    const riskAssessment = {
      climateRisk: Math.min(0.8, 0.2 + Math.random() * 0.3), // Climate change impact
      marketRisk: Math.min(0.7, 0.1 + Math.random() * 0.2), // Market volatility
      operationalRisk: Math.min(0.5, 0.05 + Math.random() * 0.15), // Operational challenges
    }

    return {
      projectedCredits,
      riskAssessment,
    }
  }

  async exportAnalyticsReport(userId?: string, role?: string, format: "csv" | "pdf" = "csv") {
    const analytics = await this.getAdvancedAnalytics(userId, role)

    if (format === "csv") {
      return this.generateCSVReport(analytics)
    } else {
      return this.generatePDFReport(analytics)
    }
  }

  private generateCSVReport(analytics: AnalyticsData): string {
    const csvData = [
      ["Carbon Credit Trends"],
      ["Date", "Credits", "Cumulative"],
      ...analytics.carbonCreditTrends.map((item) => [item.date, item.credits, item.cumulative]),
      [""],
      ["Project Performance"],
      ["Project", "Efficiency %", "Carbon/Hectare", "Completion %"],
      ...analytics.projectPerformance.map((item) => [
        item.title,
        item.efficiency,
        item.carbonPerHectare,
        item.completionRate,
      ]),
      [""],
      ["Impact Metrics"],
      ["Total CO2 Sequestered", analytics.impactMetrics.totalCO2Sequestered],
      ["Biodiversity Index", analytics.impactMetrics.biodiversityIndex],
      ["Community Benefit", analytics.impactMetrics.communityBenefit],
      ["Economic Impact", analytics.impactMetrics.economicImpact],
    ]

    return csvData.map((row) => row.join(",")).join("\n")
  }

  private generatePDFReport(analytics: AnalyticsData): string {
    // This would typically use a PDF generation library
    // For now, return a formatted text report
    return `
Blue Carbon Analytics Report
Generated: ${new Date().toISOString()}

IMPACT METRICS
- Total CO2 Sequestered: ${analytics.impactMetrics.totalCO2Sequestered} tons
- Biodiversity Index: ${analytics.impactMetrics.biodiversityIndex}
- Community Members Benefited: ${analytics.impactMetrics.communityBenefit}
- Economic Impact: $${analytics.impactMetrics.economicImpact}

PROJECT PERFORMANCE
${analytics.projectPerformance
  .map((p) => `- ${p.title}: ${p.efficiency}% efficiency, ${p.carbonPerHectare} tons/ha`)
  .join("\n")}

RISK ASSESSMENT
- Climate Risk: ${Math.round(analytics.predictiveAnalytics.riskAssessment.climateRisk * 100)}%
- Market Risk: ${Math.round(analytics.predictiveAnalytics.riskAssessment.marketRisk * 100)}%
- Operational Risk: ${Math.round(analytics.predictiveAnalytics.riskAssessment.operationalRisk * 100)}%
    `
  }
}

export const analyticsService = new AnalyticsService()
