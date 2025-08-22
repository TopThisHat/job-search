"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Plus, Settings, Trash2, Search } from "lucide-react"
import { AttributeManager } from "@/components/attribute-manager"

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

interface EntityManagerProps {
  useCase: UseCase
  onBack: () => void
  onUpdateEntityCount: (count: number) => void
  showBackButton?: boolean
}

export function EntityManager({ useCase, onBack, onUpdateEntityCount, showBackButton = true }: EntityManagerProps) {
  const [entities, setEntities] = useState<Entity[]>([
    {
      id: 1,
      name: "Sarah Chen",
      description: "CEO at TechFlow Solutions, 15 years experience in enterprise software",
      attributeCount: 4,
      createdAt: "2024-01-15",
    },
    {
      id: 2,
      name: "Marcus Rodriguez",
      description: "Founder of DataVault Inc, former Google engineer with AI expertise",
      attributeCount: 3,
      createdAt: "2024-01-15",
    },
    {
      id: 3,
      name: "Jennifer Walsh",
      description: "VP of Operations at MidCorp Industries, MBA from Wharton",
      attributeCount: 3,
      createdAt: "2024-01-15",
    },
    {
      id: 4,
      name: "David Kim",
      description: "CTO at StartupX, serial entrepreneur with 3 successful exits",
      attributeCount: 2,
      createdAt: "2024-01-16",
    },
    {
      id: 5,
      name: "Lisa Thompson",
      description: "Director of Sales at Enterprise Corp, top performer for 5 years",
      attributeCount: 4,
      createdAt: "2024-01-16",
    },
  ])

  const [availableAttributes] = useState([
    "High Wealth",
    "Known Team",
    "Premium Features Used",
    "High Engagement",
    "Likely to Renew",
    "Enterprise Budget",
    "Decision Maker",
    "Active User",
    "C-Level Executive",
    "Technical Background",
    "Previous Customer",
    "Startup Experience",
  ])

  const [entityAttributes] = useState<Record<number, string[]>>({
    1: ["High Wealth", "Decision Maker", "Enterprise Budget", "C-Level Executive"],
    2: ["High Engagement", "Technical Background", "Startup Experience"],
    3: ["Decision Maker", "Enterprise Budget", "Previous Customer"],
    4: ["Technical Background", "Startup Experience"],
    5: ["High Engagement", "Enterprise Budget", "Decision Maker", "Previous Customer"],
  })

  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newEntity, setNewEntity] = useState({ name: "", description: "" })
  const [searchTerm, setSearchTerm] = useState("")
  const [attributeFilter, setAttributeFilter] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)

  const filteredEntities = entities.filter((entity) => {
    const matchesSearch =
      entity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entity.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesAttributeFilter =
      attributeFilter === "" ||
      (entityAttributes[entity.id] &&
        entityAttributes[entity.id].some((attr) => attr.toLowerCase().includes(attributeFilter.toLowerCase())))

    return matchesSearch && matchesAttributeFilter
  })

  const attributeSuggestions = availableAttributes
    .filter((attr) => attr.toLowerCase().includes(attributeFilter.toLowerCase()) && attributeFilter.length > 0)
    .slice(0, 5)

  const handleCreateEntity = () => {
    if (newEntity.name.trim()) {
      const entity: Entity = {
        id: Date.now(),
        name: newEntity.name,
        description: newEntity.description,
        attributeCount: 0,
        createdAt: new Date().toISOString().split("T")[0],
      }
      const updatedEntities = [...entities, entity]
      setEntities(updatedEntities)
      onUpdateEntityCount(updatedEntities.length)
      setNewEntity({ name: "", description: "" })
      setIsCreateDialogOpen(false)
    }
  }

  const handleDeleteEntity = (id: number) => {
    const updatedEntities = entities.filter((e) => e.id !== id)
    setEntities(updatedEntities)
    onUpdateEntityCount(updatedEntities.length)
    if (selectedEntity?.id === id) {
      setSelectedEntity(null)
    }
  }

  if (selectedEntity) {
    return (
      <AttributeManager
        entity={selectedEntity}
        useCase={useCase}
        onBack={() => setSelectedEntity(null)}
        onUpdateAttributeCount={(count) => {
          setEntities(entities.map((e) => (e.id === selectedEntity.id ? { ...e, attributeCount: count } : e)))
          setSelectedEntity({ ...selectedEntity, attributeCount: count })
        }}
      />
    )
  }

  return (
    <div className="space-y-8">
      {showBackButton && (
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Campaigns
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground font-sans">{useCase.name}</h2>
          <p className="text-muted-foreground font-serif">{useCase.description}</p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Entity
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-sans">Add New Entity</DialogTitle>
              <DialogDescription className="font-serif">Add a new entity to this campaign.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="font-serif">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newEntity.name}
                  onChange={(e) => setNewEntity({ ...newEntity, name: e.target.value })}
                  placeholder="Enter entity name"
                />
              </div>
              <div>
                <Label htmlFor="description" className="font-serif">
                  Description
                </Label>
                <Input
                  id="description"
                  value={newEntity.description}
                  onChange={(e) => setNewEntity({ ...newEntity, description: e.target.value })}
                  placeholder="Enter entity description"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateEntity}>Add Entity</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search entities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="relative max-w-xs">
          <Input
            placeholder="Filter by attribute value..."
            value={attributeFilter}
            onChange={(e) => {
              setAttributeFilter(e.target.value)
              setShowSuggestions(e.target.value.length > 0)
            }}
            onFocus={() => setShowSuggestions(attributeFilter.length > 0)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          />
          {showSuggestions && attributeSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-background border border-border rounded-md shadow-lg z-10 mt-1">
              {attributeSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="w-full text-left px-3 py-2 hover:bg-muted text-sm font-serif"
                  onClick={() => {
                    setAttributeFilter(suggestion)
                    setShowSuggestions(false)
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
        <Badge variant="secondary" className="font-serif">
          {filteredEntities.length} of {entities.length} entities
        </Badge>
      </div>

      {entities.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="font-sans">Entities</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-serif">Name</TableHead>
                  <TableHead className="font-serif">Description</TableHead>
                  <TableHead className="font-serif">Attribute Values</TableHead>
                  <TableHead className="font-serif">Created</TableHead>
                  <TableHead className="font-serif w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntities.map((entity) => (
                  <TableRow key={entity.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium font-sans">{entity.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground font-serif max-w-xs truncate">
                      {entity.description}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {entityAttributes[entity.id]?.slice(0, 3).map((attr, index) => (
                          <Badge key={index} variant="secondary" className="text-xs font-serif">
                            {attr}
                          </Badge>
                        ))}
                        {entityAttributes[entity.id]?.length > 3 && (
                          <Badge variant="outline" className="text-xs font-serif">
                            +{entityAttributes[entity.id].length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground font-serif">{entity.createdAt}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedEntity(entity)}
                          className="h-8 w-8 p-0"
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          onClick={() => handleDeleteEntity(entity.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-sans">No entities yet</h3>
                <p className="text-muted-foreground font-serif">Add your first entity to this campaign</p>
              </div>
              <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Entity
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
