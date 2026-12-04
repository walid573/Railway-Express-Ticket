import type { Metadata } from "next"
import { LoginPageClientWrapper } from "./login-client"

export const metadata: Metadata = {
  title: "Sign in | Railway Express",
}

export default function LoginPage() {
  return <LoginPageClientWrapper />
}