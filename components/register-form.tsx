"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { ApiRequestError, registerPassenger } from "@/lib/api"
import { cn } from "@/lib/utils"

const inputClass =
  "min-h-11 w-full rounded-[6px] border border-input bg-white px-3 text-sm text-foreground transition-colors duration-100 placeholder:text-muted-foreground hover:border-muted-foreground/50"

type FieldName = "email" | "password" | "confirmPassword"
type FormValues = Record<FieldName, string>
type FieldErrors = Partial<Record<FieldName, string>>
type Status = "idle" | "submitting" | "success" | "error"

const emptyValues: FormValues = {
  email: "",
  password: "",
  confirmPassword: "",
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = "Enter your email address."
  } else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address."
  }

  if (values.password.length < 8 || values.password.length > 128) {
    errors.password = "Use 8 to 128 characters."
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match."
  }

  return errors
}

interface RegisterFormProps {
  loginUrl?: string
}

export function RegisterForm({ loginUrl = "/login" }: RegisterFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams?.get("next") || "/"
  const [values, setValues] = useState<FormValues>(emptyValues)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>("idle")
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)

  function update(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    if (formError) setFormError(null)
    if (status === "error") setStatus("idle")
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)

    const firstInvalid = (Object.keys(nextErrors) as FieldName[])[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    setStatus("submitting")
    setFormError(null)

    try {
      await registerPassenger({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      })
      // After successful registration, redirect to login with next parameter
      router.push(`${loginUrl}?next=${encodeURIComponent(next)}`)
    } catch (error) {
      setStatus("error")
      setFormError(
        error instanceof ApiRequestError &&
          error.code === "DUPLICATE_EMAIL"
          ? "An account with this email already exists."
          : "Something went wrong. Please try again."
      )
    }
  }

  if (status === "success") {
    return (
      <div className="w-full max-w-[480px] rounded-lg border border-border bg-white p-6 md:p-8">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          Account created
        </h1>
        <p role="status" className="mt-3 text-sm leading-6 text-muted-foreground">
          You can sign in with your email and password now.
        </p>
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "default" }),
            "mt-6 min-h-11 rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
          )}
        >
          Go to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-[480px] rounded-lg border border-border bg-white p-6 md:p-8">
      <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
        Create your account
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Register as a passenger to search and book trains. You will be assigned
        the passenger role automatically.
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
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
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
              autoComplete="new-password"
              placeholder="8 to 128 characters"
              value={values.password}
              onChange={(event) => update("password", event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "password-error" : "password-hint"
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
          <p id="password-hint" className="text-xs text-muted-foreground">
            Use 8 to 128 characters.
          </p>
          {errors.password && (
            <p id="password-error" className="text-sm text-destructive">
              {errors.password}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="confirmPassword"
            className="text-sm font-medium text-foreground"
          >
            Confirm password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmation ? "text" : "password"}
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) =>
                update("confirmPassword", event.target.value)
              }
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword ? "confirmPassword-error" : undefined
              }
              className={cn(
                inputClass,
                "pr-12",
                errors.confirmPassword && "border-destructive"
              )}
            />
            <button
              type="button"
              onClick={() => setShowConfirmation((visible) => !visible)}
              aria-label={
                showConfirmation ? "Hide confirmation" : "Show confirmation"
              }
              aria-controls="confirmPassword"
              className="absolute inset-y-0 right-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-[6px] text-muted-foreground transition-colors duration-100 hover:text-foreground"
            >
              {showConfirmation ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p
              id="confirmPassword-error"
              className="text-sm text-destructive"
            >
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className="text-sm text-destructive">
            {formError}
            {formError.includes("already exists") && (
              <>
                {" "}
                <Link href="/login" className="underline underline-offset-2">
                  Sign in instead
                </Link>
              </>
            )}
          </p>
        )}

        <Button
          type="submit"
          disabled={status === "submitting"}
          className="min-h-11 w-full rounded-[6px] bg-primary text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
        >
          {status === "submitting" ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center font-semibold text-primary transition-colors duration-100 hover:text-[var(--primary-hover)] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
