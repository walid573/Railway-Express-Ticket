"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Search, Plus, Save, X, Loader2, Trash2, Edit2, Ticket } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { 
  getJourneys, 
  createJourney, 
  updateJourney, 
  deleteJourney,
  type Journey,
  type CreateJourneyRequest,
  type UpdateJourneyRequest 
} from "@/lib/api"

interface JourneyFormData {
  code: string
  travelDate: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fareMinor: number
  currency: string
  seatCapacity: number
  active: boolean
}

const currencyOptions = [
  { value: "BDT", label: "BDT - Bangladeshi Taka" },
  { value: "USD", label: "USD - US Dollar" },
  { value: "EUR", label: "EUR - Euro" },
]

export function OperatorJourneysClient() {
  const [journeys, setJourneys] = useState<Journey[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingJourney, setEditingJourney] = useState<Journey | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingJourney, setDeletingJourney] = useState<Journey | null>(null)

  const [formData, setFormData] = useState<JourneyFormData>({
    code: "",
    travelDate: new Date().toISOString().split("T")[0],
    origin: "",
    destination: "",
    departureTime: "08:00",
    arrivalTime: "12:00",
    fareMinor: 50000,
    currency: "BDT",
    seatCapacity: 50,
    active: true,
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const fetchJourneys = useCallback(async () => {
    setLoading(true)

    try {
      const response = await getJourneys()
      setJourneys(response.data ?? [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to fetch journeys")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchJourneys()
  }, [fetchJourneys])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Search is handled server-side if needed
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    
    if (formData.code.length < 2) errors.code = "Code must be at least 2 characters"
    if (formData.code.length > 10) errors.code = "Code must be at most 10 characters"
    if (!formData.travelDate) errors.travelDate = "Travel date is required"
    if (formData.origin.length < 2) errors.origin = "Origin must be at least 2 characters"
    if (formData.origin.length > 50) errors.origin = "Origin must be at most 50 characters"
    if (formData.destination.length < 2) errors.destination = "Destination must be at least 2 characters"
    if (formData.destination.length > 50) errors.destination = "Destination must be at most 50 characters"
    if (!formData.departureTime) errors.departureTime = "Departure time is required"
    if (!formData.arrivalTime) errors.arrivalTime = "Arrival time is required"
    if (formData.fareMinor < 100) errors.fareMinor = "Fare must be at least 1.00"
    if (formData.currency.length !== 3) errors.currency = "Currency must be 3 characters"
    if (formData.seatCapacity < 1) errors.seatCapacity = "Minimum 1 seat"
    if (formData.seatCapacity > 100) errors.seatCapacity = "Maximum 100 seats"

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setSubmitting(true)
    try {
      // Combine date and time for departureAt and arrivalAt
      const departureAt = new Date(`${formData.travelDate}T${formData.departureTime}`)
      const arrivalAt = new Date(`${formData.travelDate}T${formData.arrivalTime}`)

      // Validate arrival is after departure
      if (arrivalAt <= departureAt) {
        toast.error("Arrival time must be after departure time")
        return
      }

      const payload: CreateJourneyRequest = {
        code: formData.code,
        travelDate: formData.travelDate,
        origin: formData.origin,
        destination: formData.destination,
        departureAt: departureAt.toISOString(),
        arrivalAt: arrivalAt.toISOString(),
        fareMinor: formData.fareMinor,
        currency: formData.currency,
        seatCapacity: formData.seatCapacity,
        active: formData.active,
      }

      if (editingJourney) {
        const updatePayload: UpdateJourneyRequest = {
          code: formData.code,
          travelDate: formData.travelDate,
          origin: formData.origin,
          destination: formData.destination,
          departureAt: departureAt.toISOString(),
          arrivalAt: arrivalAt.toISOString(),
          fareMinor: formData.fareMinor,
          currency: formData.currency,
          seatCapacity: formData.seatCapacity,
          active: formData.active,
        }
        await updateJourney(editingJourney._id, updatePayload)
        toast.success("Journey updated successfully")
      } else {
        await createJourney(payload)
        toast.success("Journey created successfully")
      }

      // Reset form and close
      setFormData({
        code: "",
        travelDate: new Date().toISOString().split("T")[0],
        origin: "",
        destination: "",
        departureTime: "08:00",
        arrivalTime: "12:00",
        fareMinor: 50000,
        currency: "BDT",
        seatCapacity: 50,
        active: true,
      })
      setFormErrors({})
      setShowCreateForm(false)
      setEditingJourney(null)
      
      // Refresh journeys
      await fetchJourneys()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : editingJourney ? "Failed to update journey" : "Failed to create journey")
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (journey: Journey) => {
    // Parse the ISO strings to extract date and time
    const departureDate = new Date(journey.departureAt)
    const arrivalDate = new Date(journey.arrivalAt)
    
    setFormData({
      code: journey.code,
      travelDate: journey.travelDate,
      origin: journey.origin,
      destination: journey.destination,
      departureTime: departureDate.toTimeString().slice(0, 5),
      arrivalTime: arrivalDate.toTimeString().slice(0, 5),
      fareMinor: journey.fareMinor,
      currency: journey.currency,
      seatCapacity: journey.seatCapacity,
      active: journey.active,
    })
    setEditingJourney(journey)
    setShowCreateForm(true)
    setFormErrors({})
  }

  const handleDeleteClick = (journey: Journey) => {
    setDeletingJourney(journey)
  }

  const confirmDelete = async () => {
    if (!deletingJourney) return
    
    const journeyToDelete = deletingJourney
    setDeletingJourney(null)
    
    try {
      await deleteJourney(journeyToDelete._id)
      toast.success("Journey deleted successfully")
      await fetchJourneys()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete journey")
    }
  }

  const handleNewJourney = () => {
    setFormData({
      code: "",
      travelDate: new Date().toISOString().split("T")[0],
      origin: "",
      destination: "",
      departureTime: "08:00",
      arrivalTime: "12:00",
      fareMinor: 50000,
      currency: "BDT",
      seatCapacity: 50,
      active: true,
    })
    setEditingJourney(null)
    setShowCreateForm(true)
    setFormErrors({})
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount / 100)
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const updateFormField = (field: keyof JourneyFormData, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error for this field when user types
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: "" }))
    }
  }

  if (loading && journeys.length === 0) {
    return (
      <div className="mx-auto max-w-[1200px]">
        <header className="mb-8">
          <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            Manage Journeys
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Create and manage train journeys.
          </p>
        </header>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-20 bg-muted rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            Manage Journeys
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Create and manage train journeys. All fields are required unless marked optional.
          </p>
        </div>
        <Button
          onClick={handleNewJourney}
          className="gap-2"
          size="lg"
        >
          <Plus className="size-4" />
          Create Journey
        </Button>
      </header>

      {/* Create/Edit Journey Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => { setShowCreateForm(false); setEditingJourney(null); }}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-xl" onClick={(e) => e.stopPropagation()}>
            <Card className="border-none shadow-none">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl">{editingJourney ? "Edit Journey" : "Create New Journey"}</CardTitle>
                    <CardDescription>
                      {editingJourney 
                        ? "Update the journey details below."
                        : "Fill in all details to create a new train journey."}
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => { setShowCreateForm(false); setEditingJourney(null); }}>
                    <X className="size-5" />
                  </Button>
                </div>
              </CardHeader>
              <form onSubmit={onSubmit} className="space-y-6 p-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="code">Service Code</Label>
                    <Input
                      id="code"
                      placeholder="e.g., REX-101"
                      value={formData.code}
                      onChange={(e) => updateFormField("code", e.target.value)}
                      disabled={submitting}
                    />
                    <p className="text-sm text-muted-foreground">
                      Unique identifier for this service (2-10 characters)
                    </p>
                    {formErrors.code && <p className="text-sm text-destructive">{formErrors.code}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="travelDate">Travel Date</Label>
                    <Input
                      id="travelDate"
                      type="date"
                      value={formData.travelDate}
                      onChange={(e) => updateFormField("travelDate", e.target.value)}
                      disabled={submitting}
                    />
                    {formErrors.travelDate && <p className="text-sm text-destructive">{formErrors.travelDate}</p>}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="origin">Origin Station</Label>
                    <Input
                      id="origin"
                      placeholder="e.g., Dhaka"
                      value={formData.origin}
                      onChange={(e) => updateFormField("origin", e.target.value)}
                      disabled={submitting}
                    />
                    {formErrors.origin && <p className="text-sm text-destructive">{formErrors.origin}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="destination">Destination Station</Label>
                    <Input
                      id="destination"
                      placeholder="e.g., Chittagong"
                      value={formData.destination}
                      onChange={(e) => updateFormField("destination", e.target.value)}
                      disabled={submitting}
                    />
                    {formErrors.destination && <p className="text-sm text-destructive">{formErrors.destination}</p>}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="departureTime">Departure Time</Label>
                    <Input
                      id="departureTime"
                      type="time"
                      value={formData.departureTime}
                      onChange={(e) => updateFormField("departureTime", e.target.value)}
                      disabled={submitting}
                    />
                    {formErrors.departureTime && <p className="text-sm text-destructive">{formErrors.departureTime}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="arrivalTime">Arrival Time</Label>
                    <Input
                      id="arrivalTime"
                      type="time"
                      value={formData.arrivalTime}
                      onChange={(e) => updateFormField("arrivalTime", e.target.value)}
                      disabled={submitting}
                    />
                    {formErrors.arrivalTime && <p className="text-sm text-destructive">{formErrors.arrivalTime}</p>}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="fareMinor">Fare (Minor Units)</Label>
                    <Input
                      id="fareMinor"
                      type="number"
                      min="100"
                      step="1"
                      value={formData.fareMinor}
                      onChange={(e) => updateFormField("fareMinor", parseInt(e.target.value) || 0)}
                      disabled={submitting}
                    />
                    <p className="text-sm text-muted-foreground">
                      Amount in minor units (e.g., 50000 = 500.00 BDT)
                    </p>
                    {formErrors.fareMinor && <p className="text-sm text-destructive">{formErrors.fareMinor}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={formData.currency} onValueChange={(value) => updateFormField("currency", value ?? formData.currency)} disabled={submitting}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {currencyOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.currency && <p className="text-sm text-destructive">{formErrors.currency}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="seatCapacity">Seat Capacity</Label>
                    <Input
                      id="seatCapacity"
                      type="number"
                      min="1"
                      max="100"
                      step="1"
                      value={formData.seatCapacity}
                      onChange={(e) => updateFormField("seatCapacity", parseInt(e.target.value) || 0)}
                      disabled={submitting}
                    />
                    <p className="text-sm text-muted-foreground">
                      Maximum 100 seats per journey
                    </p>
                    {formErrors.seatCapacity && <p className="text-sm text-destructive">{formErrors.seatCapacity}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="active"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      checked={formData.active}
                      onChange={(e) => updateFormField("active", e.target.checked)}
                      disabled={submitting}
                    />
                    <Label htmlFor="active" className="mb-0 cursor-pointer">
                      Active Journey
                    </Label>
                    <span className="ml-auto text-sm text-muted-foreground">
                      Inactive journeys are hidden from search
                    </span>
                  </div>
                </div>

                <CardFooter className="flex justify-end gap-3 border-t pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => { setShowCreateForm(false); setEditingJourney(null); }}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                    <Save className="size-4" />
                    {editingJourney ? "Update Journey" : "Create Journey"}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingJourney} onOpenChange={(open) => !open && setDeletingJourney(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Journey</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete journey <strong>{deletingJourney?.code}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingJourney(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={!deletingJourney}>
              <Trash2 className="mr-2 size-4" />
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Journeys Table */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">All Journeys</CardTitle>
            <CardDescription>Manage your train services</CardDescription>
          </div>
          <form onSubmit={handleSearch} className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              placeholder="Search journeys..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-[280px]"
              aria-label="Search journeys"
            />
          </form>
        </CardHeader>
        <CardContent className="max-h-[60vh] overflow-y-auto p-0">
          <div className="overflow-x-auto">
            <table className="w-full" role="grid">
              <thead>
                <tr className="sticky top-0 z-10 border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Route
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Schedule
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Fare
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Capacity
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {journeys.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                      No journeys found. Create your first journey to get started.
                    </td>
                  </tr>
                ) : (
                  journeys.map((journey) => (
                    <tr key={journey._id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-mono text-sm font-medium text-foreground">{journey.code}</p>
                          <p className="text-xs text-muted-foreground">{journey.travelDate}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">{journey.origin}</span>
                          <span className="text-muted-foreground text-sm">{journey.destination}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm">{formatDateTime(journey.departureAt)}</span>
                          <span className="text-muted-foreground text-sm">{formatDateTime(journey.arrivalAt)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-medium">{formatCurrency(journey.fareMinor, journey.currency)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm">{journey.seatCapacity} seats</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                          journey.active
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        )}>
                          {journey.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/tickets/${journey._id}`}
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "icon" }),
                              "text-muted-foreground hover:text-foreground"
                            )}
                            aria-label="View tickets"
                          >
                            <Ticket className="size-4" />
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(journey)}
                            className="text-muted-foreground hover:text-foreground"
                            aria-label="Edit journey"
                          >
                            <Edit2 className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteClick(journey)}
                            className="text-muted-foreground hover:text-destructive"
                            aria-label="Delete journey"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}