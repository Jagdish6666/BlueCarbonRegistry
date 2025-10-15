"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/AuthContext"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { mlService, type MLProcessingRequest } from "@/services/mlService"
import { Upload, Plane, Clock, Camera, Leaf, CheckCircle, Zap } from "lucide-react"

interface DroneFormData {
  submissionId: string
  surveyDate: string
  pilotName: string
  flightDuration: number
  areaCovered: number
  altitude: number
  weatherConditions: string
  vegetationCoverage: number
  speciesIdentified: string[]
  carbonStockEstimate: number
  gpsCoordinates: Array<{ lat: number; lng: number }>
  soilPH: number[]
  images: File[]
}

export const DroneDataUpload: React.FC = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [submissions, setSubmissions] = useState<any[]>([])
  const [formData, setFormData] = useState<DroneFormData>({
    submissionId: "",
    surveyDate: "",
    pilotName: "",
    flightDuration: 0,
    areaCovered: 0,
    altitude: 0,
    weatherConditions: "",
    vegetationCoverage: 0,
    speciesIdentified: [],
    carbonStockEstimate: 0,
    gpsCoordinates: [],
    soilPH: [],
    images: [],
  })

  React.useEffect(() => {
    fetchUserSubmissions()
  }, [])

  const fetchUserSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from("submissions")
        .select("id, title, location_name, status")
        .eq("user_id", user?.id)
        .in("status", ["approved"])

      if (error) throw error
      setSubmissions(data || [])
    } catch (error) {
      console.error("Error fetching submissions:", error)
    }
  }

  const handleInputChange = (field: keyof DroneFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addSpecies = (species: string) => {
    if (species && !formData.speciesIdentified.includes(species)) {
      setFormData((prev) => ({
        ...prev,
        speciesIdentified: [...prev.speciesIdentified, species],
      }))
    }
  }

  const removeSpecies = (species: string) => {
    setFormData((prev) => ({
      ...prev,
      speciesIdentified: prev.speciesIdentified.filter((s) => s !== species),
    }))
  }

  const addGPSCoordinate = () => {
    const lat = Number.parseFloat((document.getElementById("lat") as HTMLInputElement)?.value || "0")
    const lng = Number.parseFloat((document.getElementById("lng") as HTMLInputElement)?.value || "0")

    if (lat && lng) {
      setFormData((prev) => ({
        ...prev,
        gpsCoordinates: [...prev.gpsCoordinates, { lat, lng }],
      }))
      // Clear inputs
      ;(document.getElementById("lat") as HTMLInputElement).value = ""
      ;(document.getElementById("lng") as HTMLInputElement).value = ""
    }
  }

  const addSoilPH = () => {
    const ph = Number.parseFloat((document.getElementById("soilPH") as HTMLInputElement)?.value || "0")
    if (ph >= 0 && ph <= 14) {
      setFormData((prev) => ({
        ...prev,
        soilPH: [...prev.soilPH, ph],
      }))
      ;(document.getElementById("soilPH") as HTMLInputElement).value = ""
    }
  }

  const handleFileUpload = (files: FileList | null) => {
    if (files) {
      setFormData((prev) => ({
        ...prev,
        images: Array.from(files),
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.submissionId) {
      toast({
        title: "Error",
        description: "Please select a project submission",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      console.log("[v0] Starting enhanced ML processing pipeline")

      // Upload images to storage first (simulated)
      const imageUrls = formData.images.map((file) => `https://example.com/drone-images/${file.name}`)

      // Prepare ML processing request
      const mlRequest: MLProcessingRequest = {
        submissionId: formData.submissionId,
        surveyDate: formData.surveyDate,
        pilotName: formData.pilotName,
        flightData: {
          duration: formData.flightDuration,
          areaCovered: formData.areaCovered,
          altitude: formData.altitude,
          weatherConditions: formData.weatherConditions,
          gpsCoordinates: formData.gpsCoordinates,
        },
        measurements: {
          vegetationCoverage: formData.vegetationCoverage,
          speciesIdentified: formData.speciesIdentified,
          soilPH: formData.soilPH,
          carbonStockEstimate: formData.carbonStockEstimate,
        },
        images: imageUrls,
      }

      // Process with ML pipeline
      const mlResults = await mlService.processDroneImages(mlRequest)
      console.log("[v0] ML processing completed:", mlResults)

      // Validate ML results
      const isValidML = await mlService.validateMLResults(mlResults)
      if (!isValidML) {
        throw new Error("ML processing results failed validation")
      }

      // Process drone data through edge function with ML results
      const { data, error } = await supabase.functions.invoke("drone-data-processor", {
        body: {
          ...mlRequest,
          mlResults: mlResults,
          processingMethod: "ML_enhanced",
        },
      })

      if (error) throw error

      // Generate ML report
      const mlReport = await mlService.generateMLReport(mlResults)
      console.log("[v0] Generated ML report:", mlReport)

      toast({
        title: "Success",
        description: `ML-enhanced drone survey processed successfully. Blockchain hash: ${data.blockchainHash?.slice(0, 20)}...`,
        duration: 5000,
      })

      // Reset form
      setFormData({
        submissionId: "",
        surveyDate: "",
        pilotName: "",
        flightDuration: 0,
        areaCovered: 0,
        altitude: 0,
        weatherConditions: "",
        vegetationCoverage: 0,
        speciesIdentified: [],
        carbonStockEstimate: 0,
        gpsCoordinates: [],
        soilPH: [],
        images: [],
      })
      setCurrentStep(1)
    } catch (error) {
      console.error("[v0] Error in ML-enhanced processing:", error)
      toast({
        title: "Error",
        description: "Failed to process drone survey data with ML pipeline",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="submission">Project Submission</Label>
              <Select value={formData.submissionId} onValueChange={(value) => handleInputChange("submissionId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a project submission" />
                </SelectTrigger>
                <SelectContent>
                  {submissions.map((submission) => (
                    <SelectItem key={submission.id} value={submission.id}>
                      {submission.title} - {submission.location_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="surveyDate">Survey Date</Label>
                <Input
                  id="surveyDate"
                  type="date"
                  value={formData.surveyDate}
                  onChange={(e) => handleInputChange("surveyDate", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="pilotName">Pilot Name</Label>
                <Input
                  id="pilotName"
                  value={formData.pilotName}
                  onChange={(e) => handleInputChange("pilotName", e.target.value)}
                  placeholder="Enter pilot name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="flightDuration">Flight Duration (minutes)</Label>
                <Input
                  id="flightDuration"
                  type="number"
                  value={formData.flightDuration}
                  onChange={(e) => handleInputChange("flightDuration", Number.parseInt(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="areaCovered">Area Covered (hectares)</Label>
                <Input
                  id="areaCovered"
                  type="number"
                  step="0.01"
                  value={formData.areaCovered}
                  onChange={(e) => handleInputChange("areaCovered", Number.parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="altitude">Flight Altitude (meters)</Label>
                <Input
                  id="altitude"
                  type="number"
                  value={formData.altitude}
                  onChange={(e) => handleInputChange("altitude", Number.parseInt(e.target.value))}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="weatherConditions">Weather Conditions</Label>
              <Textarea
                id="weatherConditions"
                value={formData.weatherConditions}
                onChange={(e) => handleInputChange("weatherConditions", e.target.value)}
                placeholder="Describe weather conditions during the survey"
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="vegetationCoverage">Vegetation Coverage (%)</Label>
              <Input
                id="vegetationCoverage"
                type="number"
                min="0"
                max="100"
                value={formData.vegetationCoverage}
                onChange={(e) => handleInputChange("vegetationCoverage", Number.parseFloat(e.target.value))}
              />
            </div>

            <div>
              <Label>Species Identified</Label>
              <div className="flex space-x-2 mb-2">
                <Input
                  id="newSpecies"
                  placeholder="Enter species name"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      addSpecies((e.target as HTMLInputElement).value)
                      ;(e.target as HTMLInputElement).value = ""
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => {
                    const input = document.getElementById("newSpecies") as HTMLInputElement
                    addSpecies(input.value)
                    input.value = ""
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.speciesIdentified.map((species, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => removeSpecies(species)}
                  >
                    {species} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="carbonStockEstimate">Carbon Stock Estimate (tons CO₂)</Label>
              <Input
                id="carbonStockEstimate"
                type="number"
                step="0.01"
                value={formData.carbonStockEstimate}
                onChange={(e) => handleInputChange("carbonStockEstimate", Number.parseFloat(e.target.value))}
              />
            </div>

            <div>
              <Label>GPS Coordinates</Label>
              <div className="flex space-x-2 mb-2">
                <Input id="lat" placeholder="Latitude" type="number" step="any" />
                <Input id="lng" placeholder="Longitude" type="number" step="any" />
                <Button type="button" onClick={addGPSCoordinate}>
                  Add Point
                </Button>
              </div>
              <div className="text-sm text-muted-foreground">GPS Points: {formData.gpsCoordinates.length}</div>
            </div>

            <div>
              <Label>Soil pH Measurements</Label>
              <div className="flex space-x-2 mb-2">
                <Input id="soilPH" placeholder="pH value (0-14)" type="number" step="0.1" min="0" max="14" />
                <Button type="button" onClick={addSoilPH}>
                  Add pH
                </Button>
              </div>
              <div className="text-sm text-muted-foreground">pH Values: {formData.soilPH.join(", ")}</div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="droneImages">Drone Survey Images</Label>
              <Input
                id="droneImages"
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Upload aerial photos and survey images from the drone flight
              </p>
            </div>

            {formData.images.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Selected Images ({formData.images.length})</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {formData.images.map((file, index) => (
                    <div key={index} className="border rounded-lg p-2 text-center">
                      <Camera className="w-8 h-8 mx-auto mb-1 text-muted-foreground" />
                      <p className="text-xs truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-accent/50 rounded-lg p-4">
              <h4 className="font-medium mb-2 flex items-center">
                <Zap className="w-4 h-4 mr-2 text-primary" />
                Blockchain Integration
              </h4>
              <p className="text-sm text-muted-foreground">
                Your drone survey data will be processed and registered on the blockchain for immutable verification.
                This ensures compliance with SIH requirements for transparent and tamper-proof MRV records.
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Drone Survey Data Upload</h1>
          <p className="text-muted-foreground mt-1">Upload field data from drone surveys for blockchain verification</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Plane className="w-3 h-3" />
            <span>Field Data Integration</span>
          </Badge>
        </div>
      </div>

      {/* Steps Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div
              className={`flex items-center space-x-2 ${currentStep >= 1 ? "text-primary" : "text-muted-foreground"}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                1
              </div>
              <span className="text-sm font-medium">Flight Details</span>
            </div>
            <div className="flex-1 h-px bg-border mx-4"></div>
            <div
              className={`flex items-center space-x-2 ${currentStep >= 2 ? "text-primary" : "text-muted-foreground"}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                2
              </div>
              <span className="text-sm font-medium">Survey Data</span>
            </div>
            <div className="flex-1 h-px bg-border mx-4"></div>
            <div
              className={`flex items-center space-x-2 ${currentStep >= 3 ? "text-primary" : "text-muted-foreground"}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 3 ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                3
              </div>
              <span className="text-sm font-medium">Images & Submit</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {currentStep === 1 && <Clock className="w-5 h-5 text-primary" />}
              {currentStep === 2 && <Leaf className="w-5 h-5 text-success" />}
              {currentStep === 3 && <Camera className="w-5 h-5 text-warning" />}
              <span>
                {currentStep === 1 && "Flight Information"}
                {currentStep === 2 && "Environmental Measurements"}
                {currentStep === 3 && "Images and Submission"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {renderStepContent()}

            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
              >
                Previous
              </Button>

              <div className="flex items-center space-x-2">
                {currentStep < 3 ? (
                  <Button
                    type="button"
                    onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isSubmitting || !formData.submissionId}
                    className="bg-success hover:bg-success/90 text-success-foreground"
                  >
                    {isSubmitting ? (
                      <>
                        <Upload className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Submit Survey Data
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}

export default DroneDataUpload
