import type { Metadata } from "next"
import { SignupPageClientWrapper } from "./signup-client"

export const metadata: Metadata = {
  title: "Create account | Railway Express",
}

export default function SignupPage() {
  return <SignupPageClientWrapper />
}