"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import {
  Camera,
  MapPin,
  Thermometer,
  Droplets,
  Leaf,
  Fish,
  Upload,
  Save,
  Smartphone,
  Compass,
  Clock,
  CheckCircle,
  AlertTriangle,
  Plus,
  Minus,
  RotateCcw,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface FieldObservation {
  id: string
  timestamp: string
  location: {
    latitude: number
    longitude: number
    accuracy?: number
  }
  weather: {
    temperature?: number
    humidity?: number
    windSpeed?: number
    conditions: string
  }
  waterQuality: {
    ph?: number
    salinity?: number
    turbidity?: number
    temperature?: number
  }
  vegetation: {
    coverage: number
    species: string[]
    health: "excellent" | "good" | "fair" | "poor"
    notes: string
  }
  wildlife: {
    species: string[]
    count: number
    behavior: string
    notes: string
  }
  photos: File[]
  notes: string
  submittedBy: string
  projectId?: string
}

interface GeolocationData {
  latitude: number
  longitude: number
  accuracy: number
  timestamp: number
}

export const MobileDataCollection: React.FC = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [currentTab, setCurrentTab] = useState("location")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [location, setLocation] = useState<GeolocationData | null>(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [projects, setProjects] = useState<any[]>([])

  const [observation, setObservation] = useState<Partial<FieldObservation>>({
    timestamp: new Date().toISOString(),
    weather: {
      conditions: "",
    },
    waterQuality: {},
    vegetation: {
      coverage: 0,
      species: [],
      health: "good",
      notes: "",
    },
    wildlife: {
      species: [],
      count: 0,
      behavior: "",
      notes: "",
    },
    photos: [],
    notes: "",
    submittedBy: user?.id || "",
  })

  useEffect(() => {
    fetchProjects()
    getCurrentLocation()
  }, [])

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from("submissions")
        .select("id, title, location_name, status")
        .eq("user_id", user?.id)
        .in("status", ["approved", "active"])

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error("[v0] Error fetching projects:", error)
    }
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location Not Available",
        description: "Geolocation is not supported by this browser",
        variant: "destructive",
      })
      return
    }

    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData: GeolocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        }
        setLocation(locationData)
        setObservation((prev) => ({
          ...prev,
          location: {
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            accuracy: locationData.accuracy,
          },
        }))
        setLocationLoading(false)
        console.log("[v0] Location acquired:", locationData)
      },
      (error) => {
        console.error("[v0] Error getting location:", error)
        toast({
          title: "Location Error",
          description: "Unable to get current location. Please enable location services.",
          variant: "destructive",
        })
        setLocationLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    )
  }

  const handlePhotoCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      const newPhotos = Array.from(files)
      setObservation((prev) => ({
        ...prev,
        photos: [...(prev.photos || []), ...newPhotos],
      }))
      console.log("[v0] Photos captured:", newPhotos.length)
    }
  }

  const removePhoto = (index: number) => {
    setObservation((prev) => ({
      ...prev,
      photos: prev.photos?.filter((_, i) => i !== index) || [],
    }))
  }

  const addSpecies = (type: "vegetation" | "wildlife", species: string) => {
    if (!species.trim()) return

    setObservation((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        species: [...(prev[type]?.species || []), species.trim()],
      },
    }))
  }

  const removeSpecies = (type: "vegetation" | "wildlife", index: number) => {
    setObservation((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        species: prev[type]?.species?.filter((_, i) => i !== index) || [],
      },
    }))
  }

  const submitObservation = async () => {
    if (!observation.location) {
      toast({
        title: "Location Required",
        description: "Please capture your current location first",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      console.log("[v0] Submitting field observation")

      // Upload photos first (simulated)
      const photoUrls = observation.photos?.map((photo) => `https://example.com/field-photos/${photo.name}`) || []

      // Submit observation to database
      const { error } = await supabase.from("field_observations").insert({
        timestamp: observation.timestamp,
        location: observation.location,
        weather_data: observation.weather,
        water_quality_data: observation.waterQuality,
        vegetation_data: observation.vegetation,
        wildlife_data: observation.wildlife,
        photo_urls: photoUrls,
        notes: observation.notes,
        submitted_by: user?.id,
        project_id: observation.projectId,
      })

      if (error) throw error

      toast({
        title: "Success",
        description: "Field observation submitted successfully",
      })

      // Reset form
      setObservation({
        timestamp: new Date().toISOString(),
        weather: { conditions: "" },
        waterQuality: {},
        vegetation: {
          coverage: 0,
          species: [],
          health: "good",
          notes: "",
        },
        wildlife: {
          species: [],
          count: 0,
          behavior: "",
          notes: "",
        },
        photos: [],
        notes: "",
        submittedBy: user?.id || "",
      })
      setCurrentTab("location")
    } catch (error) {
      console.error("[v0] Error submitting observation:", error)
      toast({
        title: "Error",
        description: "Failed to submit field observation",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const saveDraft = async () => {
    try {
      const draftKey = `field_observation_draft_${Date.now()}`
      localStorage.setItem(draftKey, JSON.stringify(observation))
      toast({
        title: "Draft Saved",
        description: "Your observation has been saved locally",
      })
    } catch (error) {
      console.error("[v0] Error saving draft:", error)
      toast({
        title: "Error",
        description: "Failed to save draft",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 pb-20">
      {/* Mobile Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b mb-4 -mx-4 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Smartphone className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-semibold">Field Data Collection</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={saveDraft}>
              <Save className="w-4 h-4" />
            </Button>
            <Badge variant="outline" className="text-xs">
              {location ? "GPS Active" : "No GPS"}
            </Badge>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
          <span>Progress</span>
          <span>
            {currentTab === "location"
              ? "1"
              : currentTab === "environment"
                ? "2"
                : currentTab === "biology"
                  ? "3"
                  : "4"}{" "}
            of 4
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{
              width: `${
                currentTab === "location" ? 25 : currentTab === "environment" ? 50 : currentTab === "biology" ? 75 : 100
              }%`,
            }}
          ></div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 h-auto p-1">
          <TabsTrigger value="location" className="flex flex-col items-center py-2 text-xs">
            <MapPin className="w-4 h-4 mb-1" />
            Location
          </TabsTrigger>
          <TabsTrigger value="environment" className="flex flex-col items-center py-2 text-xs">
            <Thermometer className="w-4 h-4 mb-1" />
            Environment
          </TabsTrigger>
          <TabsTrigger value="biology" className="flex flex-col items-center py-2 text-xs">
            <Leaf className="w-4 h-4 mb-1" />
            Biology
          </TabsTrigger>
          <TabsTrigger value="submit" className="flex flex-col items-center py-2 text-xs">
            <Upload className="w-4 h-4 mb-1" />
            Submit
          </TabsTrigger>
        </TabsList>

        <TabsContent value="location" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="w-5 h-5" />
                <span>Location & Project</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Project Selection */}
              <div>
                <Label>Associated Project (Optional)</Label>
                <Select
                  value={observation.projectId}
                  onValueChange={(value) => setObservation((prev) => ({ ...prev, projectId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.title} - {project.location_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* GPS Location */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>GPS Coordinates</Label>
                  <Button size="sm" variant="outline" onClick={getCurrentLocation} disabled={locationLoading}>
                    {locationLoading ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />}
                  </Button>
                </div>

                {location ? (
                  <div className="bg-muted rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Latitude:</span>
                      <span className="font-mono">{location.latitude.toFixed(6)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Longitude:</span>
                      <span className="font-mono">{location.longitude.toFixed(6)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Accuracy:</span>
                      <span className="font-mono">{location.accuracy.toFixed(0)}m</span>
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-success">
                      <CheckCircle className="w-3 h-3" />
                      <span>Location captured</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <AlertTriangle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No location data</p>
                    <p className="text-xs text-muted-foreground">Tap the compass button to get GPS coordinates</p>
                  </div>
                )}
              </div>

              {/* Timestamp */}
              <div>
                <Label>Observation Time</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{new Date(observation.timestamp || "").toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="environment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Thermometer className="w-5 h-5" />
                <span>Environmental Conditions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Weather Conditions */}
              <div>
                <Label>Weather Conditions</Label>
                <Select
                  value={observation.weather?.conditions}
                  onValueChange={(value) =>
                    setObservation((prev) => ({
                      ...prev,
                      weather: { ...prev.weather, conditions: value },
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select weather conditions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sunny">Sunny</SelectItem>
                    <SelectItem value="partly_cloudy">Partly Cloudy</SelectItem>
                    <SelectItem value="cloudy">Cloudy</SelectItem>
                    <SelectItem value="overcast">Overcast</SelectItem>
                    <SelectItem value="light_rain">Light Rain</SelectItem>
                    <SelectItem value="heavy_rain">Heavy Rain</SelectItem>
                    <SelectItem value="windy">Windy</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Temperature */}
              <div>
                <Label>Air Temperature (°C)</Label>
                <Input
                  type="number"
                  placeholder="25"
                  value={observation.weather?.temperature || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      weather: { ...prev.weather, temperature: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>

              {/* Humidity */}
              <div>
                <Label>Humidity (%)</Label>
                <Input
                  type="number"
                  placeholder="65"
                  min="0"
                  max="100"
                  value={observation.weather?.humidity || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      weather: { ...prev.weather, humidity: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>

              {/* Wind Speed */}
              <div>
                <Label>Wind Speed (km/h)</Label>
                <Input
                  type="number"
                  placeholder="10"
                  value={observation.weather?.windSpeed || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      weather: { ...prev.weather, windSpeed: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Droplets className="w-5 h-5" />
                <span>Water Quality</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Water pH */}
              <div>
                <Label>pH Level</Label>
                <Input
                  type="number"
                  placeholder="7.5"
                  step="0.1"
                  min="0"
                  max="14"
                  value={observation.waterQuality?.ph || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      waterQuality: { ...prev.waterQuality, ph: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>

              {/* Salinity */}
              <div>
                <Label>Salinity (ppt)</Label>
                <Input
                  type="number"
                  placeholder="35"
                  value={observation.waterQuality?.salinity || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      waterQuality: { ...prev.waterQuality, salinity: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>

              {/* Water Temperature */}
              <div>
                <Label>Water Temperature (°C)</Label>
                <Input
                  type="number"
                  placeholder="28"
                  value={observation.waterQuality?.temperature || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      waterQuality: { ...prev.waterQuality, temperature: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>

              {/* Turbidity */}
              <div>
                <Label>Turbidity (NTU)</Label>
                <Input
                  type="number"
                  placeholder="5"
                  value={observation.waterQuality?.turbidity || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      waterQuality: { ...prev.waterQuality, turbidity: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="biology" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Leaf className="w-5 h-5" />
                <span>Vegetation</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Vegetation Coverage */}
              <div>
                <Label>Vegetation Coverage (%)</Label>
                <Input
                  type="number"
                  placeholder="75"
                  min="0"
                  max="100"
                  value={observation.vegetation?.coverage || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      vegetation: { ...prev.vegetation, coverage: Number.parseFloat(e.target.value) },
                    }))
                  }
                />
              </div>

              {/* Vegetation Health */}
              <div>
                <Label>Overall Health</Label>
                <Select
                  value={observation.vegetation?.health}
                  onValueChange={(value: "excellent" | "good" | "fair" | "poor") =>
                    setObservation((prev) => ({
                      ...prev,
                      vegetation: { ...prev.vegetation, health: value },
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="fair">Fair</SelectItem>
                    <SelectItem value="poor">Poor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Species List */}
              <div>
                <Label>Plant Species Observed</Label>
                <div className="flex space-x-2 mb-2">
                  <Input
                    id="vegSpecies"
                    placeholder="Enter species name"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        addSpecies("vegetation", (e.target as HTMLInputElement).value)
                        ;(e.target as HTMLInputElement).value = ""
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const input = document.getElementById("vegSpecies") as HTMLInputElement
                      addSpecies("vegetation", input.value)
                      input.value = ""
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {observation.vegetation?.species?.map((species, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer">
                      {species}
                      <button
                        onClick={() => removeSpecies("vegetation", index)}
                        className="ml-1 hover:text-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Vegetation Notes */}
              <div>
                <Label>Vegetation Notes</Label>
                <Textarea
                  placeholder="Additional observations about vegetation..."
                  value={observation.vegetation?.notes || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      vegetation: { ...prev.vegetation, notes: e.target.value },
                    }))
                  }
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Fish className="w-5 h-5" />
                <span>Wildlife</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Wildlife Count */}
              <div>
                <Label>Total Wildlife Count</Label>
                <Input
                  type="number"
                  placeholder="0"
                  min="0"
                  value={observation.wildlife?.count || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      wildlife: { ...prev.wildlife, count: Number.parseInt(e.target.value) },
                    }))
                  }
                />
              </div>

              {/* Wildlife Species */}
              <div>
                <Label>Wildlife Species Observed</Label>
                <div className="flex space-x-2 mb-2">
                  <Input
                    id="wildlifeSpecies"
                    placeholder="Enter species name"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        addSpecies("wildlife", (e.target as HTMLInputElement).value)
                        ;(e.target as HTMLInputElement).value = ""
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const input = document.getElementById("wildlifeSpecies") as HTMLInputElement
                      addSpecies("wildlife", input.value)
                      input.value = ""
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {observation.wildlife?.species?.map((species, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer">
                      {species}
                      <button onClick={() => removeSpecies("wildlife", index)} className="ml-1 hover:text-destructive">
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Wildlife Behavior */}
              <div>
                <Label>Behavior Observed</Label>
                <Input
                  placeholder="Feeding, nesting, migrating..."
                  value={observation.wildlife?.behavior || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      wildlife: { ...prev.wildlife, behavior: e.target.value },
                    }))
                  }
                />
              </div>

              {/* Wildlife Notes */}
              <div>
                <Label>Wildlife Notes</Label>
                <Textarea
                  placeholder="Additional observations about wildlife..."
                  value={observation.wildlife?.notes || ""}
                  onChange={(e) =>
                    setObservation((prev) => ({
                      ...prev,
                      wildlife: { ...prev.wildlife, notes: e.target.value },
                    }))
                  }
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Camera className="w-5 h-5" />
                <span>Photos & Documentation</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Photo Capture */}
              <div>
                <Label>Field Photos</Label>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoCapture}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Capture photos of the observation site, vegetation, and wildlife
                </p>
              </div>

              {/* Photo Preview */}
              {observation.photos && observation.photos.length > 0 && (
                <div>
                  <Label>Captured Photos ({observation.photos.length})</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {observation.photos.map((photo, index) => (
                      <div key={index} className="relative border rounded-lg p-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Camera className="w-4 h-4 text-muted-foreground" />
                            <span className="text-xs truncate">{photo.name}</span>
                          </div>
                          <Button size="sm" variant="ghost" onClick={() => removePhoto(index)}>
                            <Minus className="w-3 h-3" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">{(photo.size / 1024 / 1024).toFixed(1)} MB</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* General Notes */}
              <div>
                <Label>General Notes</Label>
                <Textarea
                  placeholder="Additional observations, concerns, or recommendations..."
                  value={observation.notes || ""}
                  onChange={(e) => setObservation((prev) => ({ ...prev, notes: e.target.value }))}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle>Observation Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Location:</span>
                  <p className="font-medium">
                    {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : "Not captured"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Weather:</span>
                  <p className="font-medium">{observation.weather?.conditions || "Not specified"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Vegetation:</span>
                  <p className="font-medium">{observation.vegetation?.coverage || 0}% coverage</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Wildlife:</span>
                  <p className="font-medium">{observation.wildlife?.count || 0} individuals</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Photos:</span>
                  <p className="font-medium">{observation.photos?.length || 0} captured</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Project:</span>
                  <p className="font-medium">
                    {observation.projectId
                      ? projects.find((p) => p.id === observation.projectId)?.title || "Unknown"
                      : "Independent"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="space-y-2">
            <Button onClick={submitObservation} disabled={isSubmitting || !location} className="w-full h-12 text-base">
              {isSubmitting ? (
                <>
                  <Upload className="w-4 h-4 mr-2 animate-pulse" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Submit Field Observation
                </>
              )}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Data will be uploaded when internet connection is available
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Navigation Buttons */}
      <div className="fixed bottom-4 left-4 right-4 flex justify-between bg-background/95 backdrop-blur-sm border rounded-lg p-2">
        <Button
          variant="outline"
          onClick={() => {
            const tabs = ["location", "environment", "biology", "submit"]
            const currentIndex = tabs.indexOf(currentTab)
            if (currentIndex > 0) setCurrentTab(tabs[currentIndex - 1])
          }}
          disabled={currentTab === "location"}
        >
          Previous
        </Button>
        <Button
          onClick={() => {
            const tabs = ["location", "environment", "biology", "submit"]
            const currentIndex = tabs.indexOf(currentTab)
            if (currentIndex < tabs.length - 1) setCurrentTab(tabs[currentIndex + 1])
          }}
          disabled={currentTab === "submit"}
        >
          Next
        </Button>
      </div>
    </div>
  )
}

export default MobileDataCollection
