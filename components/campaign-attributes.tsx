"use client"

import type React from "react"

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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Tag } from "lucide-react"

interface CampaignAttribute {
  id: number
  name: string
  description: string
  createdAt: string
}

interface UseCase {
  id: number
  name: string
  description: string
}

interface CampaignAttributesProps {
  useCase: UseCase
}

export function CampaignAttributes({ useCase }: CampaignAttributesProps) {
  const [attributes, setAttributes] = useState<CampaignAttribute[]>([
    {
      id: 1,
      name: "High Wealth",
      description: "Individual has high net worth or significant disposable income",
      createdAt: "2024-01-15T10:00:00Z",
    },
    {
      id: 2,
      name: "Decision Maker",
      description: "Person has authority to make purchasing decisions",
      createdAt: "2024-01-15T10:05:00Z",
    },
    {
      id: 3,
      name: "Known Team",
      description: "Person is known to our team or has existing relationship",
      createdAt: "2024-01-15T10:10:00Z",
    },
    {
      id: 4,
      name: "Budget Authority",
      description: "Individual controls or influences budget allocation",
      createdAt: "2024-01-15T10:15:00Z",
    },
  ])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAttribute, setEditingAttribute] = useState<CampaignAttribute | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingAttribute) {
      // Update existing attribute
      setAttributes((prev) =>
        prev.map((attr) =>
          attr.id === editingAttribute.id ? { ...attr, name: formData.name, description: formData.description } : attr,
        ),
      )
    } else {
      // Add new attribute
      const newAttribute: CampaignAttribute = {
        id: Date.now(),
        name: formData.name,
        description: formData.description,
        createdAt: new Date().toISOString(),
      }
      setAttributes((prev) => [...prev, newAttribute])
    }

    setFormData({ name: "", description: "" })
    setEditingAttribute(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (attribute: CampaignAttribute) => {
    setEditingAttribute(attribute)
    setFormData({
      name: attribute.name,
      description: attribute.description,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setAttributes((prev) => prev.filter((attr) => attr.id !== id))
  }

  const openAddDialog = () => {
    setEditingAttribute(null)
    setFormData({ name: "", description: "" })
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold font-sans">Campaign Attributes</h3>
          <p className="text-muted-foreground font-serif">
            Define attributes that will be extracted for prospects in this campaign
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Attribute
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-sans">
                {editingAttribute ? "Edit Attribute" : "Add New Attribute"}
              </DialogTitle>
              <DialogDescription className="font-serif">
                Define an attribute that will be extracted for prospects in this campaign.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="font-serif">
                    Attribute Name
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., High Wealth, Decision Maker"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="font-serif">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this attribute represents..."
                    rows={3}
                    required
                  />
                </div>
              </div>
              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">{editingAttribute ? "Update" : "Add"} Attribute</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {attributes.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="font-sans flex items-center gap-2">
              <Tag className="h-5 w-5" />
              Defined Attributes ({attributes.length})
            </CardTitle>
            <CardDescription className="font-serif">
              These attributes will be extracted for each prospect found in campaign jobs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-serif">Name</TableHead>
                  <TableHead className="font-serif">Description</TableHead>
                  <TableHead className="font-serif">Created</TableHead>
                  <TableHead className="font-serif w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attributes.map((attribute) => (
                  <TableRow key={attribute.id}>
                    <TableCell>
                      <Badge variant="secondary" className="font-sans">
                        {attribute.name}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-serif text-sm">{attribute.description}</TableCell>
                    <TableCell className="font-serif text-sm text-muted-foreground">
                      {new Date(attribute.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(attribute)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(attribute.id)}>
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
                <Tag className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-sans">No attributes defined</h3>
                <p className="text-muted-foreground font-serif">
                  Add attributes to define what data will be extracted for prospects
                </p>
              </div>
              <Button onClick={openAddDialog} className="gap-2">
                <Plus className="h-4 w-4" />
                Add First Attribute
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
