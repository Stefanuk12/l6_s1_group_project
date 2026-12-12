import { useState, type SubmitEvent } from "react"
import { Link } from "react-router"
import checkCircleIcon from "@/assets/icons/check-circle.svg"
import circleIcon from "@/assets/icons/circle.svg"
import envelopeIcon from "@/assets/icons/envelope.svg"
import userIcon from "@/assets/icons/user.svg"
import { AuthHeader } from "@/components/AuthHeader"
import { buttonClass, linkClass } from "@/components/styles"
import { Field, PasswordField } from "@/components/Field"
import { supabase } from "@/lib/supabase"
import { isValidEmail, meetsPasswordRules, passwordRules, welcomeFlag } from "@/lib/helpers"

type Errors = { fullName?: string; email?: string; password?: string; confirm?: string; form?: string }

/**
 * Create a volunteer account, with a live password checklist (AUTH-1).
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Sign-in Forms > Simple](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/sign-in-forms#component-766a0bf1b8800d383b6c5b77ef9c626c)
 *
 * **Figma**
 * - [Registration](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=1-9)
 * - [Registration - error](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=26-175)
 */
export function Register() {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = event.currentTarget
    const found: Errors = {}

    if (!fullName.trim()) found.fullName = "Enter your full name."
    if (!isValidEmail(email)) found.email = "Enter a valid email address."
    if (!meetsPasswordRules(password)) found.password = "Use a password that meets all the rules below."
    if (confirm !== password) found.confirm = "Passwords don't match."
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      ;(form.elements.namedItem(firstInvalid) as HTMLElement).focus()
      return
    }

    setSubmitting(true)
    sessionStorage.setItem(welcomeFlag, "1")
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/welcome`,
      },
    })
    setSubmitting(false)
    if (error || !data.session) sessionStorage.removeItem(welcomeFlag)

    // extra checks to prevent user enumeration
    if (
      error?.code === "user_already_exists" ||
      error?.code === "email_exists" ||
      data.user?.identities?.length === 0
    ) {
      setErrors({ email: "An account with this email already exists." })
      ;(form.elements.namedItem("email") as HTMLElement).focus()
    } else if (error?.code === "weak_password") {
      setErrors({ password: error.message })
      ;(form.elements.namedItem("password") as HTMLElement).focus()
    } else if (error) {
      setErrors({ form: "We couldn't create your account. Try again." })
    } else if (!data.session) {
      setSentTo(email.trim())
    }
  }

  if (sentTo) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-16 pb-8 sm:justify-center sm:py-12">
        <AuthHeader title="Check your email" subtitle="One more step" />
        <p className="text-center text-sm text-secondary">
          We sent a link to <strong className="text-primary">{sentTo}</strong>. Open it to finish creating your account.
        </p>
        <Link to="/login" className={buttonClass("primary")}>
          Back to sign in
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-16 pb-8 sm:justify-center sm:py-12">
      <AuthHeader title="Create your account" subtitle="Start making an impact today!" />
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4.25">
          <Field
            label="Full name"
            name="fullName"
            autoComplete="name"
            icon={userIcon}
            placeholder="Jane Smith"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            error={errors.fullName}
          />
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
            autoComplete="new-password"
            aria-describedby="password-rules"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <PasswordField
            label="Confirm password"
            name="confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            error={errors.confirm}
          />
          <ul id="password-rules" aria-label="Password rules" className="flex flex-col gap-1">
            {passwordRules.map((rule) => (
              <PasswordRule key={rule.label} label={rule.label} met={rule.test(password)} />
            ))}
          </ul>
        </div>
        {errors.form && (
          <p role="alert" className="text-sm text-error">
            {errors.form}
          </p>
        )}
        <button type="submit" disabled={submitting} className={buttonClass("primary")}>
          {submitting ? "Creating account…" : "Create account"}
        </button>
        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className={linkClass}>
            Sign in
          </Link>
        </p>
      </form>
    </main>
  )
}

function PasswordRule({ label, met }: { label: string; met: boolean }) {
  return (
    <li className={`flex items-center gap-2 text-xs ${met ? "text-primary" : "text-muted"}`}>
      <img src={met ? checkCircleIcon : circleIcon} alt="" width={16} height={16} />
      {label}
      <span className="sr-only">{met ? "(done)" : "(not yet)"}</span>
    </li>
  )
}
