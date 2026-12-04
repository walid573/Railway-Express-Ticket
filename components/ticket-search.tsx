"use client"

import { useState, FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"

const inputClass =
  "min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50"

export function TicketSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [formData, setFormData] = useState({
    from: searchParams?.get("from") || "",
    to: searchParams?.get("to") || "",
    departureDate: searchParams?.get("departureDate") || "",
    passengers: searchParams?.get("passengers") || "1",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (formData.from) params.set("from", formData.from)
    if (formData.to) params.set("to", formData.to)
    if (formData.departureDate) params.set("departureDate", formData.departureDate)
    if (formData.passengers) params.set("passengers", formData.passengers)
    router.push(`/search?${params.toString()}`)
  }

  return (
    <section
      id="ticket-search"
      aria-labelledby="ticket-search-heading"
      className="mt-8 scroll-mt-20 rounded-lg border border-border bg-white p-4 md:mt-10 md:p-6"
    >
      <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-border pb-4">
        <h2
          id="ticket-search-heading"
          className="font-heading text-lg font-bold tracking-tight text-foreground"
        >
          Find your train
        </h2>
        <p className="hidden font-mono text-xs tabular-nums text-muted-foreground sm:block">
          Times shown are local
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.1fr_1fr_0.7fr_auto] lg:items-end">
        <div className="flex flex-col gap-2">
          <label htmlFor="from" className="text-sm font-medium text-foreground">
            From
          </label>
          <input
            id="from"
            name="from"
            type="text"
            placeholder="Departure station"
            autoComplete="off"
            className={inputClass}
            value={formData.from}
            onChange={handleInputChange}
            required
            aria-required="true"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="to" className="text-sm font-medium text-foreground">
            To
          </label>
          <input
            id="to"
            name="to"
            type="text"
            placeholder="Arrival station"
            autoComplete="off"
            className={inputClass}
            value={formData.to}
            onChange={handleInputChange}
            required
            aria-required="true"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="departure-date"
            className="text-sm font-medium text-foreground"
          >
            Departure date
          </label>
          <input
            id="departure-date"
            name="departureDate"
            type="date"
            className={`${inputClass} [color-scheme:light]`}
            value={formData.departureDate}
            onChange={handleInputChange}
            required
            aria-required="true"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="passengers"
            className="text-sm font-medium text-foreground"
          >
            Passengers
          </label>
          <input
            id="passengers"
            name="passengers"
            type="number"
            min={1}
            defaultValue={1}
            className={`${inputClass} tabular-nums`}
            value={formData.passengers}
            onChange={handleInputChange}
            required
            aria-required="true"
          />
        </div>

        <Button
          type="submit"
          className="min-h-11 rounded-[6px] bg-primary px-6 text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
        >
          Search trains
        </Button>
      </form>
    </section>
  )
}
