"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { AlertCircle, ArrowLeft, Clock, CreditCard, DollarSign, Loader2, MapPin, Ticket, Train } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { apiRequest, getBookingById, getJourneyById, type Booking, type Journey } from "@/lib/api"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const formatMoney = (amountMinor: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amountMinor / 100)

function PaymentReview() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const idsParam = searchParams?.get("ids") || ""
  const journeyId = searchParams?.get("journeyId") || ""
  const paymentStatus = searchParams?.get("status") || ""
  const bookingIds = idsParam.split(",").filter(Boolean)

  const [journey, setJourney] = useState<Journey | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    if (bookingIds.length === 0) return

    let cancelled = false
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [journeyResponse, savedBookings] = await Promise.all([
          journeyId ? getJourneyById(journeyId) : Promise.resolve(null),
          Promise.all(bookingIds.map((id) => getBookingById(id))),
        ])
        if (!cancelled) {
          setJourney(journeyResponse?.data ?? null)
          setBookings(savedBookings)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load your booking")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsParam, journeyId])

  const handlePayNow = async () => {
    if (bookings.length === 0) return
    setPaying(true)
    try {
      const response = await apiRequest<{ url?: string }>("/payments/init", {
        method: "POST",
        body: JSON.stringify({
          bookingIds: bookings.map((booking) => booking.id),
          journeyId: journey?._id ?? bookings[0]?.journeyId,
          amountMinor: bookings.reduce((sum, booking) => sum + booking.amountMinor, 0),
          currency: bookings[0]?.currency,
        }),
      })
      if (!response.url) throw new Error("Payment gateway did not return a checkout URL")

      const gatewayUrl = new URL(response.url)
      if (!["http:", "https:"].includes(gatewayUrl.protocol)) {
        throw new Error("Invalid payment gateway URL")
      }
      window.location.assign(gatewayUrl.toString())
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start payment")
      setPaying(false)
    }
  }

  if (bookingIds.length === 0) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-16">
        <Card className="border-destructive">
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto size-12 text-destructive mb-4" />
            <h1 className="text-xl font-semibold mb-2">Unable to review booking</h1>
            <p className="text-muted-foreground mb-6">No reservations were found for this checkout.</p>
            <Button variant="outline" onClick={() => router.push("/search")}>
              Back to search
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <Loader2 className="mx-auto size-8 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading your reservation...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || bookings.length === 0) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-16">
        <Card className="border-destructive">
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto size-12 text-destructive mb-4" />
            <h1 className="text-xl font-semibold mb-2">Unable to review booking</h1>
            <p className="text-muted-foreground mb-6">{error || "No bookings found"}</p>
            <Button variant="outline" onClick={() => router.push("/search")}>
              Back to search
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currency = bookings[0]!.currency
  const totalMinor = bookings.reduce((sum, booking) => sum + booking.amountMinor, 0)
  const statusStyles: Record<string, string> = {
    success: "bg-green-50 text-green-700 border-green-200",
    failed: "bg-destructive/5 text-destructive border-destructive/20",
    cancelled: "bg-amber-50 text-amber-700 border-amber-200",
  }

  return (
    <div className="mx-auto max-w-[800px] px-4 py-12">
      <Link
        href="/search"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="size-4" />
        Back to search results
      </Link>

      <div className="space-y-6">
        <header>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground">Review &amp; Pay</h1>
          <p className="mt-2 text-muted-foreground">
            Your seats are reserved. Review the details below before paying.
          </p>
        </header>

        {paymentStatus && statusStyles[paymentStatus] && (
          <div className={cn("rounded-xl border px-4 py-3 text-sm", statusStyles[paymentStatus])}>
            {paymentStatus === "success"
              ? "Payment completed successfully."
              : paymentStatus === "failed"
                ? "The payment failed. You can try again with Pay now."
                : "The payment was cancelled. Your reservation is still held."}
          </div>
        )}

        {journey && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Train className="size-5 text-primary" />
                {journey.code}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <span className="font-medium">{journey.origin} → {journey.destination}</span>
                <span className="text-muted-foreground">· {journey.travelDate}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="size-4" />
                <span>
                  {new Date(journey.departureAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  {" – "}
                  {new Date(journey.arrivalAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ticket className="size-5 text-primary" />
              Reservations ({bookings.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {bookings.map((booking) => (
              <div key={booking.id} className="rounded-xl border border-border/50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium">{booking.passengerName}</p>
                    <p className="text-sm text-muted-foreground truncate">{booking.passengerEmail}</p>
                    <p className="text-xs text-muted-foreground mt-1 font-mono">ID: {booking.id}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold">{formatMoney(booking.amountMinor, booking.currency)}</p>
                    <p className="text-xs text-muted-foreground">Seat {booking.seatNumber}</p>
                    <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                      {booking.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex justify-between items-baseline border-t pt-4">
              <span className="text-sm text-muted-foreground">Total to pay</span>
              <span className="text-2xl font-bold">{formatMoney(totalMinor, currency)}</span>
            </div>
          </CardContent>
        </Card>

        <Button className="w-full" size="lg" onClick={handlePayNow} disabled={paying}>
          {paying ? <Loader2 className="mr-2 size-4 animate-spin" /> : <CreditCard className="mr-2 size-4" />}
          {paying ? "Redirecting to payment..." : "Pay now"}
        </Button>

        <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
          <DollarSign className="size-3.5" />
          You will be redirected to our secure payment gateway to complete the purchase.
        </p>
      </div>
    </div>
  )
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[800px] px-4 py-16">
          <Card>
            <CardContent className="py-16 text-center">
              <Loader2 className="mx-auto size-8 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Loading your reservation...</p>
            </CardContent>
          </Card>
        </div>
      }
    >
      <PaymentReview />
    </Suspense>
  )
}
