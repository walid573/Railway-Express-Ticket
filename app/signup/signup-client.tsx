"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { RegisterForm } from "@/components/register-form"
import { SiteHeader } from "@/components/site-header"

export function SignupPageClient() {
  const searchParams = useSearchParams()
  const next = searchParams?.get("next") || "/"
  const loginUrl = `/login?next=${encodeURIComponent(next)}`

  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[calc(100svh-4rem)] justify-center bg-background px-4 py-12 md:py-16">
        <RegisterForm loginUrl={loginUrl} />
      </main>
    </>
  )
}

export function SignupPageClientWrapper() {
  return (
    <Suspense fallback={<div className="flex min-h-[calc(100svh-4rem)] justify-center items-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>}>
      <SignupPageClient />
    </Suspense>
  )
}