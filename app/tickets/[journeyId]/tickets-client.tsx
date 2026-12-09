"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getBookingsByJourneyId, type Booking } from "@/lib/api"
import { cn } from "@/lib/utils"

export function TicketsClient({ journeyId }: { journeyId: string }) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    getBookingsByJourneyId(journeyId)
      .then((response) => {
        if (active) setBookings(response.data ?? [])
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load tickets")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [journeyId])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tickets</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="flex items-center justify-center gap-3 px-4 py-12 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            Loading tickets...
          </div>
        ) : error ? (
          <p className="px-4 py-12 text-center text-sm text-destructive">{error}</p>
        ) : bookings.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">
            No tickets found for this train.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" role="grid">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {["Seat", "Passenger", "Email", "Booking", "Payment", "Fare", "Reserved"].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-4 font-mono text-sm font-medium">{booking.seatNumber}</td>
                    <td className="px-4 py-4 text-sm">{booking.passengerName}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{booking.passengerEmail}</td>
                    <td className="px-4 py-4">
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        booking.status === "CONFIRMED"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      )}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        booking.paymentStatus === "SUCCEEDED"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      )}>
                        {booking.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: booking.currency,
                        minimumFractionDigits: 2,
                      }).format(booking.amountMinor / 100)}
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {new Date(booking.reservedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
