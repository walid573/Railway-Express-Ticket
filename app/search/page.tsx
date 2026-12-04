"use client"

import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"
import { TicketSearchWrapper } from "@/components/ticket-search-wrapper"
import { SearchResults } from "@/components/search-results"

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="size-4" />
        Back to home
      </Link>
      
      <section aria-labelledby="search-heading" className="space-y-8">
        <header className="text-center">
          <h1 id="search-heading" className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            Search Trains
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Find your perfect journey
          </p>
        </header>

        <div className="rounded-lg border border-border bg-white p-6 md:p-8 space-y-6">
          <TicketSearchWrapper />
          <Suspense fallback={<div className="animate-pulse space-y-4"><div className="h-20 bg-muted rounded" /><div className="h-40 bg-muted rounded" /></div>}>
            <SearchResults />
          </Suspense>
        </div>
      </section>
    </div>
  )
}