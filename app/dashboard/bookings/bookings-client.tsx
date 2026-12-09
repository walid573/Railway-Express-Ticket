"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Loader2, Ticket } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useSession } from "@/components/session-provider"
import { getMyBookings, type Booking } from "@/lib/api"
import { cn } from "@/lib/utils"

type BookingGroup = {
  key: string
  bookings: Booking[]
}

/** A multi-seat checkout creates one booking per seat. Group them by the
 *  transaction id they share so they appear as a single booking. */
function groupBookings(bookings: Booking[]): BookingGroup[] {
  const groups = new Map<string, Booking[]>()
  for (const booking of bookings) {
    const key = booking.tranId ? `txn:${booking.tranId}` : `booking:${booking.id}`
    const existing = groups.get(key)
    if (existing) existing.push(booking)
    else groups.set(key, [booking])
  }
  return Array.from(groups, ([key, items]) => ({ key, bookings: items }))
}

const money = (amountMinor: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amountMinor / 100)

export function BookingsClient() {
  const { user, loading: sessionLoading } = useSession()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (sessionLoading) return
    if (!user) return

    let active = true

    // getMyBookings sends the signed-in user's token; the server scopes the
    // results to that user, so another passenger's bookings cannot appear here.
    getMyBookings()
      .then((response) => {
        if (active) setBookings(response.data ?? [])
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load bookings")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [sessionLoading, user])

  const showLoading = sessionLoading || (user !== null && loading)

  if (showLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center gap-3 px-4 py-16 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading your bookings...
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <p className="text-base font-medium text-foreground">Sign in to see your bookings</p>
          <Link href="/login" className={buttonVariants({ size: "default" })}>
            Sign in
          </Link>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="px-4 py-16 text-center text-sm text-destructive">{error}</CardContent>
      </Card>
    )
  }

  if (bookings.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <div className="inline-flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Ticket className="size-6" aria-hidden="true" />
          </div>
          <p className="text-base font-medium text-foreground">No bookings to show yet</p>
          <p className="max-w-[52ch] text-sm text-muted-foreground">
            Once you book a ticket, its details and payment status will appear here.
          </p>
          <Link href="/search" className={buttonVariants({ size: "default" })}>
            Search trains
          </Link>
        </CardContent>
      </Card>
    )
  }

  const groups = groupBookings(bookings)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your tickets</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full" role="grid">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {["Booking", "Journey", "Seats", "Passengers", "Booking status", "Payment", "Fare", "Reserved"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {groups.map((group) => {
                const first = group.bookings[0]
                const status = group.bookings.every((item) => item.status === "CONFIRMED")
                  ? "CONFIRMED"
                  : first.status
                const paymentStatus = group.bookings.every(
                  (item) => item.paymentStatus === "SUCCEEDED"
                )
                  ? "SUCCEEDED"
                  : first.paymentStatus
                const totalMinor = group.bookings.reduce((sum, item) => sum + item.amountMinor, 0)
                const reservedAt = group.bookings.reduce(
                  (earliest, item) => (item.createdAt < earliest ? item.createdAt : earliest),
                  first.createdAt
                )

                return (
                  <tr key={group.key} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-4 font-mono text-xs text-muted-foreground">
                      {first.tranId ?? first.id}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <Link
                        href={`/tickets/${first.journeyId}`}
                        className="text-primary underline underline-offset-2"
                      >
                        View tickets
                      </Link>
                    </td>
                    <td className="px-4 py-4 font-mono text-sm font-medium">
                      {group.bookings.map((item) => item.seatNumber).join(", ")}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <ul className="space-y-2">
                        {group.bookings.map((item) => (
                          <li key={item.id}>
                            <span className="font-medium">{item.passengerName}</span>
                            <span className="text-muted-foreground"> · seat {item.seatNumber}</span>
                            <span className="block text-xs text-muted-foreground">
                              {item.passengerEmail}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-4">
                      <StatusPill value={status} success={status === "CONFIRMED"} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusPill value={paymentStatus} success={paymentStatus === "SUCCEEDED"} />
                    </td>
                    <td className="px-4 py-4 text-sm">{money(totalMinor, first.currency)}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {new Date(reservedAt).toLocaleString()}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

function StatusPill({ value, success }: { value: string; success: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        success ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
      )}
    >
      {value}
    </span>
  )
}
