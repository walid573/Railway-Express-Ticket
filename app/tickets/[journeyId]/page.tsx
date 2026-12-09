import type { Metadata } from "next"
import { TicketsClient } from "./tickets-client"

export const metadata: Metadata = {
  title: "Tickets | Railway Express",
}

export default async function TicketsPage({
  params,
}: {
  params: Promise<{ journeyId: string }>
}) {
  const { journeyId } = await params

  return (
    <main className="mx-auto max-w-[1200px] px-4 md:px-8 lg:px-12 py-16 md:py-24">
      <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground md:text-5xl">
        Tickets
      </h1>
      <p className="mt-4 mb-8 text-base text-muted-foreground">
        Bookings for this train.
      </p>
      <TicketsClient journeyId={journeyId} />
    </main>
  )
}
