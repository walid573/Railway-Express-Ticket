import type { Metadata } from "next"
import Link from "next/link"
import { Ticket } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { BookingsLoader } from "./bookings-loader"

export const metadata: Metadata = {
  title: "My bookings | Railway Express",
}

export default function BookingsPage() {
  return (
    <main className="mx-auto max-w-[1200px]">
      <BookingsLoader />
      <header className="mb-10">
        <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
          My bookings
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Your tickets and their payment status will appear here.
        </p>
      </header>

      <section className="flex flex-col items-center gap-4 rounded-lg border border-border bg-white px-6 py-16 text-center">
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
      </section>
    </main>
  )
}
