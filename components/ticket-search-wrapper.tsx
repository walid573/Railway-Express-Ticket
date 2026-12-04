"use client"

import { Suspense } from "react"
import { TicketSearch } from "@/components/ticket-search"

export function TicketSearchWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-[200px] flex items-center justify-center">
        <div className="animate-pulse space-x-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-muted rounded w-[150px]" />
          ))}
        </div>
      </div>
    }>
      <TicketSearch />
    </Suspense>
  )
}