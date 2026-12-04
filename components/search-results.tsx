"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Loader2, Train, FilterX, ArrowRight, Clock, MapPin, DollarSign, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
          // Use filtered search
          response = await searchJourneys(filters.from, filters.to, filters.departureDate)
          setFiltersApplied(true)
        } else {
          // Load all journeys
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
    // Navigate to booking page with journey ID and passenger count
    const passengers = searchParams?.get("passengers") || "1"
    router.push(`/booking/${journey._id}?passengers=${passengers}`)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Train className="size-5" />
              Available Trains
            </CardTitle>
            <Loader2 className="size-5 animate-spin text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-muted-foreground">—</div>
            <p className="text-sm text-muted-foreground">Loading train data...</p>
          </CardContent>
        </Card>
        {/* Skeleton rows */}
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse flex items-center gap-4 p-4 border border-border rounded-lg bg-white">
              <div className="h-12 w-12 bg-muted rounded" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <div className="text-center text-destructive">
            <p>Failed to load trains: {error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Train Count Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <Train className="size-5" />
            Available Trains
          </CardTitle>
          {filtersApplied && (
            <Button variant="outline" size="sm" onClick={clearFilters} className="gap-2">
              <FilterX className="size-4" />
              Clear filters
            </Button>
          )}
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-foreground">{journeys.length}</span>
            <span className="text-muted-foreground">
              {filtersApplied ? "trains match your search" : "trains found"}
            </span>
          </div>
          {filtersApplied && (
            <p className="mt-1 text-sm text-muted-foreground">
              From {filters.from} to {filters.to} on {filters.departureDate}
            </p>
          )}
          {!filtersApplied && (
            <p className="mt-1 text-sm text-muted-foreground">
              Showing all available trains. Use the search form above to filter results.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Train List */}
      <Card>
        <CardContent className="pt-0">
          {journeys.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Train className="mx-auto size-12 mb-4 text-muted-foreground/50" />
              <p className="text-lg font-medium mb-2">
                {filtersApplied ? "No trains match your search" : "No trains available at the moment"}
              </p>
              {filtersApplied && (
                <p className="text-sm">Try adjusting your search criteria or <Button variant="link" size="sm" onClick={clearFilters}>clear filters</Button></p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {journeys.map((journey) => (
                <div 
                  key={journey._id} 
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 transition-colors cursor-pointer",
                    "hover:bg-muted/30 border-l-4 border-transparent hover:border-primary"
                  )}
                  onClick={() => handleSelectTrain(journey)}
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Train className="size-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm font-semibold text-foreground">{journey.code}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {journey.currency}
                        </span>
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full",
                          journey.active 
                            ? "bg-green-100 text-green-800" 
                            : "bg-gray-100 text-gray-800"
                        )}>
                          {journey.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {journey.origin} → {journey.destination}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="size-3.5" />
                          {new Date(journey.departureAt).toLocaleDateString()} · {new Date(journey.departureAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-foreground">
                          <DollarSign className="size-3.5" />
                          {new Intl.NumberFormat("en-US", { style: "currency", currency: journey.currency, minimumFractionDigits: 2 }).format(journey.fareMinor / 100)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="size-3.5" />
                          {journey.seatCapacity} seats
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:ml-4 self-center">
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="gap-2 whitespace-nowrap"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleSelectTrain(journey)
                      }}
                    >
                      <ArrowRight className="size-4" />
                      Select
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}