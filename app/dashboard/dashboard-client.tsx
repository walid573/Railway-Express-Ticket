"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getAccessToken, getAdminStats, getAllBookings, type AdminDashboardStats, type Booking } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Train, Ticket, User, Settings, Activity, CircleCheck } from "lucide-react"
import Link from "next/link"
import { useSession } from "@/components/session-provider"

const navItems = [
  { label: "Search trains", href: "/#ticket-search", icon: Train },
  { label: "My bookings", href: "/dashboard/bookings", icon: Ticket },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
] as const

export function DashboardClient() {
  const router = useRouter()
  const { user } = useSession()
  const [stats, setStats] = useState<AdminDashboardStats | null>(null)
  const [recentBookings, setRecentBookings] = useState<Booking[]>([])

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      router.push("/login?next=/dashboard")
    }
  }, [router])

  useEffect(() => {
    if (user?.role !== "admin") return
    Promise.all([getAdminStats(), getAllBookings()])
      .then(([statsResponse, bookingsResponse]) => {
        setStats(statsResponse)
        setRecentBookings(
          [...bookingsResponse.data]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5)
        )
      })
      .catch(() => {
        setStats(null)
        setRecentBookings([])
      })
  }, [user?.role])

  const formatAmount = (amountMinor: number, currency: string) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(amountMinor / 100)

  const revenue = stats?.payments.succeeded.byCurrency
    .map((entry) => formatAmount(entry.amountMinor, entry.currency))
    .join(" · ") || "No revenue yet"

  return (
    <main className="mx-auto max-w-[1200px]">
      <header className="mb-10">
        <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Manage your bookings, profile and preferences.
        </p>
      </header>

      {stats && (
        <section aria-label="Admin overview" className="mb-10 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total journeys", value: stats.journeys.total, hint: `${stats.journeys.inactive} inactive`, icon: Train },
              { label: "Active journeys", value: stats.journeys.active, hint: "Available for booking", icon: Activity },
              { label: "Bookings", value: stats.bookings.total, hint: `${stats.bookings.byPaymentStatus.SUCCEEDED ?? 0} paid`, icon: Ticket },
              { label: "Successful payments", value: stats.payments.succeeded.count, hint: revenue, icon: CircleCheck },
            ].map((card) => (
              <div key={card.label} className="rounded-lg border border-border bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.label}</p>
                    <p className="mt-2 font-heading text-3xl font-bold text-foreground">{card.value}</p>
                  </div>
                  <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <card.icon className="size-5" aria-hidden="true" />
                  </div>
                </div>
                <p className="mt-3 truncate text-xs text-muted-foreground" title={card.hint}>{card.hint}</p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-white">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-heading text-lg font-bold text-foreground">Recent bookings</h2>
              <p className="mt-1 text-xs text-muted-foreground">Latest reservations across all journeys.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full" role="grid">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    {["Passenger", "Journey", "Seat", "Booking", "Payment", "Amount", "Booked"].map((heading) => (
                      <th key={heading} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">
                        No recent bookings.
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 text-sm">{booking.passengerName}</td>
                        <td className="px-4 py-3">
                          <Link href={`/tickets/${booking.journeyId}`} className="font-mono text-xs text-primary hover:underline">
                            {booking.journeyId.slice(0, 8)}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-mono text-sm">{booking.seatNumber}</td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                            booking.status === "CONFIRMED" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                          )}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                            booking.paymentStatus === "SUCCEEDED" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                          )}>
                            {booking.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">{formatAmount(booking.amountMinor, booking.currency)}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground" title={booking.createdAt}>
                          {new Date(booking.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <nav aria-label="Dashboard sections" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "group flex flex-col items-center gap-3 rounded-lg border border-border bg-white p-6 transition-all duration-100",
              "hover:border-primary hover:shadow-sm hover:-translate-y-0.5"
            )}
          >
            <div className="inline-flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-100 group-hover:bg-primary group-hover:text-white">
              <item.icon className="size-6" aria-hidden="true" />
            </div>
            <span className="text-sm font-medium text-foreground text-center">
              {item.label}
            </span>
          </Link>
        ))}
      </nav>
    </main>
  )
}