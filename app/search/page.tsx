import { Search, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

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

        <div className="rounded-lg border border-border bg-white p-6 md:p-8">
          <div className="text-center py-12">
            <Search className="mx-auto size-12 text-muted-foreground/50 mb-4" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Search functionality coming soon</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              This page will allow you to search for trains with detailed filters including 
              departure/arrival stations, date ranges, price filters, and more.
            </p>
          </div>
          
          {/* Placeholder search form - not functional yet */}
          <form className="space-y-4 md:space-y-0 md:grid md:grid-cols-4 md:items-end gap-4">
            <div className="space-y-2">
              <label htmlFor="from" className="block text-sm font-medium text-foreground">
                From
              </label>
              <input
                id="from"
                name="from"
                type="text"
                placeholder="Departure station"
                className="min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50"
                disabled
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="to" className="block text-sm font-medium text-foreground">
                To
              </label>
              <input
                id="to"
                name="to"
                type="text"
                placeholder="Arrival station"
                className="min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50"
                disabled
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="departure-date" className="block text-sm font-medium text-foreground">
                Departure date
              </label>
              <input
                id="departure-date"
                name="departure-date"
                type="date"
                className="min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50"
                disabled
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="passengers" className="block text-sm font-medium text-foreground">
                Passengers
              </label>
              <input
                id="passengers"
                name="passengers"
                type="number"
                min={1}
                defaultValue={1}
                className="min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50"
                disabled
              />
            </div>

            <div className="md:col-span-4">
              <Button 
                type="button" 
                className="w-full min-h-11 rounded-[6px] bg-primary px-6 text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
                disabled
              >
                Search trains
              </Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}