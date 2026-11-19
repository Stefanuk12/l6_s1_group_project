import logo from "@/assets/logo.svg"

/**
 * The header for login + registration.
 *
 * **Tailwind Plus**
 * - [Application UI > Forms > Sign-in Forms > Simple](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/sign-in-forms#component-766a0bf1b8800d383b6c5b77ef9c626c)
 *
 * **Figma**
 * - [Header](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=8-1369)
 */
export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="flex flex-col items-center text-center">
      <img src={logo} alt="" width={52} height={52} />
      <h1 className="mt-2.5 text-3xl leading-11.75 font-bold tracking-[-0.783px]">{title}</h1>
      <p className="text-xl leading-11.75 font-light tracking-[-0.783px] text-secondary">{subtitle}</p>
    </header>
  )
}
