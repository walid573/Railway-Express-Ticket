"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { getAccessToken } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Train, Ticket, User, Settings } from "lucide-react"
import Link from "next/link"

const navItems = [
  { label: "Search trains", href: "/#ticket-search", icon: Train },
  { label: "My bookings", href: "/dashboard/bookings", icon: Ticket },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
] as const

export function DashboardClient() {
  const router = useRouter()

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      router.push("/login?next=/dashboard")
    }
  }, [router])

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