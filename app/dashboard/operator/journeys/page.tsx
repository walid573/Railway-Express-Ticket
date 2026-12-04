import type { Metadata } from "next"
import { OperatorJourneysClient } from "./operator-journeys-client"

export const metadata: Metadata = {
  title: "Manage Journeys | Railway Express",
}

export default function OperatorJourneysPage() {
  return <OperatorJourneysClient />
}