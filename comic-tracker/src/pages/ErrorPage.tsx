import { Link } from 'react-router'

/** Shown by the router when a page crashes while rendering. */
export function ErrorPage() {
  return (
    <main className="message-page">
      <title>Something went wrong · Comic Tracker</title>
      <h1>Something went wrong</h1>
      <Link to="/search">Go to Search</Link>
    </main>
  )
}
