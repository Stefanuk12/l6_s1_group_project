import { useState, type SubmitEvent } from "react"
import { Link } from "react-router"
import envelopeIcon from "@/assets/icons/envelope.svg"
import { AuthHeader } from "@/components/AuthHeader"
import { buttonClass, linkClass } from "@/components/styles"
import { Field, PasswordField } from "@/components/Field"
import { supabase } from "@/lib/supabase"
import { isValidEmail } from "@/lib/helpers"

type Errors = { email?: string; password?: string }

/**
 * Sign in with email and password.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Sign-in Forms > Simple](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/sign-in-forms#component-766a0bf1b8800d383b6c5b77ef9c626c)
 *
 * **Figma**
 * - [Login](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=1-4)
 * - [Login - error](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=26-107)
 */
export function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const found: Errors = {}

    if (!isValidEmail(email)) found.email = "Enter a valid email address."
    if (!password) found.password = "Enter your password."
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid) as HTMLElement).focus()
      return
    }

    // valid from this point

    setSubmitting(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setSubmitting(false)
  
    if (error) {
      setErrors({
        password:
          error.code === "invalid_credentials"
            ? "Incorrect email or password."
            : error.code === "email_not_confirmed"
              ? "Confirm your email first. Check your inbox for the link."
              : "We couldn't sign you in. Try again.",
      });
      
      (form.elements.namedItem("password") as HTMLElement).focus()
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-16 pb-8 sm:justify-center sm:py-12">
      <AuthHeader title="Sign in to your account" subtitle="Make an impact, today!" />
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4.25">
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            icon={envelopeIcon}
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
            labelAction={
              <Link to="/forgot-password" className={linkClass}>
                Forgot password?
              </Link>
            }
          />
        </div>
        <button type="submit" disabled={submitting} className={buttonClass("primary")}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-sm text-muted">
          New to volunteering?{" "}
          <Link to="/register" className={linkClass}>
            Create an account
          </Link>
        </p>
      </form>
    </main>
  )
}
