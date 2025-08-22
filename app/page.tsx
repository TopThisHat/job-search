"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Settings, Folder } from "lucide-react"
import { UseCaseManager } from "@/components/use-case-manager"

export default function HomePage() {
  const [activeView, setActiveView] = useState<"dashboard" | "campaigns">("dashboard")

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 h-full w-64 bg-sidebar border-r border-sidebar-border">
        <div className="p-6">
          <h1 className="text-xl font-bold text-sidebar-foreground font-sans">Campaign Manager</h1>
          <p className="text-sm text-sidebar-foreground/70 font-serif">Prospect Identification Platform</p>
        </div>

        <nav className="px-4 space-y-2">
          <Button
            variant={activeView === "dashboard" ? "default" : "ghost"}
            className="w-full justify-start gap-3"
            onClick={() => setActiveView("dashboard")}
          >
            <Settings className="h-4 w-4" />
            Dashboard
          </Button>
          <Button
            variant={activeView === "campaigns" ? "default" : "ghost"}
            className="w-full justify-start gap-3"
            onClick={() => setActiveView("campaigns")}
          >
            <Folder className="h-4 w-4" />
            Campaigns
          </Button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {activeView === "dashboard" && <DashboardView />}
        {activeView === "campaigns" && <UseCaseManager />}
      </div>
    </div>
  )
}

function DashboardView() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-foreground font-sans">Campaign Dashboard</h2>
        <p className="text-muted-foreground font-serif">
          Overview of your prospect identification and campaign activities
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Active Campaigns</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">3</div>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary" className="text-xs">
              Enterprise focused
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Qualified Prospects</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">47</div>
          </CardHeader>
          <CardContent>
            <Badge className="text-xs">High conversion rate</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Campaign Jobs</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">12</div>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="text-xs">
              4 completed today
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="font-sans">Recent Campaign Activity</CardTitle>
          <CardDescription className="font-serif">
            Latest updates from your prospect identification campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <div className="h-2 w-2 bg-primary rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium font-serif">Enterprise Software Campaign completed</p>
                <p className="text-xs text-muted-foreground">47 qualified prospects identified • 2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <div className="h-2 w-2 bg-accent rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium font-serif">New campaign: SaaS Startup Outreach</p>
                <p className="text-xs text-muted-foreground">Targeting early-stage companies • 1 day ago</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium font-serif">High-value prospect identified: Sarah Chen (TechCorp)</p>
                <p className="text-xs text-muted-foreground">Score: 4/4 attributes matched • 2 days ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="font-sans">Quick Actions</CardTitle>
          <CardDescription className="font-serif">
            Get started with your prospect identification campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2 bg-transparent">
              <div className="font-medium font-sans">Create New Campaign</div>
              <div className="text-sm text-muted-foreground font-serif">
                Set up a new prospect identification campaign
              </div>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2 bg-transparent">
              <div className="font-medium font-sans">View All Campaigns</div>
              <div className="text-sm text-muted-foreground font-serif">Manage existing campaigns and view results</div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
