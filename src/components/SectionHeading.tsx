import { Link } from "react-router"

/**
 * A section title with an optional link button on the right.
 *
 * **Tailwind Plus**
 * - [Application UI > Headings > Section Headings > With Action](https://tailwindcss.com/plus/ui-blocks/application-ui/headings/section-headings#component-8e70bbedbd540f18a4b57fcc378e80a4)
 *
 * **Figma**
 * - [Block/Heading row](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-689)
 */
export function SectionHeading({
  id,
  title,
  action,
}: {
  id?: string
  title: string
  action?: { label: string; to: string }
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 id={id} className="text-base font-semibold">
        {title}
      </h2>
      {action && (
        <Link to={action.to} className="text-sm leading-6 font-semibold text-accent hover:underline">
          {action.label}
        </Link>
      )}
    </div>
  )
}
