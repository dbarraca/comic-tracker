import { useState, type SubmitEvent } from 'react'
import { useAuth, type SignInError } from './AuthContext'
import './login.css'

const MESSAGES: Record<SignInError, string> = {
  credentials: 'Email or password is incorrect.',
  rateLimited: 'Too many attempts. Wait a few minutes and try again.',
  network: "Can't reach the server. Check your connection and try again.",
  unknown: "Couldn't sign in. Try again.",
}

export function LoginPage() {
  const { signIn } = useAuth()
  const [error, setError] = useState<SignInError | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const form = new FormData(event.currentTarget)
    setSubmitting(true)
    setError(null)
    // On success the route guard moves on to the next page
    setError(
      await signIn(String(form.get('email')), String(form.get('password'))),
    )
    setSubmitting(false)
  }

  return (
    <main className="login">
      <title>Sign in · Comic Tracker</title>
      <h1>Comic Tracker</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <p className="login-error" role="alert">
          {error && MESSAGES[error]}
        </p>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}
