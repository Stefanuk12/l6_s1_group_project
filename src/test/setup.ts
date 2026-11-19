import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach, expect } from "vitest"
import type { AxeMatchers } from "vitest-axe/matchers"
import * as axeMatchers from "vitest-axe/matchers"

expect.extend(axeMatchers)

declare module "vitest" {
  interface Matchers extends AxeMatchers {}
}

afterEach(cleanup)
