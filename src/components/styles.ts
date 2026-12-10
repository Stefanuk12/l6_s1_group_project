/**
 * Classes for each button variant's theming.
 *
 * **Tailwind Plus**
 * - [Application UI > Elements > Buttons > Primary Buttons](https://tailwindcss.com/plus/ui-blocks/application-ui/elements/buttons#component-80fd0d5ac7982f1a83b171bb0fb9e116)
 * - [Application UI > Elements > Buttons > Secondary Buttons](https://tailwindcss.com/plus/ui-blocks/application-ui/elements/buttons#component-9fc8ac3ded8cb313876bfa01742a0570)
 *
 * **Figma**
 * - [Sign in button](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=9-1555)
 * - [Log in button](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=158-2072)
 * - [Log out button](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=142-1933)
 */
export function buttonClass(variant: "primary" | "secondary" | "danger" = "primary") {
  const base =
    "flex w-full items-center justify-center rounded-md text-sm font-semibold shadow-xs disabled:cursor-not-allowed disabled:opacity-60"
  switch (variant) {
    case "primary":
      return `${base} h-10 bg-brand px-3.25 leading-5 text-white hover:bg-brand/85`
    case "secondary":
      return `${base} bg-white px-3 py-2 leading-6 text-gray-900 hover:bg-gray-100`
    case "danger":
      return `${base} bg-red-700 px-3 py-2 leading-6 text-white hover:bg-red-800`
  }
}

/**
 * **Tailwind Plus**
 * - [Application UI > Forms > Sign-in Forms > Simple](https://tailwindcss.com/plus/ui-blocks/application-ui/forms/sign-in-forms#component-766a0bf1b8800d383b6c5b77ef9c626c) (the "Forgot password?" link)
 *
 * **Figma**
 * - [Block/Text link](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=100-1634)
 */
export const linkClass = "text-sm font-semibold text-accent hover:underline"
/**
 * **Tailwind Plus**
 * - [Application UI > Layout > Containers > Constrained With Padded Content](https://tailwindcss.com/plus/ui-blocks/application-ui/layout/containers#component-633983e1e230752e046685c12c72a962)
 *
 * **Figma**: none
 */
export const pageClass =
  "flex flex-col px-4 pt-6 pb-26 sm:mx-auto sm:w-full sm:max-w-3xl sm:px-8 lg:max-w-5xl lg:px-10 lg:py-10"

/**
 * For screens without the tab bar.
 * End them with an [ActionBar].
 *
 * **Tailwind Plus**
 * - [Application UI > Layout > Containers > Constrained With Padded Content](https://tailwindcss.com/plus/ui-blocks/application-ui/layout/containers#component-633983e1e230752e046685c12c72a962)
 *
 * **Figma**
 * - [Screen/Pushed with one action](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-679)
 */
export const pushedPageClass =
  "flex min-h-dvh flex-col gap-4 px-4 pt-6 sm:mx-auto sm:w-full sm:max-w-3xl sm:px-8 lg:min-h-0 lg:max-w-5xl lg:px-10 lg:py-10"

/**
 * **Tailwind Plus**
 * - [Application UI > Layout > Cards > Basic Card](https://tailwindcss.com/plus/ui-blocks/application-ui/layout/cards#component-59ac96978f0472ddd96179a713dc76bc)
 *
 * **Figma**
 * - [Block/Card](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=72-692)
 */
export const cardClass = "overflow-hidden rounded-lg border border-divider bg-input"

/**
 * **Tailwind Plus**
 * - [Application UI > Data Display > Description Lists > Left Aligned In Card](https://tailwindcss.com/plus/ui-blocks/application-ui/data-display/description-lists#component-e1b5917b21bbe76a73a96c5ca876225f)
 *
 * **Figma**
 * - [Block/Detail card](https://www.figma.com/design/PKAjjFy530c7TvypjuVWU1/Main-Design?node-id=74-690)
 */
export const detailListClass = `${cardClass} grid grid-cols-[minmax(156px,max-content)_1fr] divide-y divide-divider`
