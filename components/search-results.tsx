"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Loader2, Train, FilterX, ArrowRight, Clock, MapPin, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getJourneys, searchJourneys, type Journey } from "@/lib/api"
import { cn } from "@/lib/utils"

interface SearchFilters {
  from: string
  to: string
  departureDate: string
}

export function SearchResults() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [journeys, setJourneys] = useState<Journey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filtersApplied, setFiltersApplied] = useState(false)

  // Extract filters from URL
  const filters: SearchFilters = {
    from: searchParams?.get("from") || "",
    to: searchParams?.get("to") || "",
    departureDate: searchParams?.get("departureDate") || "",
  }

  const hasFilters = Boolean(filters.from && filters.to && filters.departureDate)

  useEffect(() => {
    const fetchJourneys = async () => {
      setLoading(true)
      setError(null)
      try {
        let response
        if (hasFilters) {
          response = await searchJourneys(filters.from, filters.to, filters.departureDate)
          setFiltersApplied(true)
        } else {
          response = await getJourneys()
          setFiltersApplied(false)
        }
        setJourneys(response.data ?? [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load trains")
      } finally {
        setLoading(false)
      }
    }

    fetchJourneys()
  }, [hasFilters, filters.from, filters.to, filters.departureDate])

  const clearFilters = () => {
    router.push("/search")
  }

  const handleSelectTrain = (journey: Journey) => {
    const searchParams = new URLSearchParams(window.location.search)
    const passengers = searchParams.get("passengers") || "1"
    router.push(`/booking/${journey._id}?passengers=${passengers}`)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Train className="size-5 text-primary" />
            </div>
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                {journeys.length} {journeys.length === 1 ? "train" : "trains"} 
                {filtersApplied ? "match your search" : "found"}
              </h2>
              {filtersApplied && (
                <p className="text-sm text-muted-foreground mt-1">
                  From <span className="font-medium text-foreground">{filters.from}</span> to <span className="font-medium text-foreground">{filters.to}</span> on <span className="font-medium text-foreground">{filters.departureDate}</span>
                </p>
              )}
              {!filtersApplied && (
                <p className="text-sm text-muted-foreground mt-1">
                  Showing all available trains. Use the search form above to filter results.
                </p>
              )}
            </div>
            {filtersApplied && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-2 h-9 px-3">
                <FilterX className="size-3.5" />
                Clear
              </Button>
            )}
          </div>
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/50 bg-destructive/5 p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <Train className="size-7 text-destructive" />
        </div>
        <h3 className="font-heading text-lg font-semibold text-foreground mb-2">Failed to load trains</h3>
        <p className="text-muted-foreground mb-4">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Retry</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Results summary / active filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-xl bg-white border border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Train className="size-5 text-primary" />
          </div>
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              {journeys.length} {journeys.length === 1 ? "train" : "trains"}
              {filtersApplied ? " match your search" : " found"}
            </h2>
            {filtersApplied ? (
              <p className="text-sm text-muted-foreground mt-1">
                From <span className="font-medium text-foreground">{filters.from}</span> to{" "}
                <span className="font-medium text-foreground">{filters.to}</span> on{" "}
                <span className="font-medium text-foreground">{filters.departureDate}</span>
              </p>
            ) : (
              <p className="text-sm text-muted-foreground mt-1">
                Showing all available trains. Use the search form above to filter results.
              </p>
            )}
          </div>
        </div>
        {filtersApplied && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-2 h-9 px-3 self-start sm:self-center">
            <FilterX className="size-3.5" />
            Clear filters
          </Button>
        )}
      </div>

      <div className="rounded-xl border border-border/50 bg-white overflow-hidden w-full max-w-full">
        {journeys.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
              <Train className="size-8 text-muted-foreground/50" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
              {filtersApplied ? "No trains match your search" : "No trains available at the moment"}
            </h3>
            <p className="text-muted-foreground mb-4 max-w-sm mx-auto">
              {filtersApplied
                ? "Try adjusting your search criteria or search for a different date."
                : "There are currently no active trains in the system."}
            </p>
            {filtersApplied && (
              <Button variant="outline" size="sm" onClick={clearFilters} className="gap-2">
                <FilterX className="size-3.5" />
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {journeys.map((journey) => (
              <div
                key={journey._id}
                className={cn(
                  "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 transition-all duration-200 cursor-pointer",
                  "hover:bg-primary/3 border border-border/50 rounded-xl hover:border-primary/50 w-full"
                )}
                onClick={() => handleSelectTrain(journey)}
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Train className="size-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-heading font-bold text-lg text-foreground tracking-tight">{journey.code}</span>
                      <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground font-medium">
                        {journey.currency}
                      </span>
                      <span className={cn(
                        "text-xs px-2 py-1 rounded-full font-medium border border-transparent",
                        journey.active
                          ? "bg-green-50 text-green-700 border-green-100"
                          : "bg-gray-50 text-gray-600 border-gray-100"
                      )}>
                        {journey.active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="flex items-center gap-1.5 font-medium text-foreground">
                          <MapPin className="size-3.5" />
                          <span className="truncate max-w-[200px]">{journey.origin} → {journey.destination}</span>
                        </span>
                        <span className="flex items-center gap-1.5 font-mono tabular-nums text-sm text-muted-foreground">
                          <Clock className="size-3.5" />
                          {new Date(journey.departureAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })} · {new Date(journey.departureAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="flex items-center gap-1 font-semibold text-foreground text-sm">
                          <DollarSign className="size-3.5 text-primary" />
                          {new Intl.NumberFormat("en-US", { style: "currency", currency: journey.currency, minimumFractionDigits: 2 }).format(journey.fareMinor / 100)}
                        </span>
                        <span className="text-xs text-muted-foreground">{journey.seatCapacity} seats</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:ml-4 shrink-0">
                  <Button 
                    variant="default" 
                    size="sm" 
                    className="gap-2 whitespace-nowrap h-9 px-4 text-sm font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover:shadow-md"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSelectTrain(journey)
                    }}
                  >
                    <ArrowRight className="size-3.5" />
                    Select
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}