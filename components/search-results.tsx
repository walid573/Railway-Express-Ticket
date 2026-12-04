"use client"

import { useEffect, useState } from "react"
import { Loader2, Train } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getJourneys, type Journey } from "@/lib/api"

export function SearchResults() {
  const [journeys, setJourneys] = useState<Journey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAllJourneys = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await getJourneys()
        setJourneys(response.data ?? [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load trains")
      } finally {
        setLoading(false)
      }
    }

    fetchAllJourneys()
  }, [])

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
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Train className="size-5" />
            Available Trains
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-foreground">{journeys.length}</span>
            <span className="text-muted-foreground">trains found</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing all available trains. Filter functionality coming soon.
          </p>
        </CardContent>
      </Card>

      {/* Train List */}
      <Card>
        <CardContent className="pt-0">
          {journeys.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Train className="mx-auto size-12 mb-4 text-muted-foreground/50" />
              <p>No trains available at the moment.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {journeys.map((journey) => (
                <div key={journey._id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 hover:bg-muted/30 transition-colors">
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
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          journey.active 
                            ? "bg-green-100 text-green-800" 
                            : "bg-gray-100 text-gray-800"
                        }`}>
                          {journey.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          {journey.origin} → {journey.destination}
                        </span>
                        <span className="font-mono">
                          {new Date(journey.departureAt).toLocaleDateString()} · {new Date(journey.departureAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                        </span>
                        <span className="font-semibold text-foreground">
                          {new Intl.NumberFormat("en-US", { style: "currency", currency: journey.currency, minimumFractionDigits: 2 }).format(journey.fareMinor / 100)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:ml-4">
                    <span className="text-sm text-muted-foreground">{journey.seatCapacity} seats</span>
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