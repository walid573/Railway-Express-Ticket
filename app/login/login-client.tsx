"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { LoginForm } from "@/components/login-form"
import { SiteHeader } from "@/components/site-header"

export function LoginPageClient() {
  const searchParams = useSearchParams()
  const next = searchParams?.get("next") || "/"
  const signupUrl = `/signup?next=${encodeURIComponent(next)}`

  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[calc(100svh-4rem)] justify-center bg-background px-4 py-12 md:py-16">
        <LoginForm signupUrl={signupUrl} />
      </main>
    </>
  )
}

export function LoginPageClientWrapper() {
  return (
    <Suspense fallback={<div className="flex min-h-[calc(100svh-4rem)] justify-center items-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>}>
      <LoginPageClient />
    </Suspense>
  )
}