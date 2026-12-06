import Link from "next/link"
import { AlertCircle, Check, X } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PaymentResultProps {
  outcome: "success" | "failure" | "cancel"
  bookingReference?: string
  retryHref?: string
}

export function PaymentResult({ outcome, bookingReference, retryHref }: PaymentResultProps) {
  const success = outcome === "success"
  const cancelled = outcome === "cancel"
  const primaryHref = success ? "/dashboard/bookings" : (retryHref ?? "/dashboard/bookings")
  const primaryLabel = success ? "View my bookings" : retryHref ? "Try payment again" : "View my bookings"

  const accent = success
    ? "bg-success"
    : cancelled
      ? "bg-muted-foreground"
      : "bg-destructive"
  const iconWrap = success
    ? "bg-success/10 text-success"
    : cancelled
      ? "bg-muted text-muted-foreground"
      : "bg-destructive/10 text-destructive"
  const headline = success
    ? "Payment received"
    : cancelled
      ? "Payment cancelled"
      : "Payment didn't go through"
  const message = success
    ? "We've recorded your payment. Check your bookings to see the latest status of your seats."
    : cancelled
      ? "You stopped the payment before it was completed. Check your bookings for the current status, then try again when you're ready."
      : "We couldn't confirm this payment. Check your bookings for the current status, then try again if the reservation is still held."

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 md:py-20">
      <section className="w-full max-w-[760px] overflow-hidden border border-border bg-card">
        <div className={cn("h-1.5 w-full", accent)} />

        <div className="p-8 md:p-12">
          <div className={cn("mb-8 flex size-14 items-center justify-center", iconWrap)}>
            {success ? <Check className="size-7" /> : cancelled ? <X className="size-7" /> : <AlertCircle className="size-7" />}
          </div>

          <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            {headline}
          </h1>

          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground md:text-lg">
            {message}
          </p>

          {bookingReference && (
            <p className="mt-6 font-mono text-xs text-muted-foreground">
              Booking reference: <span className="text-foreground">{bookingReference}</span>
            </p>
          )}
        </div>

        <div className="border-t border-dashed border-border px-8 py-5 md:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-heading text-sm font-bold text-foreground">Railway Express</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={primaryHref} className={buttonVariants({ size: "default" })}>
                {primaryLabel}
              </Link>
              <Link href="/search" className={buttonVariants({ variant: "ghost", size: "default" })}>
                Search trains
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
