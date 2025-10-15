"use client"

import type React from "react"
import { NavLink, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
import {
  LayoutDashboard,
  Map,
  FileText,
  Upload,
  Users,
  Settings,
  Shield,
  TreePine,
  Activity,
  Link,
  Plane,
  BarChart3,
} from "lucide-react"

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles: string[]
}

const navigation: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "ngo", "community", "panchayat"],
  },
  {
    name: "Map View",
    href: "/map",
    icon: Map,
    roles: ["admin", "ngo", "community", "panchayat"],
  },
  {
    name: "Reports",
    href: "/reports",
    icon: FileText,
    roles: ["admin", "ngo", "community", "panchayat"],
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    roles: ["admin", "ngo", "community", "panchayat"],
  },
  {
    name: "Upload Data",
    href: "/upload",
    icon: Upload,
    roles: ["ngo", "community", "panchayat"],
  },
  {
    name: "Projects",
    href: "/projects",
    icon: TreePine,
    roles: ["admin"],
  },
  {
    name: "Monitoring",
    href: "/monitoring",
    icon: Activity,
    roles: ["admin"],
  },
  {
    name: "Users",
    href: "/users",
    icon: Users,
    roles: ["admin"],
  },
  {
    name: "Compliance",
    href: "/compliance",
    icon: Shield,
    roles: ["admin"],
  },
  {
    name: "Blockchain",
    href: "/blockchain",
    icon: Link,
    roles: ["admin", "ngo", "community", "panchayat"],
  },
  {
    name: "Drone Data",
    href: "/drone-data",
    icon: Plane,
    roles: ["ngo", "community", "panchayat"],
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["admin", "ngo", "community", "panchayat"],
  },
]

interface SidebarProps {
  isCollapsed: boolean
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed }) => {
  const { user } = useAuth()
  const location = useLocation()

  const filteredNavigation = navigation.filter((item) => item.roles.includes(user?.role || ""))

  return (
    <div
      className={cn(
        "bg-card border-r border-border transition-all duration-300 ease-in-out shadow-card",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      <div className="h-full flex flex-col">
        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {filteredNavigation.map((item) => {
            const isActive = location.pathname === item.href
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={cn(
                  "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-smooth",
                  "hover:bg-accent hover:text-accent-foreground",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-ocean"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <item.icon className={cn("flex-shrink-0 h-5 w-5", isCollapsed ? "mx-auto" : "mr-3")} />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
                {isCollapsed && <span className="sr-only">{item.name}</span>}
              </NavLink>
            )
          })}
        </nav>

        {/* Bottom Section */}
        {!isCollapsed && (
          <div className="p-4 border-t border-border">
            <div className="bg-gradient-subtle rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-success rounded-full flex items-center justify-center">
                  <TreePine className="h-4 w-4 text-success-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">Carbon Impact</p>
                  <p className="text-xs text-muted-foreground">2,560 tons CO₂</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
