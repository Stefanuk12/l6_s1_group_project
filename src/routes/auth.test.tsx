import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "vitest-axe"
import { renderRoute } from "@/test/render"
import { supabase } from "@/test/supabase-mock"
import { Landing } from "./Landing"
import { Login } from "./Login"
import { Register } from "./Register"

vi.mock("@/lib/supabase", () => import("@/test/supabase-mock"))

beforeEach(() => vi.clearAllMocks())

describe("Landing", () => {
  it("links to sign up and log in", async () => {
    const { container } = renderRoute(<Landing />, { session: null })

    expect(screen.getByRole("heading", { level: 1, name: "Make a real impact in your community" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Sign up as a volunteer" })).toHaveAttribute("href", "/register")
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login")
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe("Login", () => {
  it("checks the email before calling Supabase", async () => {
    const user = userEvent.setup()
    renderRoute(<Login />, { session: null })

    await user.type(screen.getByLabelText("Email"), "jane@")
    await user.type(screen.getByLabelText("Password", { selector: "input" }), "Password1!")
    await user.click(screen.getByRole("button", { name: "Sign in" }))

    const email = screen.getByLabelText("Email")
    expect(email).toHaveAccessibleDescription("Enter a valid email address.")
    expect(email).toHaveFocus()
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it("shows an inline error for wrong credentials", async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({ error: { code: "invalid_credentials" } })

    const user = userEvent.setup()
    const { container } = renderRoute(<Login />, { session: null })

    await user.type(screen.getByLabelText("Email"), " jane@example.com ")
    await user.type(screen.getByLabelText("Password", { selector: "input" }), "wrong")
    await user.click(screen.getByRole("button", { name: "Sign in" }))

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({ email: "jane@example.com", password: "wrong" })
    expect(await screen.findByText("Incorrect email or password.")).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("toggles password visibility", async () => {
    const user = userEvent.setup()

    renderRoute(<Login />, { session: null })
    const password = screen.getByLabelText("Password", { selector: "input" })
    const toggle = screen.getByRole("button", { name: "Show password" })

    expect(password).toHaveAttribute("type", "password")
    await user.click(toggle)
    expect(password).toHaveAttribute("type", "text")
    expect(toggle).toHaveAttribute("aria-pressed", "true")
  })
})

describe("Register", () => {
  async function fillForm(fields: { name?: string; email?: string; password?: string; confirm?: string }) {
    const user = userEvent.setup()

    if (fields.name) await user.type(screen.getByLabelText("Full name"), fields.name)
    if (fields.email) await user.type(screen.getByLabelText("Email"), fields.email)
    if (fields.password) await user.type(screen.getByLabelText("Password", { selector: "input" }), fields.password)
    if (fields.confirm)
      await user.type(screen.getByLabelText("Confirm password", { selector: "input" }), fields.confirm)
    await user.click(screen.getByRole("button", { name: "Create account" }))
  }

  it("ticks the password checklist as you type", async () => {
    const user = userEvent.setup()
    renderRoute(<Register />, { session: null })
    const rules = screen.getByRole("list", { name: "Password rules" })
    expect(rules).toHaveTextContent("At least 8 characters(not yet)")

    await user.type(screen.getByLabelText("Password", { selector: "input" }), "abcdefg1")
    expect(rules).toHaveTextContent("At least 8 characters(done)")
    expect(rules).toHaveTextContent("Upper and lower case letters(not yet)")
    expect(rules).toHaveTextContent("At least 1 number(done)")
    expect(rules).toHaveTextContent("At least 1 symbol(not yet)")
  })

  it("shows inline errors like the design", async () => {
    const { container } = renderRoute(<Register />, { session: null })

    await fillForm({ name: "Jane Smith", email: "jane@", password: "Secret12!", confirm: "Secret12?" })

    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Enter a valid email address.")
    expect(screen.getByLabelText("Confirm password", { selector: "input" })).toHaveAccessibleDescription(
      "Passwords don't match.",
    )
    expect(supabase.auth.signUp).not.toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it("signs up with the full name in user metadata", async () => {
    supabase.auth.signUp.mockResolvedValue({ data: { user: { identities: [{}] }, session: null }, error: null })
    renderRoute(<Register />, { session: null })
    await fillForm({ name: " Jane Smith ", email: "jane@example.com", password: "Secret12!", confirm: "Secret12!" })

    expect(supabase.auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "jane@example.com",
        password: "Secret12!",
        options: expect.objectContaining({ data: { full_name: "Jane Smith" } }),
      }),
    )
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument()
  })

  it("says when the email is already registered", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { code: "user_already_exists" },
    })
    renderRoute(<Register />, { session: null })
    await fillForm({ name: "Jane Smith", email: "jane@example.com", password: "Secret12!", confirm: "Secret12!" })

    expect(await screen.findByText("An account with this email already exists.")).toBeInTheDocument()
  })

  it("does not call Supabase with a password the server would refuse", async () => {
    renderRoute(<Register />, { session: null })
    await fillForm({ name: "Jane Smith", email: "jane@example.com", password: "secret12!", confirm: "secret12!" })

    expect(screen.getByLabelText("Password", { selector: "input" })).toHaveAccessibleDescription(
      /Use a password that meets all the rules below\./,
    )
    expect(supabase.auth.signUp).not.toHaveBeenCalled()
  })

  it("shows the server's reason if it still finds the password weak", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { code: "weak_password", message: "Password is too easy to guess." },
    })
    renderRoute(<Register />, { session: null })
    await fillForm({ name: "Jane Smith", email: "jane@example.com", password: "Secret12!", confirm: "Secret12!" })

    expect(await screen.findByText("Password is too easy to guess.")).toBeInTheDocument()
    expect(screen.getByLabelText("Password", { selector: "input" })).toHaveFocus()
  })
})
