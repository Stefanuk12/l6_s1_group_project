import adminIcon from "@/assets/icons/role-admin.svg"
import eventsIcon from "@/assets/icons/role-events.svg"
import fundraisingIcon from "@/assets/icons/role-fundraising.svg"
import litterPickingIcon from "@/assets/icons/role-outdoor.svg"
import type { RoleType } from "@/lib/helpers"
import { IconTile } from "./IconTile"

const icons: Record<RoleType, string> = {
  litter_picking: litterPickingIcon,
  admin: adminIcon,
  events: eventsIcon,
  fundraising: fundraisingIcon,
}

/**
 * An [IconTile] that fills in the icon for a specific role in, automatically.
 *
 * **Tailwind Plus**
 * - [Application UI > Application Shells > Sidebar Layouts > Simple Dark Sidebar](https://tailwindcss.com/plus/ui-blocks/application-ui/application-shells/sidebar#component-8fb8b0c0c450b171ae66be65be521558) (the "Your teams" initial tiles)
 *
 * **Figma**
 * - [Role icon](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=59-652)
 */
export function RoleIcon({ roleType }: { roleType: RoleType }) {
  return <IconTile src={icons[roleType]} />
}
