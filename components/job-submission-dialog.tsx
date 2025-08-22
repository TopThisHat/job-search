"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, Play, AlertCircle } from "lucide-react"

interface UseCase {
  id: number
  name: string
  description: string
}

interface Entity {
  id: number
  name: string
  description: string
  attributeCount: number
}

interface Attribute {
  id: number
  name: string
  description: string
}

interface JobSubmissionDialogProps {
  isOpen: boolean
  onClose: () => void
  useCase: UseCase
  entities: Entity[]
  attributes: Attribute[]
  onJobSubmitted: (jobId: number) => void
}

export function JobSubmissionDialog({
  isOpen,
  onClose,
  useCase,
  entities,
  attributes,
  onJobSubmitted,
}: JobSubmissionDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [showJobStartedModal, setShowJobStartedModal] = useState(false)
  const [submittedJobId, setSubmittedJobId] = useState<number | null>(null)

  const handleSubmitJob = async () => {
    console.log("[v0] Starting job submission")
    setIsSubmitting(true)
    setSubmitStatus("idle")

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          useCaseId: useCase.id,
          entities: entities.map((entity) => ({
            id: entity.id,
            name: entity.name,
            attributes: attributes.map((attr) => ({
              id: attr.id,
              name: attr.name,
            })),
          })),
        }),
      })

      const data = await response.json()
      console.log("[v0] Job submission response:", data)

      if (data.success) {
        console.log("[v0] Job submitted successfully, showing modal")
        setSubmitStatus("success")
        setSubmittedJobId(data.jobId)
        setShowJobStartedModal(true)
        onClose()
      } else {
        console.log("[v0] Job submission failed:", data.error)
        setSubmitStatus("error")
        setErrorMessage(data.error || "Failed to submit job")
      }
    } catch (error) {
      console.log("[v0] Job submission error:", error)
      setSubmitStatus("error")
      setErrorMessage("Network error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAcknowledgeJobStart = () => {
    console.log("[v0] Acknowledging job start")
    setShowJobStartedModal(false)
    if (submittedJobId) {
      onJobSubmitted(submittedJobId)
    }
    setSubmitStatus("idle")
    setSubmittedJobId(null)
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-sans">Start Job</DialogTitle>
            <DialogDescription className="font-serif">Ready to start processing your campaign?</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium font-sans text-lg">{useCase.name}</h4>
                <p className="text-sm text-muted-foreground font-serif">
                  This will start processing your campaign and generate results for all configured entities and
                  attributes.
                </p>
              </div>
            </div>

            {/* Submit Status */}
            {submitStatus === "error" && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <span className="text-red-800 font-serif">{errorMessage}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button onClick={handleSubmitJob} disabled={isSubmitting} className="gap-2">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                {isSubmitting ? "Starting..." : "Start Job"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Job Started Acknowledgment Modal */}
      <Dialog open={showJobStartedModal} onOpenChange={() => {}}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-sans text-center">Job Started</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Play className="h-6 w-6 text-green-600" />
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 font-sans">Your campaign job is now processing</p>
                <p className="text-sm text-gray-600 font-serif">Check the Jobs tab for progress updates</p>
              </div>
            </div>

            <Button onClick={handleAcknowledgeJobStart} className="w-full">
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
