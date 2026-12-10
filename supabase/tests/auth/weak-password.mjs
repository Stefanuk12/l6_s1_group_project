const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!["127.0.0.1", "localhost"].includes(new URL(url).hostname)) {
  throw new Error(`Refusing to create test accounts on ${url}, this is for the local stack only.`)
}

async function signUp(password) {
  const response = await fetch(`${url}/auth/v1/signup`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ email: `weak-password-${crypto.randomUUID()}@example.com`, password }),
  })
  return { status: response.status, code: (await response.json()).error_code }
}

const cases = [
  { password: "Aa1!", refused: true, why: "too short" },
  { password: "abcdefgh", refused: true, why: "no upper case, number or symbol" },
  { password: "secret12!", refused: true, why: "no upper case" },
  { password: "SECRET12!", refused: true, why: "no lower case" },
  { password: "SecretAb!", refused: true, why: "no number" },
  { password: "Secret123", refused: true, why: "no symbol" },
  { password: "Secret12!", refused: false, why: "meets every rule" },
]

for (const { password, refused, why } of cases) {
  const { status, code } = await signUp(password)
  const passed = refused ? status === 422 && code === "weak_password" : status === 200
  console.log(`${passed ? "ok" : "FAILED"} - ${refused ? "refused" : "accepted"}: ${why} (${status} ${code ?? ""})`)
  if (!passed) process.exitCode = 1
}
