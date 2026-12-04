import type { Metadata } from "next"

import { RegisterForm } from "@/components/register-form"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Create account | Railway Express",
}

export default function SignupPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[calc(100svh-4rem)] justify-center bg-background px-4 py-12 md:py-16">
        <RegisterForm />
      </main>
    </>
  )
}
