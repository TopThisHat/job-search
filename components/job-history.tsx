"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Search, Eye, Clock, CheckCircle, AlertCircle, History, Folder, TrendingUp } from "lucide-react"

interface HistoricalJob {
  id: number
  useCaseId: number
  useCaseName: string
  status: "completed" | "failed"
  createdAt: string
  completedAt: string
  duration: number
  resultCount: number
  averageTotal: number
  maxTotal: number
}

interface JobHistoryProps {
  onViewResults: (jobId: number) => void
}

export function JobHistory({ onViewResults }: JobHistoryProps) {
  const [historicalJobs, setHistoricalJobs] = useState<HistoricalJob[]>([
    {
      id: 1,
      useCaseId: 1,
      useCaseName: "Enterprise Deal Prospects",
      status: "completed",
      createdAt: "2024-01-15T10:30:00Z",
      completedAt: "2024-01-15T10:35:00Z",
      duration: 300,
      resultCount: 47,
      averageTotal: 2.8,
      maxTotal: 4,
    },
    {
      id: 2,
      useCaseId: 1,
      useCaseName: "Enterprise Deal Prospects",
      status: "completed",
      createdAt: "2024-01-14T14:20:00Z",
      completedAt: "2024-01-14T14:25:00Z",
      duration: 280,
      resultCount: 52,
      averageTotal: 2.6,
      maxTotal: 4,
    },
    {
      id: 3,
      useCaseId: 2,
      useCaseName: "SMB Outreach Campaign",
      status: "failed",
      createdAt: "2024-01-13T09:15:00Z",
      completedAt: "2024-01-13T09:16:00Z",
      duration: 45,
      resultCount: 0,
      averageTotal: 0,
      maxTotal: 0,
    },
    {
      id: 4,
      useCaseId: 1,
      useCaseName: "Enterprise Deal Prospects",
      status: "completed",
      createdAt: "2024-01-12T16:45:00Z",
      completedAt: "2024-01-12T16:50:00Z",
      duration: 320,
      resultCount: 43,
      averageTotal: 2.4,
      maxTotal: 4,
    },
    {
      id: 5,
      useCaseId: 3,
      useCaseName: "Investor Relations Campaign",
      status: "completed",
      createdAt: "2024-01-11T11:30:00Z",
      completedAt: "2024-01-11T11:35:00Z",
      duration: 290,
      resultCount: 28,
      averageTotal: 3.1,
      maxTotal: 4,
    },
  ])

  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "failed">("all")
  const [useCaseFilter, setUseCaseFilter] = useState<string>("all")

  // Get unique use cases for filtering
  const uniqueUseCases = Array.from(new Set(historicalJobs.map((job) => job.useCaseName)))

  const filteredJobs = historicalJobs
    .filter((job) => {
      if (searchTerm && !job.useCaseName.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false
      }
      if (statusFilter !== "all" && job.status !== statusFilter) {
        return false
      }
      if (useCaseFilter !== "all" && job.useCaseName !== useCaseFilter) {
        return false
      }
      return true
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  // Group jobs by use case for history display
  const jobsByUseCase = filteredJobs.reduce(
    (acc, job) => {
      if (!acc[job.useCaseName]) {
        acc[job.useCaseName] = []
      }
      acc[job.useCaseName].push(job)
      return acc
    },
    {} as Record<string, HistoricalJob[]>,
  )

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`
  }

  const getStatusIcon = (status: HistoricalJob["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />
    }
  }

  const getStatusColor = (status: HistoricalJob["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "failed":
        return "bg-red-100 text-red-800 border-red-200"
    }
  }

  // Calculate summary statistics
  const totalJobs = historicalJobs.length
  const completedJobs = historicalJobs.filter((job) => job.status === "completed").length
  const failedJobs = historicalJobs.filter((job) => job.status === "failed").length
  const averageDuration =
    historicalJobs.length > 0
      ? Math.round(historicalJobs.reduce((sum, job) => sum + job.duration, 0) / historicalJobs.length)
      : 0

  const getUseCaseStats = (jobs: HistoricalJob[]) => {
    const completedJobs = jobs.filter((job) => job.status === "completed")
    const totalProspects = completedJobs.reduce((sum, job) => sum + job.resultCount, 0)
    const avgProspectsPerRun = completedJobs.length > 0 ? Math.round(totalProspects / completedJobs.length) : 0
    const avgQualityScore =
      completedJobs.length > 0
        ? (completedJobs.reduce((sum, job) => sum + job.averageTotal, 0) / completedJobs.length).toFixed(1)
        : "0.0"

    return { totalProspects, avgProspectsPerRun, avgQualityScore }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground font-sans">Campaign History</h2>
          <p className="text-muted-foreground font-serif">
            Historical campaign runs and prospect identification results • {filteredJobs.length} of {totalJobs} jobs
            shown
          </p>
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-48"
            />
          </div>
          <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={useCaseFilter} onValueChange={setUseCaseFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Campaign" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Campaigns</SelectItem>
              {uniqueUseCases.map((useCase) => (
                <SelectItem key={useCase} value={useCase}>
                  {useCase}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Total Campaigns</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">{totalJobs}</div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Successful</CardTitle>
            <div className="text-2xl font-bold text-green-600 font-sans">{completedJobs}</div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Failed</CardTitle>
            <div className="text-2xl font-bold text-red-600 font-sans">{failedJobs}</div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Avg Duration</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">{formatDuration(averageDuration)}</div>
          </CardHeader>
        </Card>
      </div>

      {Object.keys(jobsByUseCase).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(jobsByUseCase).map(([useCaseName, jobs]) => {
            const stats = getUseCaseStats(jobs)
            return (
              <Card key={useCaseName} className="border-l-4 border-l-primary">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Folder className="h-6 w-6 text-primary" />
                      <div>
                        <CardTitle className="font-sans text-xl">{useCaseName}</CardTitle>
                        <CardDescription className="font-serif">
                          {jobs.length} historical run{jobs.length !== 1 ? "s" : ""} • Last run:{" "}
                          {formatDate(jobs[0].createdAt)}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <div className="text-lg font-bold text-primary font-sans">{stats.totalProspects}</div>
                        <div className="text-xs text-muted-foreground font-serif">Total Prospects</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-accent font-sans">{stats.avgProspectsPerRun}</div>
                        <div className="text-xs text-muted-foreground font-serif">Avg per Run</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600 font-sans">{stats.avgQualityScore}</div>
                        <div className="text-xs text-muted-foreground font-serif">Avg Quality</div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {jobs.map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                        <div className="flex items-center gap-4">
                          {getStatusIcon(job.status)}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium font-sans">Campaign Run #{job.id}</span>
                              <Badge className={`text-xs ${getStatusColor(job.status)}`}>
                                {job.status.toUpperCase()}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground font-serif mt-1">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(job.createdAt)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDuration(job.duration)}
                              </span>
                              {job.status === "completed" && (
                                <>
                                  <span className="flex items-center gap-1">
                                    <TrendingUp className="h-3 w-3" />
                                    {job.resultCount} prospects
                                  </span>
                                  <span>
                                    Quality: {job.averageTotal}/{job.maxTotal}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {job.status === "completed" && (
                            <Button variant="outline" size="sm" onClick={() => onViewResults(job.id)} className="gap-2">
                              <Eye className="h-4 w-4" />
                              View Prospects
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                <History className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-sans">No campaign history found</h3>
                <p className="text-muted-foreground font-serif">
                  {searchTerm || statusFilter !== "all" || useCaseFilter !== "all"
                    ? "No campaigns match your current filters"
                    : "Complete some prospect identification campaigns to see historical data here"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
