## Summary
Private login and the routes behind it. Signed-out visitors see only the login page. Signed-in users move between Search, Collection, Shopping lists and Reading.

## Architecture overview (components, how they interact)
- `AuthProvider`: tracks the Supabase session as `loading`, `signedIn` or `signedOut`
- `RequireAuth`: wraps every private route, so new pages under it are protected by default
- `RedirectIfSignedIn`: wraps the login route
- `AppShell`: header with sign-out, tab bar, and the current page

## Data model / schema
None. Users live in Supabase Auth.

## API contracts (endpoints, request/response shapes)
Supabase client only: `onAuthStateChange`, `signInWithPassword`, `signOut` with `local` scope.

## UI structure or key flows
| Path | Signed out | Signed in |
|---|---|---|
| `/login` | Login page | Page you came from, or `/search` |
| `/` | `/login` | `/search` |
| `/search`, `/collection`, `/shopping`, `/reading` | `/login`, then back | The page |
| Anything else | `/login` | Page not found |

Tab bar sits at the bottom on phones and at the top from 768px wide.

## Tech stack and constraints (libraries, conventions to follow)
React Router (data mode), Supabase Auth, Vitest with Testing Library.

## Edge cases and error handling
- Wrong email or password: one generic message, email stays filled in
- Offline or project paused: separate "can't reach the server" message
- Session ends, or sign-out in another tab: login, then back to the same page
- Missing Supabase settings: setup message instead of a blank page
- Page crash: error screen with a link to Search

## Security and auth considerations
- Public sign-ups are turned off in the Supabase dashboard; users are added there
- Only the publishable key goes in the app
- Route protection only controls what the browser shows. Every table needs row-level security.

## Testing strategy and acceptance criteria
- Every row of the table above, session loading, return-to-page, failed login and sign-out are tested with a fake Supabase client
- Refreshing while signed in never flashes the login page

## Rollout, migration, and open questions
- The host must serve `index.html` for every path
- Add password reset before storing real collection data
