import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './AuthContext'

const HOME = '/search'

function LoadingScreen() {
  return (
    <main className="message-page">
      <title>Comic Tracker</title>
      <p role="status">Loading…</p>
    </main>
  )
}

/** Layout route for private pages. Sends signed-out visitors to login. */
export function RequireAuth() {
  const { status } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (status === 'loading') return <LoadingScreen />
  if (status === 'signedOut') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: pathname + search + hash }}
      />
    )
  }
  return <Outlet />
}

/** Layout route for login. Sends signed-in visitors back where they came from. */
export function RedirectIfSignedIn() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <LoadingScreen />
  if (status === 'signedIn') {
    const from: unknown = location.state?.from
    return <Navigate to={typeof from === 'string' ? from : HOME} replace />
  }
  return <Outlet />
}
