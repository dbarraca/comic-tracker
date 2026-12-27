import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { AuthProvider } from './auth/AuthProvider'
import { supabase } from './lib/supabase'
import { routes } from './router'

const router = createBrowserRouter(routes)

function App() {
  if (!supabase) {
    return (
      <main className="message-page">
        <title>Setup needed · Comic Tracker</title>
        <h1>Setup needed</h1>
        <p>
          The Supabase settings are missing or invalid. Copy{' '}
          <code>.env.example</code> to <code>.env.local</code>, fill in both
          values, then restart the dev server.
        </p>
      </main>
    )
  }

  return (
    <AuthProvider client={supabase}>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
