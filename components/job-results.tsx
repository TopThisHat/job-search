"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ArrowLeft, Search, ExternalLink, SortAsc, Filter, Download, Columns } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface JobResult {
  id: number
  jobId: number
  entityId: number
  name: string
  description: string
  aiTakeaways: string // Renamed from textField to aiTakeaways
  links: string[]
  attributes: Array<{
    attributeId: number
    name: string
    value: number
  }>
  total: number
}

interface JobResultsProps {
  jobId: number
  onBack: () => void
}

export function JobResults({ jobId, onBack }: JobResultsProps) {
  const [results, setResults] = useState<JobResult[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortField, setSortField] = useState<"name" | "total">("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [totalFilter, setTotalFilter] = useState<"all" | "high" | "medium" | "low">("all")
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [expandedView, setExpandedView] = useState(false)
  const [userNotes, setUserNotes] = useState<Record<number, string>>({})
  const [editingNote, setEditingNote] = useState<number | null>(null)

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch(`/api/jobs/${jobId}/results`)
        const data = await response.json()
        if (data.success) {
          setResults(data.results)

          const notePromises = data.results.map(async (result: JobResult) => {
            const noteResponse = await fetch(`/api/user-notes?entityId=${result.entityId}`)
            const noteData = await noteResponse.json()
            return { entityId: result.entityId, note: noteData.note || "" }
          })

          const notes = await Promise.all(notePromises)
          const notesMap = notes.reduce(
            (acc, { entityId, note }) => {
              acc[entityId] = note
              return acc
            },
            {} as Record<number, string>,
          )

          setUserNotes(notesMap)
        }
      } catch (error) {
        console.error("[v0] Failed to fetch job results:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [jobId])

  const uniqueAttributes = Array.from(new Set(results.flatMap((result) => result.attributes.map((attr) => attr.name))))

  const filteredAndSortedResults = results
    .filter((result) => {
      if (searchTerm && !result.name.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false
      }

      if (totalFilter !== "all") {
        const maxTotal = Math.max(...results.map((r) => r.total))
        const threshold = maxTotal / 3
        switch (totalFilter) {
          case "high":
            if (result.total < threshold * 2) return false
            break
          case "medium":
            if (result.total < threshold || result.total >= threshold * 2) return false
            break
          case "low":
            if (result.total >= threshold) return false
            break
        }
      }

      if (selectedAttributes.length > 0) {
        const hasSelectedAttribute = result.attributes.some(
          (attr) => selectedAttributes.includes(attr.name) && attr.value === 1,
        )
        if (!hasSelectedAttribute) return false
      }

      return true
    })
    .sort((a, b) => {
      const aValue = sortField === "name" ? a.name : a.total
      const bValue = sortField === "name" ? b.name : b.total

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
      }

      return sortDirection === "asc" ? (aValue as number) - (bValue as number) : (bValue as number) - (aValue as number)
    })

  const handleSort = (field: "name" | "total") => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const handleAttributeFilter = (attributeName: string, checked: boolean) => {
    if (checked) {
      setSelectedAttributes([...selectedAttributes, attributeName])
    } else {
      setSelectedAttributes(selectedAttributes.filter((attr) => attr !== attributeName))
    }
  }

  const saveUserNote = async (entityId: number, note: string) => {
    try {
      await fetch("/api/user-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityId, note }),
      })

      setUserNotes((prev) => ({ ...prev, [entityId]: note }))
      setEditingNote(null)
    } catch (error) {
      console.error("[v0] Failed to save note:", error)
    }
  }

  const exportResults = () => {
    const headers = expandedView
      ? ["Name", "Description", "Total", "AI Takeaways", "User Notes", "Links", ...uniqueAttributes]
      : ["Name", "Description", "Total", "AI Takeaways", "User Notes", "Links", "Attributes"]

    const rows = filteredAndSortedResults.map((result) => {
      if (expandedView) {
        return [
          `"${result.name}"`,
          `"${result.description}"`,
          result.total,
          `"${result.aiTakeaways}"`,
          `"${userNotes[result.entityId] || ""}"`,
          `"${result.links.join("; ")}"`,
          ...uniqueAttributes.map((attrName) => {
            const attr = result.attributes.find((a) => a.name === attrName)
            return attr ? attr.value : 0
          }),
        ]
      } else {
        return [
          `"${result.name}"`,
          `"${result.description}"`,
          result.total,
          `"${result.aiTakeaways}"`,
          `"${userNotes[result.entityId] || ""}"`,
          `"${result.links.join("; ")}"`,
          `"${result.attributes.map((attr) => `${attr.name}: ${attr.value}`).join("; ")}"`,
        ]
      }
    })

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `job-${jobId}-results.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalResults = results.length
  const filteredResults = filteredAndSortedResults.length
  const averageTotal =
    results.length > 0 ? (results.reduce((sum, r) => sum + r.total, 0) / results.length).toFixed(1) : 0
  const maxTotal = results.length > 0 ? Math.max(...results.map((r) => r.total)) : 0

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>
        <div className="text-center py-12">
          <p className="text-muted-foreground font-serif">Loading job results...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground font-sans">Job Results</h2>
          <p className="text-muted-foreground font-serif">
            Job #{jobId} • Showing {filteredResults} of {totalResults} prospects
          </p>
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search prospects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Button variant="outline" onClick={() => setExpandedView(!expandedView)} className="gap-2 bg-transparent">
            <Columns className="h-4 w-4" />
            {expandedView ? "Condensed" : "Expanded"} View
          </Button>
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2 bg-transparent">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Export Options</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={exportResults}>
                <Download className="h-4 w-4 mr-2" />
                Export as CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Total Prospects</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">{totalResults}</div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Filtered Prospects</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">{filteredResults}</div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Average Score</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">{averageTotal}</div>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground font-serif">Max Score</CardTitle>
            <div className="text-2xl font-bold text-foreground font-sans">{maxTotal}</div>
          </CardHeader>
        </Card>
      </div>

      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle className="font-sans">Advanced Filters</CardTitle>
            <CardDescription className="font-serif">
              Refine your results with detailed filtering options
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="font-serif">Filter by Total Score</Label>
                <Select value={totalFilter} onValueChange={(value: any) => setTotalFilter(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select total range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Totals</SelectItem>
                    <SelectItem value="high">High ({Math.ceil((maxTotal / 3) * 2)}+)</SelectItem>
                    <SelectItem value="medium">
                      Medium ({Math.ceil(maxTotal / 3)}-{Math.ceil((maxTotal / 3) * 2) - 1})
                    </SelectItem>
                    <SelectItem value="low">Low (0-{Math.ceil(maxTotal / 3) - 1})</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="font-serif">Filter by Attributes (value = 1)</Label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {uniqueAttributes.map((attrName) => (
                    <div key={attrName} className="flex items-center space-x-2">
                      <Checkbox
                        id={attrName}
                        checked={selectedAttributes.includes(attrName)}
                        onCheckedChange={(checked) => handleAttributeFilter(attrName, checked as boolean)}
                      />
                      <Label htmlFor={attrName} className="text-sm font-serif">
                        {attrName}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setTotalFilter("all")
                  setSelectedAttributes([])
                  setSearchTerm("")
                }}
              >
                Clear All Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-sans">Prospect Results</CardTitle>
              <CardDescription className="font-serif">
                {expandedView
                  ? "Expanded view with individual attribute columns"
                  : "Condensed view with grouped attributes"}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor="view-toggle" className="text-sm font-serif">
                Expand Attributes
              </Label>
              <Switch id="view-toggle" checked={expandedView} onCheckedChange={setExpandedView} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("name")}
                    className="h-auto p-0 font-semibold hover:bg-transparent gap-1"
                  >
                    Name
                    {sortField === "name" && (
                      <SortAsc className={`h-4 w-4 ${sortDirection === "desc" ? "rotate-180" : ""}`} />
                    )}
                  </Button>
                </TableHead>
                <TableHead>Description</TableHead>
                {expandedView ? (
                  uniqueAttributes.map((attrName) => (
                    <TableHead key={attrName} className="text-center">
                      {attrName}
                    </TableHead>
                  ))
                ) : (
                  <TableHead>Attributes</TableHead>
                )}
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort("total")}
                    className="h-auto p-0 font-semibold hover:bg-transparent gap-1"
                  >
                    Total
                    {sortField === "total" && (
                      <SortAsc className={`h-4 w-4 ${sortDirection === "desc" ? "rotate-180" : ""}`} />
                    )}
                  </Button>
                </TableHead>
                <TableHead>AI Takeaways</TableHead> {/* Renamed from Notes */}
                <TableHead>User Notes</TableHead> {/* Added separate user notes column */}
                <TableHead>Links</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedResults.map((result) => (
                <TableRow key={result.id}>
                  <TableCell className="font-medium font-sans">{result.name}</TableCell>
                  <TableCell className="text-muted-foreground font-serif">{result.description}</TableCell>
                  {expandedView ? (
                    uniqueAttributes.map((attrName) => {
                      const attr = result.attributes.find((a) => a.name === attrName)
                      const value = attr ? attr.value : 0
                      return (
                        <TableCell key={attrName} className="text-center">
                          <Badge
                            variant={value === 1 ? "default" : "secondary"}
                            className="w-8 h-6 text-xs justify-center"
                          >
                            {value}
                          </Badge>
                        </TableCell>
                      )
                    })
                  ) : (
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {result.attributes.map((attr) => (
                          <Badge
                            key={attr.attributeId}
                            variant={attr.value === 1 ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {attr.name}: {attr.value}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                  )}
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      {result.total}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="text-sm text-muted-foreground font-serif truncate" title={result.aiTakeaways}>
                      {result.aiTakeaways}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    {editingNote === result.entityId ? (
                      <div className="flex gap-2">
                        <Input
                          value={userNotes[result.entityId] || ""}
                          onChange={(e) => setUserNotes((prev) => ({ ...prev, [result.entityId]: e.target.value }))}
                          className="text-sm"
                          placeholder="Add your notes..."
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              saveUserNote(result.entityId, userNotes[result.entityId] || "")
                            }
                            if (e.key === "Escape") {
                              setEditingNote(null)
                            }
                          }}
                        />
                        <Button
                          size="sm"
                          onClick={() => saveUserNote(result.entityId, userNotes[result.entityId] || "")}
                        >
                          Save
                        </Button>
                      </div>
                    ) : (
                      <div
                        className="text-sm text-muted-foreground font-serif cursor-pointer hover:bg-muted/50 p-1 rounded min-h-[24px]"
                        onClick={() => setEditingNote(result.entityId)}
                        title="Click to edit note"
                      >
                        {userNotes[result.entityId] || "Click to add note..."}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {result.links.map((link, index) => (
                        <Button
                          key={index}
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs gap-1"
                          onClick={() => window.open(link, "_blank")}
                        >
                          <ExternalLink className="h-3 w-3" />
                          Link {index + 1}
                        </Button>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredAndSortedResults.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground font-serif">
                {searchTerm || totalFilter !== "all" || selectedAttributes.length > 0
                  ? "No prospects match your filters"
                  : "No prospects available"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
