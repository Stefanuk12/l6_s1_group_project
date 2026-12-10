import { Link } from "react-router"
import opportunityIcon from "@/assets/icons/step-opportunity.svg"
import accountIcon from "@/assets/icons/step-account.svg"
import helpIcon from "@/assets/icons/users.svg"
import logo from "@/assets/logo-44.svg"
import { Badge } from "@/components/Badge"
import { buttonClass, linkClass } from "@/components/styles"
import { cardClass } from "@/components/styles"
import { IconTile } from "@/components/IconTile"

type Step = { icon: string; title: string; text: string }

const steps: Step[] = [
  { icon: accountIcon, title: "Create an account", text: "Tell us your skills and when you are free." },
  { icon: opportunityIcon, title: "Pick an opportunity", text: "Browse clean ups and roles near you." },
  { icon: helpIcon, title: "Turn up and help", text: "Join the team and track your impact." },
]

/**
 * The landing page of the app.
 *
 * **Tailwind Plus**: none
 *
 * **Figma**
 * - [Landing page](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=158-2059)
 */
export function Landing() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-4 py-6 sm:max-w-2xl sm:px-8 lg:max-w-5xl lg:px-10 lg:py-8">
      <header className="flex items-center gap-3">
        <img src={logo} alt="" width={44} height={44} />
        <p className="text-xl font-semibold">Newcastle Clean Up</p>
      </header>

      {/* Desktop: the pitch on the left, how it works on the right. */}
      <main className="flex flex-col gap-6 sm:my-auto lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col items-start gap-3">
            <Badge>Volunteering in Newcastle</Badge>
            <h1 className="text-3xl leading-11.75 font-bold tracking-[-0.783px] sm:text-4xl sm:leading-tight lg:text-5xl">
              Make a real impact in your community
            </h1>
            <p className="text-sm text-secondary lg:text-base">
              Join local clean ups, find opportunities that fit your time and skills, and see the difference you make.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className={buttonClass("primary")}>
              Sign up as a volunteer
            </Link>
            <Link to="/login" className={buttonClass("secondary")}>
              Log in
            </Link>
          </div>
        </div>

        <section aria-labelledby="how-it-works" className="flex flex-col gap-2">
          <h2 id="how-it-works" className="text-base font-semibold">
            How it works
          </h2>
          <ol className={`${cardClass} divide-y divide-divider`}>
            {steps.map((step) => (
              <StepRow key={step.title} step={step} />
            ))}
          </ol>
        </section>
      </main>

      <footer className="mt-auto flex items-center justify-between border-t border-divider pt-6">
        <p className="text-xs text-muted">Newcastle Clean Up</p>
        <div className="flex gap-4">
          <Link to="/contact" className={`${linkClass} leading-6`}>
            Contact
          </Link>
          <Link to="/privacy" className={`${linkClass} leading-6`}>
            Privacy
          </Link>
        </div>
      </footer>
    </div>
  )
}

function StepRow({ step }: { step: Step }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <IconTile src={step.icon} />
      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-semibold">{step.title}</p>
        <p className="text-xs text-muted">{step.text}</p>
      </div>
    </li>
  )
}
