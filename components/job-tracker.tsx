"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Loader2, CheckCircle, AlertCircle, Clock, Play, Eye, Folder } from "lucide-react"

interface Job {
  id: number
  useCaseId: number
  useCaseName: string
  status: "pending" | "running" | "completed" | "failed"
  message?: string
  progress?: number
  createdAt: string
  completedAt?: string
}

interface JobTrackerProps {
  onViewResults: (jobId: number) => void
}

export function JobTracker({ onViewResults }: JobTrackerProps) {
  const [jobs, setJobs] = useState<Job[]>([
    {
      id: 1,
      useCaseId: 1,
      useCaseName: "Enterprise Deal Prospects",
      status: "completed",
      message: "Successfully identified 47 qualified prospects",
      progress: 100,
      createdAt: "2024-01-15T10:30:00Z",
      completedAt: "2024-01-15T10:35:00Z",
    },
  ])

  const [activeJobId, setActiveJobId] = useState<number | null>(null)

  useEffect(() => {
    if (activeJobId) {
      const eventSource = new EventSource(`/api/jobs/sse?jobId=${activeJobId}`)

      eventSource.onmessage = (event) => {
        const update = JSON.parse(event.data)
        console.log("[v0] Job update received:", update)

        setJobs((prevJobs) =>
          prevJobs.map((job) =>
            job.id === update.jobId
              ? {
                  ...job,
                  status: update.status,
                  message: update.message,
                  progress: update.progress,
                  completedAt: update.status === "completed" ? update.timestamp : job.completedAt,
                }
              : job,
          ),
        )

        if (update.status === "completed" || update.status === "failed") {
          setActiveJobId(null)
          eventSource.close()
        }
      }

      eventSource.onerror = (error) => {
        console.error("[v0] SSE error:", error)
        setActiveJobId(null)
        eventSource.close()
      }

      return () => {
        eventSource.close()
      }
    }
  }, [activeJobId])

  const addNewJob = (jobId: number, useCaseId: number, useCaseName: string) => {
    const newJob: Job = {
      id: jobId,
      useCaseId,
      useCaseName,
      status: "pending",
      message: "Job submitted",
      progress: 0,
      createdAt: new Date().toISOString(),
    }

    setJobs((prevJobs) => [newJob, ...prevJobs])
    setActiveJobId(jobId)
  }

  const getStatusIcon = (status: Job["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-amber-500" />
      case "running":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />
    }
  }

  const getStatusColor = (status: Job["status"]) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "running":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "failed":
        return "bg-red-100 text-red-800 border-red-200"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const calculateDuration = (start: string, end?: string) => {
    const startTime = new Date(start).getTime()
    const endTime = end ? new Date(end).getTime() : Date.now()
    const duration = Math.round((endTime - startTime) / 1000)
    return `${duration}s`
  }

  const jobsByUseCase = jobs.reduce(
    (acc, job) => {
      if (!acc[job.useCaseName]) {
        acc[job.useCaseName] = []
      }
      acc[job.useCaseName].push(job)
      return acc
    },
    {} as Record<string, Job[]>,
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground font-sans">Campaign Jobs</h2>
        <p className="text-muted-foreground font-serif">Track your prospect identification jobs and their progress</p>
      </div>

      {jobs.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                <Play className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-sans">No campaign jobs yet</h3>
                <p className="text-muted-foreground font-serif">
                  Submit your first prospect identification job from a campaign to get started
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {Object.entries(jobsByUseCase).map(([useCaseName, useCaseJobs]) => (
          <Card key={useCaseName} className="border-l-4 border-l-primary">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <Folder className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="font-sans text-lg">{useCaseName}</CardTitle>
                  <CardDescription className="font-serif">
                    {useCaseJobs.length} job{useCaseJobs.length !== 1 ? "s" : ""} • Campaign prospect identification
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {useCaseJobs.map((job) => (
                  <div key={job.id} className="bg-muted/30 rounded-lg border p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusIcon(job.status)}
                          <span className="font-medium font-sans">Job #{job.id}</span>
                          <Badge className={`text-xs ${getStatusColor(job.status)}`}>{job.status.toUpperCase()}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground font-serif mb-3">
                          Started {formatDate(job.createdAt)} • Duration:{" "}
                          {calculateDuration(job.createdAt, job.completedAt)}
                        </p>
                        {job.message && <p className="text-sm text-foreground font-serif mb-3">{job.message}</p>}

                        {job.status === "running" && job.progress !== undefined && (
                          <div className="space-y-2 mb-3">
                            <div className="flex justify-between text-sm">
                              <span className="font-serif">Progress</span>
                              <span className="font-mono">{job.progress}%</span>
                            </div>
                            <Progress value={job.progress} className="h-2" />
                          </div>
                        )}

                        {job.completedAt && (
                          <p className="text-xs text-muted-foreground font-serif">
                            Completed: {formatDate(job.completedAt)}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        {job.status === "completed" && (
                          <Button variant="outline" size="sm" onClick={() => onViewResults(job.id)} className="gap-2">
                            <Eye className="h-4 w-4" />
                            View Results
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// Export the addNewJob function for use in other components
export type { Job }
