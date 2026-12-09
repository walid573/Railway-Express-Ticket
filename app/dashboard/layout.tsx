"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, Train, Ticket, User, Settings, Menu, X, CalendarPlus, Home, MessageCircle } from "lucide-react"
import { useSession } from "@/components/session-provider"

const dashboardNav = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Search trains", href: "/#ticket-search", icon: Train },
  { label: "My bookings", href: "/dashboard/bookings", icon: Ticket },
  { label: "Chat", href: "/dashboard/chat", icon: MessageCircle },
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
] as const

const operatorNav = [
  { label: "Manage Journeys", href: "/dashboard/operator/journeys", icon: CalendarPlus },
] as const

const adminNav = [
  { label: "User Management", href: "/dashboard/admin/users", icon: Users },
  { label: "Manage Journeys", href: "/dashboard/operator/journeys", icon: CalendarPlus },
] as const

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const { user, loading } = useSession()
  const role = user?.role || "passenger"

  if (loading) {
    return null
  }

  return (
    <>
      <div className="flex min-h-screen">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-white transform transition-transform duration-200 md:relative md:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
          aria-label="Dashboard navigation"
        >
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center gap-3 border-b border-border px-4">
              <Link
                href="/"
                className="font-heading text-xl font-bold tracking-tight text-foreground hover:text-primary transition-colors duration-100"
              >
                Railway Express
              </Link>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-6" aria-label="Main navigation">
              <div>
                <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Dashboard
                </p>
                <div className="space-y-1">
                  {dashboardNav.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-100",
                        pathname === item.href
                          ? "bg-primary text-white"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon className="size-5 shrink-0" aria-hidden="true" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              {role === "operator" && (
                <div>
                  <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Operator Portal
                  </p>
                  <div className="space-y-1">
                    {operatorNav.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-100",
                          pathname === item.href
                            ? "bg-primary text-white"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        )}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <item.icon className="size-5 shrink-0" aria-hidden="true" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {role === "admin" && (
                <div>
                  <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Admin Portal
                  </p>
                  <div className="space-y-1">
                    {adminNav.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-100",
                          pathname === item.href
                            ? "bg-primary text-white"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        )}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <item.icon className="size-5 shrink-0" aria-hidden="true" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </nav>

            <div className="border-t border-border p-4">
              <p className="mb-3 text-xs text-muted-foreground text-center">
                Role: <span className="font-semibold capitalize">{role}</span>
              </p>
              <Link
                href="/"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-100 hover:bg-secondary hover:text-foreground"
              >
                <Home className="size-5 shrink-0" aria-hidden="true" />
                Back to home
              </Link>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main
          className="flex-1 min-w-0"
        >
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="md:hidden fixed bottom-4 right-4 z-50 rounded-full bg-primary p-3 shadow-lg text-white transition-colors hover:bg-primary/90"
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>

          <div className="p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </>
  )
}