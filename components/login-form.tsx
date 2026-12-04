"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import { login, setAccessToken } from "@/lib/api"
import { cn } from "@/lib/utils"

const inputClass =
  "min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50"

const genericError = "We could not sign you in. Check your details and try again."

function safeDestination(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/"
  return value
}

interface LoginFormProps {
  signupUrl?: string
}

export function LoginForm({ signupUrl = "/signup" }: LoginFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams?.get("next") || "/"
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: { email?: string; password?: string } = {}
    const normalizedEmail = email.trim()

    if (
      !normalizedEmail ||
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      nextErrors.email = "Enter a valid email address."
    }
    if (!password) {
      nextErrors.password = "Enter your password."
    }

    setErrors(nextErrors)
    setFormError(null)

    const firstInvalid = (Object.keys(nextErrors) as Array<"email" | "password">)[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    setSubmitting(true)

    try {
      const result = await login({
        email: normalizedEmail.toLowerCase(),
        password,
      })
      setAccessToken(result.accessToken)
      window.dispatchEvent(new Event("storage"))
      router.push(safeDestination(next))
    } catch {
      setFormError(genericError)
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-[480px] rounded-lg border border-border bg-white p-6 md:p-8">
      <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
        Sign in
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Use your email and password to continue to your bookings.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setErrors((current) => ({ ...current, email: undefined }))
              if (formError) setFormError(null)
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={cn(inputClass, errors.email && "border-destructive")}
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-destructive">
              {errors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="password"
            className="text-sm font-medium text-foreground"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setErrors((current) => ({ ...current, password: undefined }))
                if (formError) setFormError(null)
              }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "password-error" : undefined
              }
              className={cn(
                inputClass,
                "pr-12",
                errors.password && "border-destructive"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-controls="password"
              className="absolute inset-y-0 right-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-[6px] text-muted-foreground transition-colors duration-100 hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" className="text-sm text-destructive">
              {errors.password}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className="text-sm text-destructive">
            {formError}
          </p>
        )}

        <Button
          type="submit"
          disabled={submitting}
          className="min-h-11 w-full rounded-[6px] bg-primary text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        New to Railway Express?{" "}
        <Link
          href={signupUrl}
          className="inline-flex min-h-11 items-center font-semibold text-primary transition-colors duration-100 hover:text-[var(--primary-hover)] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
