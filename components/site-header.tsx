"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { Menu, X, LogOut, User, LayoutDashboard } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useSession } from "@/components/session-provider"

const navigation = [
  { label: "Home", href: "/" },
  { label: "Search trains", href: "/search" },
  { label: "My bookings", href: "/dashboard/bookings" },
]

function BrandMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 -960 960 960"
      className="size-8 shrink-0"
      fill="#1D4ED8"
      aria-hidden="true"
    >
      <path d="M240-120v-40l60-40q-59 0-99.5-40.5T160-340v-380q0-83 77-121.5T480-880q172 0 246 37t74 123v380q0 59-40.5 99.5T660-200l60 40v40H240Zm0-440h480v-120H240v120Zm420 80H240h480-60ZM522.5-337.5Q540-355 540-380t-17.5-42.5Q505-440 480-440t-42.5 17.5Q420-405 420-380t17.5 42.5Q455-320 480-320t42.5-17.5ZM300-280h360q26 0 43-17t17-43v-140H240v140q0 26 17 43t43 17Zm180-520q-86 0-142.5 10T258-760h448q-18-20-74.5-30T480-800Zm0 40h226-448 222Z" />
    </svg>
  )
}

function Avatar({ src, alt, size = 32 }: { src?: string | null; alt: string; size?: number }) {
  return (
    <div
      className={cn(
        "rounded-full overflow-hidden flex items-center justify-center bg-muted",
        `size-${size}`
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes={`${size}px`}
        />
      ) : (
        <User className={cn("text-muted-foreground", `size-${size * 0.5}`)} aria-hidden="true" />
      )}
    </div>
  )
}

function UserMenu({ user, onSignOut }: { user: { email: string; image?: string | null; role?: string }; onSignOut: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar src={user.image} alt={user.email} size={32} />
      <div className="hidden md:block text-left">
        <p className="text-sm font-medium text-foreground">{user.email}</p>
        <p className="text-xs text-muted-foreground capitalize">{user.role || "passenger"}</p>
      </div>
      <button
        type="button"
        onClick={onSignOut}
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "min-h-11 min-w-11 rounded-[6px] p-0 hidden md:flex"
        )}
        title="Sign out"
        aria-label="Sign out"
      >
        <LogOut className="size-5" aria-hidden="true" />
      </button>
      <div className="flex items-center gap-1 ml-2 md:hidden">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "min-h-11 min-w-11 rounded-[6px] p-0"
          )}
          title="Dashboard"
        >
          <LayoutDashboard className="size-5" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "min-h-11 min-w-11 rounded-[6px] p-0"
          )}
          title="Sign out"
        >
          <LogOut className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const { user, loading, signOut: handleSignOut } = useSession()

  if (loading) {
    return (
      <header className="sticky top-0 z-50 border-b border-border bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 md:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-foreground"
          >
            <BrandMark />
            <span className="font-heading text-[1.0625rem] font-bold tracking-tight">
              Railway Express
            </span>
          </Link>
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 md:px-8">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-foreground"
        >
          <BrandMark />
          <span className="font-heading text-[1.0625rem] font-bold tracking-tight">
            Railway Express
          </span>
        </Link>

        <nav aria-label="Main" className="ml-8 hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.href === pathname ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center border-b-2 text-sm transition-colors duration-100",
                item.href === pathname
                  ? "border-primary font-semibold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "min-h-11 rounded-[6px] px-3 text-sm text-foreground hover:bg-secondary gap-2"
                )}
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Dashboard
              </Link>
              <UserMenu user={user} onSignOut={handleSignOut} />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "min-h-11 rounded-[6px] px-3 text-sm text-foreground hover:bg-secondary"
                )}
              >
                Sign in
              </Link>
              <Link
                href="/#ticket-search"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "min-h-11 rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
                )}
              >
                Book tickets
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center rounded-[6px] border border-border text-foreground transition-colors duration-100 hover:bg-secondary md:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-border bg-white px-4 pb-5 pt-2 md:hidden"
        >
          <div className="flex flex-col">
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.href === pathname ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex min-h-11 items-center border-b border-border text-sm",
                  item.href === pathname
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "min-h-11 rounded-[6px] border-border bg-white text-sm text-foreground hover:bg-secondary flex items-center gap-2"
                  )}
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  Dashboard
                </Link>
                <div className="flex items-center gap-3 px-2 py-2">
                  <Avatar src={user.image} alt={user.email} size={32} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{user.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user.role || "passenger"}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleSignOut()
                    setMenuOpen(false)
                  }}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "min-h-11 rounded-[6px] border-border bg-white text-sm text-foreground hover:bg-secondary flex items-center gap-2"
                  )}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "min-h-11 rounded-[6px] border-border bg-white text-sm text-foreground hover:bg-secondary"
                  )}
                >
                  Sign in
                </Link>
                <Link
                  href="/#ticket-search"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "min-h-11 rounded-[6px] bg-primary text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
                  )}
                >
                  Book tickets
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}