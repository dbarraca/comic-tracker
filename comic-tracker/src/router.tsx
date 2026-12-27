import { Navigate, type RouteObject } from 'react-router'
import { RedirectIfSignedIn, RequireAuth } from './auth/guards'
import { LoginPage } from './auth/LoginPage'
import { AppShell } from './layout/AppShell'
import { ErrorPage } from './pages/ErrorPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlaceholderPage } from './pages/PlaceholderPage'

export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <RedirectIfSignedIn />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
      {
        // Everything in here needs a signed-in user
        element: <RequireAuth />,
        children: [
          { path: '/', element: <Navigate to="/search" replace /> },
          {
            element: <AppShell />,
            children: [
              { path: '/search', element: <PlaceholderPage title="Search" /> },
              {
                path: '/collection',
                element: <PlaceholderPage title="Collection" />,
              },
              {
                path: '/shopping',
                element: <PlaceholderPage title="Shopping lists" />,
              },
              {
                path: '/reading',
                element: <PlaceholderPage title="Reading" />,
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]
