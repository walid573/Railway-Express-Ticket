import type { Metadata } from "next"

import { LoginForm } from "@/components/login-form"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Sign in | Railway Express",
}

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[calc(100svh-4rem)] justify-center bg-background px-4 py-12 md:py-16">
        <LoginForm />
      </main>
    </>
  )
}
