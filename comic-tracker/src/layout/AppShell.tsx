import { useState } from 'react'
import { NavLink, Outlet, ScrollRestoration } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import './app-shell.css'

const TABS = [
  { to: '/search', label: 'Search', icon: 'search-icon' },
  { to: '/collection', label: 'Collection', icon: 'collection-icon' },
  { to: '/shopping', label: 'Shopping', icon: 'shopping-icon' },
  { to: '/reading', label: 'Reading', icon: 'reading-icon' },
]

export function AppShell() {
  const { signOut } = useAuth()
  const [signOutFailed, setSignOutFailed] = useState(false)

  async function handleSignOut() {
    setSignOutFailed(false)
    setSignOutFailed(!(await signOut()))
  }

  return (
    <div className="shell">
      <header className="shell-header">
        <span className="shell-name">Comic Tracker</span>
        <button type="button" onClick={handleSignOut}>
          Sign out
        </button>
      </header>
      <nav className="tab-bar" aria-label="Main">
        {TABS.map(({ to, label, icon }) => (
          <NavLink key={to} to={to}>
            <svg aria-hidden="true">
              <use href={`/icons.svg#${icon}`} />
            </svg>
            {label}
          </NavLink>
        ))}
      </nav>
      {signOutFailed && (
        <p className="shell-error" role="alert">
          Couldn't sign out. Check your connection and try again.
        </p>
      )}
      <main className="shell-main">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
