/**
 * An icon centered in a bordered, rounded square.
 *
 * **Tailwind Plus**
 * - [Application UI > Application Shells > Sidebar Layouts > Simple Dark Sidebar](https://tailwindcss.com/plus/ui-blocks/application-ui/application-shells/sidebar#component-8fb8b0c0c450b171ae66be65be521558) (the "Your teams" initial tiles)
 *
 * **Figma**
 * - [Role icon](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=59-652)
 */
export function IconTile({ src }: { src: string }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-divider bg-screen">
      <img src={src} alt="" width={20} height={20} />
    </span>
  )
}
