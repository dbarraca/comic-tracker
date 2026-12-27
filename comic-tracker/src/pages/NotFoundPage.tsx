import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <>
      <title>Page not found · Comic Tracker</title>
      <h1>Page not found</h1>
      <Link to="/search">Go to Search</Link>
    </>
  )
}
