import { NavLink } from "react-router"
import homeActive from "@/assets/icons/nav-home-active.svg"
import home from "@/assets/icons/nav-home.svg"
import impactActive from "@/assets/icons/nav-impact-active.svg"
import impact from "@/assets/icons/nav-impact.svg"
import opportunitiesActive from "@/assets/icons/nav-opportunities-active.svg"
import opportunities from "@/assets/icons/nav-opportunities.svg"
import organiseActive from "@/assets/icons/nav-organise-active.svg"
import organise from "@/assets/icons/nav-organise.svg"
import profileActive from "@/assets/icons/nav-profile-active.svg"
import profile from "@/assets/icons/nav-profile.svg"
import logo from "@/assets/logo-44.svg"

type Tab = { to: string; label: string; icon: string; activeIcon: string }

const homeTab: Tab = { to: "/home", label: "Home", icon: home, activeIcon: homeActive }
const opportunitiesTab: Tab = {
  to: "/opportunities",
  label: "Opportunities",
  icon: opportunities,
  activeIcon: opportunitiesActive,
}
const organiseTab: Tab = { to: "/organise", label: "Organise", icon: organise, activeIcon: organiseActive }
const impactTab: Tab = { to: "/impact", label: "Impact", icon: impact, activeIcon: impactActive }
const profileTab: Tab = { to: "/profile", label: "Profile", icon: profile, activeIcon: profileActive }

/**
 * The main navigation: a bottom tab bar on phones and tablets, a left sidebar on desktop.
 *
 * **Tailwind Plus**
 * - [Application UI > Application Shells > Sidebar Layouts > Simple Dark Sidebar](https://tailwindcss.com/plus/ui-blocks/application-ui/application-shells/sidebar#component-8fb8b0c0c450b171ae66be65be521558) (the desktop sidebar)
 *
 * **Figma**
 * - [Bottom nav](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=31-241)
 * - [Bottom nav (organiser)](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=59-577)
 *
 * **TODO**: desktop sidebar design
 */
export function AppNav({ organiser, desktopOnly }: { organiser: boolean; desktopOnly: boolean }) {
  const tabs = organiser
    ? [homeTab, opportunitiesTab, organiseTab, impactTab, profileTab]
    : [homeTab, opportunitiesTab, impactTab, profileTab]

  return (
    <nav
      aria-label="Main"
      className={`fixed inset-x-0 bottom-0 z-10 mx-auto ${desktopOnly ? "hidden lg:flex" : "flex"} h-20 max-w-md items-start sm:max-w-none border-t border-divider bg-input pt-2 pb-7 ${organiser ? "px-1" : "gap-1 px-2"} lg:inset-y-0 lg:right-auto lg:mx-0 lg:h-dvh lg:w-64 lg:flex-col lg:items-stretch lg:gap-1 lg:border-t-0 lg:border-r lg:px-3 lg:py-6`}
    >
      <div className="mb-6 hidden items-center gap-2.5 px-2 lg:flex">
        <img src={logo} alt="" width={44} height={44} />
        <span className="text-base font-semibold whitespace-nowrap">Newcastle Clean Up</span>
      </div>
      {tabs.map((tab) => (
        <TabLink key={tab.to} tab={tab} />
      ))}
    </nav>
  )
}

function TabLink({ tab }: { tab: Tab }) {
  return (
    <NavLink
      to={tab.to}
      className={({ isActive }) =>
        `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded text-xs lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-md lg:px-3 lg:py-2 lg:text-sm ${isActive ? "text-brand-light lg:bg-screen" : "text-muted hover:text-primary lg:hover:bg-screen/50"}`
      }
    >
      {({ isActive }) => (
        <>
          <img src={isActive ? tab.activeIcon : tab.icon} alt="" width={24} height={24} />
          {tab.label}
        </>
      )}
    </NavLink>
  )
}
