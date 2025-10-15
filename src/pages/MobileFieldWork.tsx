"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/AuthContext"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import MobileDataCollection from "@/components/MobileDataCollection"
import {
  Smartphone,
  MapPin,
  Camera,
  Upload,
  Download,
  Wifi,
  WifiOff,
  Battery,
  Clock,
  CheckCircle,
  AlertTriangle,
  Leaf,
  Thermometer,
} from "lucide-react"

interface FieldSession {
  id: string
  startTime: string
  endTime?: string
  location: string
  observationsCount: number
  photosCount: number
  status: "active" | "completed" | "synced"
  syncedAt?: string
}

interface SyncStatus {
  isOnline: boolean
  pendingUploads: number
  lastSync?: string
  batteryLevel?: number
  signalStrength?: number
}

export const MobileFieldWork: React.FC = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [currentView, setCurrentView] = useState<"dashboard" | "collect">("dashboard")
  const [fieldSessions, setFieldSessions] = useState<FieldSession[]>([])
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isOnline: navigator.onLine,
    pendingUploads: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFieldSessions()
    setupNetworkMonitoring()
    checkBatteryStatus()
  }, [])

  const fetchFieldSessions = async () => {
    try {
      const { data, error } = await supabase
        .from("field_sessions")
        .select("*")
        .eq("user_id", user?.id)
        .order("start_time", { ascending: false })
        .limit(10)

      if (error) throw error
      setFieldSessions(data || [])
    } catch (error) {
      console.error("[v0] Error fetching field sessions:", error)
    } finally {
      setLoading(false)
    }
  }

  const setupNetworkMonitoring = () => {
    const updateOnlineStatus = () => {
      setSyncStatus((prev) => ({ ...prev, isOnline: navigator.onLine }))
    }

    window.addEventListener("online", updateOnlineStatus)
    window.addEventListener("offline", updateOnlineStatus)

    return () => {
      window.removeEventListener("online", updateOnlineStatus)
      window.removeEventListener("offline", updateOnlineStatus)
    }
  }

  const checkBatteryStatus = async () => {
    if ("getBattery" in navigator) {
      try {
        const battery = await (navigator as any).getBattery()
        setSyncStatus((prev) => ({
          ...prev,
          batteryLevel: Math.round(battery.level * 100),
        }))
      } catch (error) {
        console.log("[v0] Battery API not available")
      }
    }
  }

  const startFieldSession = async () => {
    try {
      const sessionId = `session_${Date.now()}`
      const newSession: FieldSession = {
        id: sessionId,
        startTime: new Date().toISOString(),
        location: "Current Location",
        observationsCount: 0,
        photosCount: 0,
        status: "active",
      }

      // Store locally first
      const sessions = JSON.parse(localStorage.getItem("fieldSessions") || "[]")
      sessions.unshift(newSession)
      localStorage.setItem("fieldSessions", JSON.stringify(sessions))

      setFieldSessions((prev) => [newSession, ...prev])
      setCurrentView("collect")

      toast({
        title: "Field Session Started",
        description: "You can now begin collecting data",
      })
    } catch (error) {
      console.error("[v0] Error starting field session:", error)
      toast({
        title: "Error",
        description: "Failed to start field session",
        variant: "destructive",
      })
    }
  }

  const syncPendingData = async () => {
    try {
      console.log("[v0] Syncing pending field data")

      // Get pending observations from localStorage
      const pendingObservations = JSON.parse(localStorage.getItem("pendingObservations") || "[]")

      if (pendingObservations.length === 0) {
        toast({
          title: "No Data to Sync",
          description: "All observations are up to date",
        })
        return
      }

      // Upload each observation
      for (const observation of pendingObservations) {
        await supabase.from("field_observations").insert(observation)
      }

      // Clear pending data
      localStorage.removeItem("pendingObservations")
      setSyncStatus((prev) => ({ ...prev, pendingUploads: 0, lastSync: new Date().toISOString() }))

      toast({
        title: "Sync Complete",
        description: `${pendingObservations.length} observations uploaded`,
      })
    } catch (error) {
      console.error("[v0] Error syncing data:", error)
      toast({
        title: "Sync Failed",
        description: "Unable to sync data. Will retry when online.",
        variant: "destructive",
      })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Clock className="w-4 h-4 text-warning" />
      case "completed":
        return <CheckCircle className="w-4 h-4 text-success" />
      case "synced":
        return <Upload className="w-4 h-4 text-primary" />
      default:
        return <AlertTriangle className="w-4 h-4 text-muted-foreground" />
    }
  }

  if (currentView === "collect") {
    return <MobileDataCollection />
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-2">
            <Smartphone className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-semibold">Mobile Field Work</h1>
          </div>
          <div className="flex items-center space-x-2">
            {/* Network Status */}
            <div className="flex items-center space-x-1">
              {syncStatus.isOnline ? (
                <Wifi className="w-4 h-4 text-success" />
              ) : (
                <WifiOff className="w-4 h-4 text-destructive" />
              )}
              {syncStatus.batteryLevel && (
                <div className="flex items-center space-x-1">
                  <Battery className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs">{syncStatus.batteryLevel}%</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Status Cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Connection</p>
                  <p className="font-semibold">{syncStatus.isOnline ? "Online" : "Offline"}</p>
                </div>
                {syncStatus.isOnline ? (
                  <Wifi className="w-6 h-6 text-success" />
                ) : (
                  <WifiOff className="w-6 h-6 text-destructive" />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Sync</p>
                  <p className="font-semibold">{syncStatus.pendingUploads}</p>
                </div>
                <Upload className="w-6 h-6 text-warning" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={startFieldSession} className="w-full h-12 text-base">
              <MapPin className="w-5 h-5 mr-2" />
              Start New Field Session
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={syncPendingData} disabled={!syncStatus.isOnline}>
                <Upload className="w-4 h-4 mr-2" />
                Sync Data
              </Button>
              <Button variant="outline" onClick={() => setCurrentView("collect")}>
                <Camera className="w-4 h-4 mr-2" />
                Quick Collect
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Field Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Field Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-sm text-muted-foreground mt-2">Loading sessions...</p>
              </div>
            ) : fieldSessions.length === 0 ? (
              <div className="text-center py-8">
                <Smartphone className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No field sessions yet</p>
                <p className="text-sm text-muted-foreground">Start your first session to begin collecting data</p>
              </div>
            ) : (
              <div className="space-y-3">
                {fieldSessions.map((session) => (
                  <div key={session.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(session.status)}
                        <span className="font-medium">{new Date(session.startTime).toLocaleDateString()}</span>
                      </div>
                      <Badge variant={session.status === "active" ? "default" : "secondary"}>{session.status}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Leaf className="w-3 h-3" />
                        <span>{session.observationsCount} obs</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Camera className="w-3 h-3" />
                        <span>{session.photosCount} photos</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{session.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Offline Capabilities */}
        <Card>
          <CardHeader>
            <CardTitle>Offline Capabilities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Download className="w-4 h-4 text-primary" />
                <span className="text-sm">Offline Data Collection</span>
              </div>
              <CheckCircle className="w-4 h-4 text-success" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Camera className="w-4 h-4 text-primary" />
                <span className="text-sm">Photo Capture & Storage</span>
              </div>
              <CheckCircle className="w-4 h-4 text-success" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="text-sm">GPS Coordinates</span>
              </div>
              <CheckCircle className="w-4 h-4 text-success" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Upload className="w-4 h-4 text-primary" />
                <span className="text-sm">Auto-sync when Online</span>
              </div>
              <CheckCircle className="w-4 h-4 text-success" />
            </div>
          </CardContent>
        </Card>

        {/* Data Collection Guidelines */}
        <Card>
          <CardHeader>
            <CardTitle>Field Collection Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-start space-x-2">
              <MapPin className="w-4 h-4 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Location Accuracy</p>
                <p className="text-muted-foreground">Ensure GPS accuracy is within 10 meters for reliable data</p>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <Camera className="w-4 h-4 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Photo Documentation</p>
                <p className="text-muted-foreground">Capture multiple angles and include reference objects</p>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <Thermometer className="w-4 h-4 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Environmental Data</p>
                <p className="text-muted-foreground">Record measurements at consistent times for comparison</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default MobileFieldWork
