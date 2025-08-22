"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Play, Clock, CheckCircle, XCircle, Users, Target, Settings } from "lucide-react"
import { EntityManager } from "@/components/entity-manager"
import { JobResults } from "@/components/job-results"
import { CampaignAttributes } from "@/components/campaign-attributes"
import { JobSubmissionDialog } from "@/components/job-submission-dialog"

interface UseCase {
  id: number
  name: string
  description: string
  entityCount: number
  createdAt: string
}

interface Job {
  id: string
  useCaseId: number
  status: "pending" | "running" | "completed" | "failed"
  progress: number
  createdAt: string
  completedAt?: string
  results?: any[]
}

interface UseCaseDetailProps {
  useCase: UseCase
  onBack: () => void
  onUpdateEntityCount: (count: number) => void
}

export function UseCaseDetail({ useCase, onBack, onUpdateEntityCount }: UseCaseDetailProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [jobs, setJobs] = useState<Job[]>([])
  const [selectedJobId, setSelectedJobId] = useState<string>("")
  const [entityCount, setEntityCount] = useState(5) // Mock data shows 5 entities
  const [attributeCount, setAttributeCount] = useState(4) // Mock data shows attributes exist
  const [showJobDialog, setShowJobDialog] = useState(false)

  useEffect(() => {
    const mockJobs: Job[] = [
      {
        id: `job-${useCase.id}-1`,
        useCaseId: useCase.id,
        status: "completed",
        progress: 100,
        createdAt: "2024-01-20T10:30:00Z",
        completedAt: "2024-01-20T10:35:00Z",
        results: [
          {
            id: 1,
            name: "John Smith",
            attributes: { wealth: 1, team_knowledge: 0, decision_maker: 1 },
            textField: "Senior VP at TechCorp, interested in enterprise solutions",
            links: ["https://linkedin.com/in/johnsmith", "https://techcorp.com/team"],
          },
          {
            id: 2,
            name: "Sarah Johnson",
            attributes: { wealth: 0, team_knowledge: 1, decision_maker: 1 },
            textField: "CTO with budget authority, looking for scalable solutions",
            links: ["https://linkedin.com/in/sarahjohnson"],
          },
        ],
      },
      {
        id: `job-${useCase.id}-2`,
        useCaseId: useCase.id,
        status: "running",
        progress: 65,
        createdAt: "2024-01-22T14:15:00Z",
      },
    ]
    const filteredJobs = mockJobs.filter((job) => job.useCaseId === useCase.id)
    setJobs(filteredJobs)

    const firstCompletedJob = filteredJobs.find((job) => job.status === "completed")
    if (firstCompletedJob) {
      setSelectedJobId(firstCompletedJob.id)
    }
  }, [useCase.id])

  const completedJobs = jobs.filter((job) => job.status === "completed")
  const runningJobs = jobs.filter((job) => job.status === "running")
  const totalProspects = completedJobs.reduce((sum, job) => sum + (job.results?.length || 0), 0)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "running":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const selectedJob = jobs.find((job) => job.id === selectedJobId)

  const canStartJob = entityCount > 0 && attributeCount > 0

  const handleStartJob = () => {
    if (!canStartJob) return
    setShowJobDialog(true)
  }

  const handleJobSubmitted = (jobId: string) => {
    const newJob: Job = {
      id: jobId,
      useCaseId: useCase.id,
      status: "running",
      progress: 0,
      createdAt: new Date().toISOString(),
    }

    setJobs([...jobs, newJob])
    setActiveTab("jobs")
    setShowJobDialog(false)
  }

  const mockEntities = Array.from({ length: entityCount }, (_, i) => ({
    id: i + 1,
    name: `Entity ${i + 1}`,
    description: `Mock entity ${i + 1} for campaign`,
    attributeCount: attributeCount,
  }))

  const mockAttributes = Array.from({ length: attributeCount }, (_, i) => ({
    id: i + 1,
    name: `Attribute ${i + 1}`,
    description: `Mock attribute ${i + 1} description`,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Use Cases
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground font-sans">{useCase.name}</h1>
          <p className="text-muted-foreground font-serif">{useCase.description}</p>
        </div>
      </div>

      <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-foreground font-sans">Start New Job</h3>
              <p className="text-muted-foreground font-serif">
                {canStartJob
                  ? "Ready to run analysis on your configured entities and attributes"
                  : "Configure entities and attributes before starting a job"}
              </p>
              {!canStartJob && (
                <div className="flex gap-4 text-sm text-muted-foreground font-serif">
                  <span className={entityCount > 0 ? "text-green-600" : "text-red-600"}>
                    ✓ {entityCount} entities configured
                  </span>
                  <span className={attributeCount > 0 ? "text-green-600" : "text-red-600"}>
                    ✓ {attributeCount} attributes defined
                  </span>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              {!canStartJob && (
                <Button variant="outline" onClick={() => setActiveTab("entities")} className="gap-2">
                  <Settings className="h-4 w-4" />
                  Configure
                </Button>
              )}
              <Button onClick={handleStartJob} disabled={!canStartJob} size="lg" className="gap-2 px-8">
                <Play className="h-5 w-5" />
                Start Job
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium font-serif">Total Jobs</p>
                <p className="text-2xl font-bold font-sans">{jobs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium font-serif">Completed</p>
                <p className="text-2xl font-bold font-sans">{completedJobs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm font-medium font-serif">Prospects Found</p>
                <p className="text-2xl font-bold font-sans">{totalProspects}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium font-serif">Running</p>
                <p className="text-2xl font-bold font-sans">{runningJobs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attributes">Attributes</TabsTrigger>
          <TabsTrigger value="entities">Entities</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Recent Jobs</CardTitle>
                <CardDescription className="font-serif">Latest campaign runs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {jobs.slice(0, 3).map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(job.status)}
                      <div>
                        <p className="font-medium font-sans">Job #{job.id.split("-").pop()}</p>
                        <p className="text-sm text-muted-foreground font-serif">
                          {new Date(job.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={job.status === "completed" ? "default" : "secondary"}>{job.status}</Badge>
                      {job.status === "running" && (
                        <p className="text-sm text-muted-foreground font-serif mt-1">{job.progress}% complete</p>
                      )}
                    </div>
                  </div>
                ))}
                {jobs.length === 0 && (
                  <p className="text-center text-muted-foreground font-serif py-8">No jobs run yet for this campaign</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Campaign Details</CardTitle>
                <CardDescription className="font-serif">Configuration and setup</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium font-serif">Entities Configured</p>
                  <p className="text-2xl font-bold font-sans">{useCase.entityCount}</p>
                </div>
                <div>
                  <p className="font-medium font-serif">Created</p>
                  <p className="text-sm text-muted-foreground font-serif">{useCase.createdAt}</p>
                </div>
                <Button onClick={() => setActiveTab("entities")} variant="outline" className="w-full gap-2">
                  <Play className="h-4 w-4" />
                  Configure Campaign
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="attributes">
          <CampaignAttributes useCase={useCase} />
        </TabsContent>

        <TabsContent value="entities">
          <EntityManager
            useCase={useCase}
            onBack={() => setActiveTab("overview")}
            onUpdateEntityCount={(count) => {
              onUpdateEntityCount(count)
              setEntityCount(count)
            }}
            showBackButton={false}
          />
        </TabsContent>

        <TabsContent value="jobs" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold font-sans">Campaign Jobs</h3>
              <p className="text-muted-foreground font-serif">All jobs run for this campaign</p>
            </div>
          </div>

          <div className="space-y-4">
            {jobs.map((job) => (
              <Card
                key={job.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => {
                  setSelectedJobId(job.id)
                  setActiveTab("results")
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getStatusIcon(job.status)}
                      <div>
                        <h4 className="font-medium font-sans">Job #{job.id.split("-").pop()}</h4>
                        <p className="text-sm text-muted-foreground font-serif">
                          Started {new Date(job.createdAt).toLocaleString()}
                        </p>
                        {job.completedAt && (
                          <p className="text-sm text-muted-foreground font-serif">
                            Completed {job.completedAt ? new Date(job.completedAt).toLocaleString() : "N/A"}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={job.status === "completed" ? "default" : "secondary"}>{job.status}</Badge>
                      {job.status === "running" && (
                        <div className="mt-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                          <p className="text-sm text-muted-foreground font-serif mt-1">{job.progress}% complete</p>
                        </div>
                      )}
                      {job.results && (
                        <p className="text-sm text-muted-foreground font-serif mt-1">
                          {job.results.length} prospects found
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="results">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold font-sans">Campaign Results</h3>
                <p className="text-muted-foreground font-serif">View prospects found in jobs</p>
              </div>

              {jobs.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium font-serif">Select Job:</span>
                  <Select value={selectedJobId} onValueChange={setSelectedJobId}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Choose a job" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobs.map((job) => (
                        <SelectItem key={job.id} value={job.id}>
                          Job #{job.id.split("-").pop()} - {job.status}{" "}
                          {job.results ? `- ${job.results.length} prospects` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {jobs.length > 0 ? (
              selectedJob ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    {getStatusIcon(selectedJob.status)}
                    <div>
                      <h4 className="font-medium font-sans">Job #{selectedJob.id.split("-").pop()}</h4>
                      <p className="text-sm text-muted-foreground font-serif">
                        {selectedJob.status === "completed" && selectedJob.completedAt
                          ? `Completed ${new Date(selectedJob.completedAt).toLocaleString()}`
                          : selectedJob.status === "running"
                            ? `Running - ${selectedJob.progress}% complete`
                            : `Started ${new Date(selectedJob.createdAt).toLocaleString()}`}
                        {selectedJob.results && ` • ${selectedJob.results.length} prospects found`}
                      </p>
                    </div>
                  </div>
                  {selectedJob.results ? (
                    <JobResults results={selectedJob.results} />
                  ) : selectedJob.status === "running" ? (
                    <Card className="text-center py-8">
                      <CardContent>
                        <div className="space-y-4">
                          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Clock className="h-6 w-6 text-blue-500" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold font-sans">Job in Progress</h3>
                            <p className="text-muted-foreground font-serif">
                              This job is currently running ({selectedJob.progress}% complete). Results will appear here
                              when finished.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="text-center py-8">
                      <CardContent>
                        <p className="text-muted-foreground font-serif">No results available for this job yet</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <Card className="text-center py-8">
                  <CardContent>
                    <p className="text-muted-foreground font-serif">Select a job to view details and results</p>
                  </CardContent>
                </Card>
              )
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="space-y-4">
                    <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                      <Target className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold font-sans">No results yet</h3>
                      <p className="text-muted-foreground font-serif">
                        Run a campaign job to see prospect results here
                      </p>
                    </div>
                    <Button onClick={() => setActiveTab("entities")} className="gap-2">
                      <Play className="h-4 w-4" />
                      Configure & Run Campaign
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <JobSubmissionDialog
        isOpen={showJobDialog}
        onClose={() => setShowJobDialog(false)}
        useCase={useCase}
        entities={mockEntities}
        attributes={mockAttributes}
        onJobSubmitted={(jobId) => handleJobSubmitted(jobId.toString())}
      />
    </div>
  )
}
