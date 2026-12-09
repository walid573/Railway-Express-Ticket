import type { Metadata } from "next"
import { BookingsClient } from "./bookings-client"

export const metadata: Metadata = {
  title: "My bookings | Railway Express",
}

export default function BookingsPage() {
  return (
    <main className="mx-auto max-w-[1200px]">
      <header className="mb-10">
        <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
          My bookings
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Your tickets and their payment status will appear here.
        </p>
      </header>

      <BookingsClient />
    </main>
  )
}
