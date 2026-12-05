import { PaymentResult } from "@/components/payment-result"

type SearchParams = Promise<{
  ids?: string | string[]
  journeyId?: string | string[]
}>

export default async function PaymentFailurePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const ids = Array.isArray(params.ids) ? params.ids[0] : params.ids
  const journeyId = Array.isArray(params.journeyId) ? params.journeyId[0] : params.journeyId
  const retryHref = ids && journeyId ? `/payment?${new URLSearchParams({ ids, journeyId })}` : undefined

  return (
    <PaymentResult
      outcome="failure"
      bookingReference={ids?.split(",")[0]}
      retryHref={retryHref}
    />
  )
}
