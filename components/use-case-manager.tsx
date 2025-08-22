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
import { Plus, Trash2, Edit } from "lucide-react"
import { UseCaseDetail } from "@/components/use-case-detail"

interface UseCase {
  id: number
  name: string
  description: string
  entityCount: number
  createdAt: string
}

export function UseCaseManager() {
  const [useCases, setUseCases] = useState<UseCase[]>([
    {
      id: 1,
      name: "Enterprise Software Campaign",
      description: "Identify decision-makers interested in enterprise software solutions",
      entityCount: 3,
      createdAt: "2024-01-15",
    },
    {
      id: 2,
      name: "SaaS Startup Outreach",
      description: "Target early-stage SaaS companies for partnership opportunities",
      entityCount: 2,
      createdAt: "2024-01-14",
    },
  ])

  const [selectedUseCase, setSelectedUseCase] = useState<UseCase | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newUseCase, setNewUseCase] = useState({ name: "", description: "" })

  const handleCreateUseCase = () => {
    if (newUseCase.name.trim()) {
      const useCase: UseCase = {
        id: Date.now(),
        name: newUseCase.name,
        description: newUseCase.description,
        entityCount: 0,
        createdAt: new Date().toISOString().split("T")[0],
      }
      setUseCases([...useCases, useCase])
      setNewUseCase({ name: "", description: "" })
      setIsCreateDialogOpen(false)
    }
  }

  const handleDeleteUseCase = (id: number) => {
    setUseCases(useCases.filter((uc) => uc.id !== id))
    if (selectedUseCase?.id === id) {
      setSelectedUseCase(null)
    }
  }

  if (selectedUseCase) {
    return (
      <UseCaseDetail
        useCase={selectedUseCase}
        onBack={() => setSelectedUseCase(null)}
        onUpdateEntityCount={(count) => {
          setUseCases(useCases.map((uc) => (uc.id === selectedUseCase.id ? { ...uc, entityCount: count } : uc)))
          setSelectedUseCase({ ...selectedUseCase, entityCount: count })
        }}
      />
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground font-sans">Campaigns</h2>
          <p className="text-muted-foreground font-serif">Manage your prospect identification campaigns</p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Campaign
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-sans">Create New Campaign</DialogTitle>
              <DialogDescription className="font-serif">
                Add a new campaign to organize your entities and attributes.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="font-serif">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newUseCase.name}
                  onChange={(e) => setNewUseCase({ ...newUseCase, name: e.target.value })}
                  placeholder="Enter campaign name"
                />
              </div>
              <div>
                <Label htmlFor="description" className="font-serif">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={newUseCase.description}
                  onChange={(e) => setNewUseCase({ ...newUseCase, description: e.target.value })}
                  placeholder="Enter campaign description (optional)"
                  rows={3}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateUseCase}>Create Campaign</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Use Cases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {useCases.map((useCase) => (
          <Card
            key={useCase.id}
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setSelectedUseCase(useCase)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="font-sans text-lg">{useCase.name}</CardTitle>
                  <CardDescription className="font-serif mt-1">
                    {useCase.description || "No description provided"}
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
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteUseCase(useCase.id)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs font-serif">
                    {useCase.entityCount} entities
                  </Badge>
                  <span className="text-xs text-muted-foreground font-serif">Created {useCase.createdAt}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {useCases.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-sans">No campaigns yet</h3>
                <p className="text-muted-foreground font-serif">Create your first campaign to get started</p>
              </div>
              <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Campaign
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
