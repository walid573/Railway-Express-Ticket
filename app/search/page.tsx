"use client"

import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"
import { TicketSearchWrapper } from "@/components/ticket-search-wrapper"
import { SearchResults } from "@/components/search-results"
import { cn } from "@/lib/utils"

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 md:px-8 lg:px-12 py-16 md:py-24">
      <Link 
        href="/" 
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-12"
      >
        <ArrowLeft className="size-4" />
        Back to home
      </Link>
      
      <section aria-labelledby="search-heading" className="space-y-10 md:space-y-12">
        <header className="text-center max-w-3xl mx-auto">
          <h1 id="search-heading" className={cn(
            "font-heading font-bold tracking-tight text-foreground",
            "text-5xl md:text-6xl lg:text-7xl leading-[1.05]"
          )}>
            Search Trains
          </h1>
          <p className="mt-4 md:mt-6 text-lg md:text-xl leading-relaxed text-muted-foreground max-w-2xl mx-auto">
            Find your perfect journey across Bangladesh
          </p>
        </header>
        
        <div className="space-y-8 md:space-y-10">
          {/* Search Form Card */}
          <div className="bg-white rounded-2xl border border-border/50 p-6 md:p-8 shadow-sm">
            <TicketSearchWrapper />
          </div>
          
          {/* Results */}
          <Suspense fallback={
            <div className="animate-pulse space-y-6">
              <div className="h-24 bg-muted/50 rounded-xl" />
              <div className="h-48 bg-muted/50 rounded-xl" />
              <div className="h-48 bg-muted/50 rounded-xl" />
            </div>
          }>
            <SearchResults />
          </Suspense>
        </div>
      </section>
    </div>
  )
}