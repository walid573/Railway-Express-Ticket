"use client"

import { useEffect } from "react"
import { getMyBookings } from "@/lib/api"

export function BookingsLoader() {
  useEffect(() => {
    getMyBookings()
      .then((response) => console.log("My bookings:", response.data))
      .catch((error) => console.error("Failed to load bookings:", error))
  }, [])

  return null
}
