"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ArrowLeft, Plus, Trash2, Edit, Play, History } from "lucide-react"
import { JobSubmissionDialog } from "@/components/job-submission-dialog"

interface UseCase {
  id: number
  name: string
  description: string
  entityCount: number
  createdAt: string
}

interface Entity {
  id: number
  name: string
  description: string
  attributeCount: number
  createdAt: string
}

interface Attribute {
  id: number
  name: string
  description: string
  createdAt: string
}

interface AttributeManagerProps {
  entity: Entity
  useCase: UseCase
  onBack: () => void
  onUpdateAttributeCount: (count: number) => void
}

export function AttributeManager({ entity, useCase, onBack, onUpdateAttributeCount }: AttributeManagerProps) {
  const [attributes, setAttributes] = useState<Attribute[]>([
    {
      id: 1,
      name: "High Engagement",
      description: "Customer shows high platform engagement",
      createdAt: "2024-01-15",
    },
    {
      id: 2,
      name: "Premium Features Used",
      description: "Customer actively uses premium features",
      createdAt: "2024-01-15",
    },
    {
      id: 3,
      name: "Likely to Renew",
      description: "Customer likely to renew subscription",
      createdAt: "2024-01-15",
    },
  ])

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isJobDialogOpen, setIsJobDialogOpen] = useState(false)
  const [newAttribute, setNewAttribute] = useState({ name: "", description: "" })

  const [hasHistoricalJobs] = useState(useCase.id === 1) // Customer Analysis has history

  const handleCreateAttribute = () => {
    if (newAttribute.name.trim()) {
      const attribute: Attribute = {
        id: Date.now(),
        name: newAttribute.name,
        description: newAttribute.description,
        createdAt: new Date().toISOString().split("T")[0],
      }
      const updatedAttributes = [...attributes, attribute]
      setAttributes(updatedAttributes)
      onUpdateAttributeCount(updatedAttributes.length)
      setNewAttribute({ name: "", description: "" })
      setIsCreateDialogOpen(false)
    }
  }

  const handleDeleteAttribute = (id: number) => {
    const updatedAttributes = attributes.filter((a) => a.id !== id)
    setAttributes(updatedAttributes)
    onUpdateAttributeCount(updatedAttributes.length)
  }

  const handleJobSubmitted = (jobId: number) => {
    console.log("[v0] Job submitted with ID:", jobId)
    // In a real app, this would navigate to job tracking or show success message
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Entities
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-serif mb-2">
            <span>{useCase.name}</span>
            <span>/</span>
            <span>{entity.name}</span>
          </div>
          <h2 className="text-3xl font-bold text-foreground font-sans">Attributes</h2>
          <p className="text-muted-foreground font-serif">{entity.description}</p>
        </div>

        <div className="flex gap-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Attribute
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-sans">Add New Attribute</DialogTitle>
                <DialogDescription className="font-serif">
                  Add a new attribute to this entity. Attributes will have binary values (0 or 1) in job results.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="font-serif">
                    Name
                  </Label>
                  <Input
                    id="name"
                    value={newAttribute.name}
                    onChange={(e) => setNewAttribute({ ...newAttribute, name: e.target.value })}
                    placeholder="Enter attribute name"
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="font-serif">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={newAttribute.description}
                    onChange={(e) => setNewAttribute({ ...newAttribute, description: e.target.value })}
                    placeholder="Enter attribute description (optional)"
                    rows={3}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateAttribute}>Add Attribute</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button className="gap-2" onClick={() => setIsJobDialogOpen(true)} disabled={attributes.length === 0}>
            <Play className="h-4 w-4" />
            Submit Job
          </Button>
        </div>
      </div>

      {hasHistoricalJobs && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <History className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium text-blue-900 font-sans">Previous Jobs Available</p>
                <p className="text-sm text-blue-700 font-serif">
                  This use case has been run before. Check the History section to view previous results and compare
                  performance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Attributes List */}
      <div className="space-y-4">
        {attributes.map((attribute) => (
          <Card key={attribute.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="font-sans text-lg">{attribute.name}</CardTitle>
                  <CardDescription className="font-serif mt-1">
                    {attribute.description || "No description provided"}
                  </CardDescription>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleDeleteAttribute(attribute.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-xs font-serif">
                  Binary attribute (0 or 1)
                </Badge>
                <span className="text-xs text-muted-foreground font-serif">Created {attribute.createdAt}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {attributes.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-sans">No attributes yet</h3>
                <p className="text-muted-foreground font-serif">
                  Add attributes to define what will be measured in job results
                </p>
              </div>
              <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Attribute
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <JobSubmissionDialog
        isOpen={isJobDialogOpen}
        onClose={() => setIsJobDialogOpen(false)}
        useCase={useCase}
        entities={[entity]} // For now, just pass the current entity
        attributes={attributes}
        onJobSubmitted={handleJobSubmitted}
      />
    </div>
  )
}
