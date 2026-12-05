import { PaymentResult } from "@/components/payment-result"

type SearchParams = Promise<{
  ids?: string | string[]
  journeyId?: string | string[]
}>

export default async function PaymentSuccessPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const ids = Array.isArray(params.ids) ? params.ids[0] : params.ids

  return <PaymentResult outcome="success" bookingReference={ids?.split(",")[0]} />
}
