"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2, Train, ArrowLeft, MapPin, Clock, DollarSign, Users, AlertCircle, Plus, Minus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createBooking, deleteBooking, getJourneyById, type Journey } from "@/lib/api"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useSession } from "@/components/session-provider"

interface Passenger {
  name: string
  email?: string
  age?: number
  gender?: "male" | "female" | "other"
}

export default function BookingPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user, loading: sessionLoading } = useSession()
  const journeyId = params.journeyId as string
  const passengersFromSearch = parseInt(searchParams?.get("passengers") || "1", 10)
  const searchFrom = searchParams?.get("from") || ""
  const searchTo = searchParams?.get("to") || ""
  const searchDate = searchParams?.get("departureDate") || ""

  const [journey, setJourney] = useState<Journey | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [passengers, setPassengers] = useState(passengersFromSearch)
  const [booking, setBooking] = useState(false)
  const [passengerList, setPassengerList] = useState<Passenger[]>([])
  const initializedRef = useRef(false)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!sessionLoading && !user) {
      const currentPath = `/booking/${journeyId}${window.location.search}`
      const loginUrl = `/login?next=${encodeURIComponent(currentPath)}`
      router.push(loginUrl)
    }
  }, [user, sessionLoading, journeyId, router])

  // Initialize passenger list when user or passengers count changes
  useEffect(() => {
    if (user && !initializedRef.current) {
      const initialPassengers: Passenger[] = Array.from({ length: passengers }, (_, i) => ({
        name: i === 0 ? user.email.split("@")[0] : "",
        email: i === 0 ? user.email : "",
        age: undefined,
        gender: undefined,
      }))
      setPassengerList(initialPassengers)
      initializedRef.current = true
    }
  }, [user, passengers])

  useEffect(() => {
    const fetchJourney = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await getJourneyById(journeyId)
        setJourney(response.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load train details")
      } finally {
        setLoading(false)
      }
    }

    fetchJourney()
  }, [journeyId])

  const updatePassenger = (index: number, field: keyof Passenger, value: string | number | undefined) => {
    setPassengerList((prev) => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [field]: value }
      return updated
    })
  }

  const handleBooking = async () => {
    if (!journey || !user) return

    if (passengers < 1 || passengers > journey.seatCapacity) {
      toast.error(`Please select 1-${journey.seatCapacity} passengers`)
      return
    }

    const selectedPassengers = passengerList.slice(0, passengers)
    if (selectedPassengers.some((p) => !p?.name?.trim())) {
      toast.error("Please fill in names for all passengers")
      return
    }

    setBooking(true)
    const createdBookingIds: string[] = []

    try {
      // One booking = one seat = one ticket. Save each passenger separately.
      for (let i = 0; i < selectedPassengers.length; i++) {
        const passenger = selectedPassengers[i]!
        const saved = await createBooking(
          {
            journeyId: journey._id,
            seatNumber: i + 1,
            passengerName: passenger.name.trim(),
            passengerEmail: passenger.email?.trim() || user.email,
          },
          crypto.randomUUID()
        )
        createdBookingIds.push(saved.id)
      }

      const query = new URLSearchParams({
        ids: createdBookingIds.join(","),
        journeyId: journey._id,
      })
      await router.push(`/payment?${query.toString()}`)
    } catch (err) {
      // Roll back the reservations created so far so seats are not left held.
      await Promise.allSettled(createdBookingIds.map((id) => deleteBooking(id)))
      toast.error(err instanceof Error ? err.message : "Booking failed")
    } finally {
      setBooking(false)
    }
  }

  const goBackToSearch = () => {
    router.back()
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-12">
        <Link href="#" onClick={(e) => { e.preventDefault(); router.back(); }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="size-4" />
          Back to search
        </Link>
        <Card>
          <CardContent className="py-12 text-center">
            <Loader2 className="mx-auto size-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading train details...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !journey) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-12">
        <Link href="#" onClick={(e) => { e.preventDefault(); router.back(); }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="size-4" />
          Back to search
        </Link>
        <Card className="border-destructive">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="mx-auto size-12 text-destructive mb-4" />
            <h2 className="text-xl font-semibold mb-2">Unable to load train</h2>
            <p className="text-muted-foreground mb-4">{error || "Train not found"}</p>
            <Button onClick={goBackToSearch} variant="outline">
              <ArrowLeft className="mr-2 size-4" />
              Back to search
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const totalPrice = (journey.fareMinor * passengers) / 100
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: journey.currency,
    minimumFractionDigits: 2
  }).format(totalPrice)

  const departureDate = new Date(journey.departureAt)
  const arrivalDate = new Date(journey.arrivalAt)

  const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
  ] as const

  return (
    <div className="mx-auto max-w-[800px] px-4 py-12">
      <Link href="#" onClick={(e) => { e.preventDefault(); goBackToSearch(); }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="size-4" />
        Back to search results
      </Link>

      <div className="space-y-6">
        {/* Journey Summary */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Train className="size-5" />
                {journey.code}
              </CardTitle>
              <span className={cn(
                "text-xs px-2 py-0.5 rounded-full",
                journey.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
              )}>
                {journey.active ? "Active" : "Inactive"}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="flex items-center gap-4 text-muted-foreground">
              <MapPin className="size-5 shrink-0 text-primary" />
              <div>
                <p className="font-medium text-foreground">{journey.origin} → {journey.destination}</p>
                <p className="text-sm">{journey.travelDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <Clock className="size-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Departure</p>
                  <p className="font-mono text-sm">{departureDate.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <Clock className="size-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Arrival</p>
                  <p className="font-mono text-sm">{arrivalDate.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <DollarSign className="size-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Price per passenger</p>
                <p className="font-mono text-sm font-semibold">
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: journey.currency, minimumFractionDigits: 2 }).format(journey.fareMinor / 100)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <Users className="size-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Available seats</p>
                <p className="font-mono text-sm font-semibold">{journey.seatCapacity} seats</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Passenger Information Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-5 text-primary" />
              Passenger Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-0">
            <div className="space-y-2">
              <Label htmlFor="passengers">Number of Passengers</Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  disabled={passengers <= 1 || booking}
                  aria-label="Decrease passengers"
                >
                  <Minus className="size-4" />
                </Button>
                <Input
                  id="passengers"
                  type="number"
                  min={1}
                  max={journey.seatCapacity}
                  value={passengers}
                  onChange={(e) => setPassengers(Math.min(journey.seatCapacity, Math.max(1, parseInt(e.target.value) || 1)))}
                  className="w-24 text-center text-lg font-mono"
                  disabled={booking}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setPassengers(Math.min(journey.seatCapacity, passengers + 1))}
                  disabled={passengers >= journey.seatCapacity || booking}
                  aria-label="Increase passengers"
                >
                  <Plus className="size-4" />
                </Button>
                <span className="text-sm text-muted-foreground ml-2">(max {journey.seatCapacity})</span>
              </div>
            </div>

            {/* Passenger Fields */}
            <div className="space-y-4">
              {Array.from({ length: passengers }, (_, i) => (
                <div key={i} className="rounded-xl border border-border/50 bg-white p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                      {i + 1}
                    </div>
                    <h4 className="font-medium text-foreground">
                      Passenger {i + 1} {i === 0 && "(Primary)"}
                    </h4>
                    {i === 0 && user && (
                      <span className="ml-auto text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                        Signed in as {user.email}
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`passenger-name-${i}`}>Full Name <span className="text-destructive">*</span></Label>
                      <Input
                        id={`passenger-name-${i}`}
                        type="text"
                        placeholder={i === 0 ? "Your name" : `Passenger ${i + 1} name`}
                        value={passengerList[i]?.name || ""}
                        onChange={(e) => updatePassenger(i, "name", e.target.value)}
                        className="min-h-11"
                        disabled={booking}
                        required
                      />
                    </div>
                    
                    {(i === 0 && user) ? (
                      <div className="space-y-2">
                        <Label htmlFor={`passenger-email-${i}`}>Email</Label>
                        <Input
                          id={`passenger-email-${i}`}
                          type="email"
                          value={user.email}
                          disabled
                          className="min-h-11 bg-muted/50"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor={`passenger-email-${i}`}>Email</Label>
                        <Input
                          id={`passenger-email-${i}`}
                          type="email"
                          placeholder="optional@email.com"
                          value={passengerList[i]?.email || ""}
                          onChange={(e) => updatePassenger(i, "email", e.target.value)}
                          className="min-h-11"
                          disabled={booking}
                        />
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <Label htmlFor={`passenger-age-${i}`}>Age</Label>
                      <Input
                        id={`passenger-age-${i}`}
                        type="number"
                        placeholder="Age"
                        min={1}
                        max={120}
                        value={passengerList[i]?.age || ""}
                        onChange={(e) => updatePassenger(i, "age", e.target.value ? parseInt(e.target.value) : undefined)}
                        className="min-h-11"
                        disabled={booking}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor={`passenger-gender-${i}`}>Gender</Label>
                      <select
                        id={`passenger-gender-${i}`}
                        value={passengerList[i]?.gender || ""}
                        onChange={(e) => updatePassenger(i, "gender", e.target.value as "male" | "female" | "other" || undefined)}
                        className="min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        disabled={booking}
                      >
                        <option value="">Select gender</option>
                        {genderOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-muted-foreground">
                  {passengers} passenger{passengers > 1 ? "s" : ""} × {new Intl.NumberFormat("en-US", { style: "currency", currency: journey.currency, minimumFractionDigits: 2 }).format(journey.fareMinor / 100)}
                </span>
                <span className="text-2xl font-bold text-foreground">{formattedPrice}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total price</p>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleBooking}
              disabled={booking || !journey.active || passengers < 1}
            >
              {booking && <Loader2 className="mr-2 size-4 animate-spin" />}
              {booking ? "Booking..." : "Proceed to Booking"}
            </Button>

            {!journey.active && (
              <p className="text-center text-sm text-destructive">
                This train is currently inactive and cannot be booked.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Search context reminder */}
        {searchFrom && searchTo && searchDate && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <p className="text-sm text-primary flex items-center gap-2">
                <ArrowLeft className="size-4" />
                Your search: <span className="font-medium">{searchFrom}</span> → <span className="font-medium">{searchTo}</span> on <span className="font-medium">{searchDate}</span>
              </p>
              <p className="text-xs text-primary/80 mt-1">Click &ldquo;Back to search results&rdquo; to see all matching trains</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}