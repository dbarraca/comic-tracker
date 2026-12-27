# Comic search plan (paused)

Kept for reference. When it resumes, its tooling, Supabase project and login steps will already be done; it still needs the Supabase CLI and TanStack Query.

## Context

`docs/specs/comic-search.md` is milestone 1 of the PRD: find an issue, trade or collected work and view its details. The app in `comic-tracker/` is still the untouched Vite + React 19 + TypeScript starter: no router, Supabase, tests or login. The spec's data model, API contracts and edge cases are thin or blank, so this plan defines them.

**Outcome:** on a phone, you sign in, search, scroll results and open a comic's details, with API keys kept off the client and repeat searches served from cache.

### Decisions made
- **Sources:** Metron first, ComicVine title search as a fallback. Marvel is dropped: secondary sources report its API was retired in October 2025.
- **Genre:** no search tab. Genres appear in details only.
- **Login:** included now, with public sign-ups off.
- **Ambiguous names:** pick a match first; skipped when there is only one.

### Assumptions (correct me if wrong)
- "Title" searches series names directly and accepts an issue number (`Amazing Spider-Man 300`). "Series" picks a series first, then lists its issues. Metron has no filter for individual story titles.
- "Adjacent characters" means the other characters appearing in the same issue.
- Login is email + password, with your user created in the Supabase dashboard.
- Not included: collection/wishlist/read buttons, offline use, manual entry, production hosting.

## Architecture

```
React app -> Supabase Edge Function "comics" -> cache tables -> Metron / ComicVine
```

The browser never calls either API directly: keys must stay secret, and no CORS support was found for either.

## 1. External setup (you do these)

| Service | Steps | Produces |
|---|---|---|
| Metron | Create an account at metron.cloud, then create a token under "API Tokens" on the account page | `METRON_TOKEN` |
| ComicVine | Sign up, then get a key at comicvine.gamespot.com/api | `COMICVINE_API_KEY` |
| Supabase | Create a free project, turn off new sign-ups, add your user under Authentication | Project ref, URL, publishable key |

- Run `npx supabase login` yourself, since it is interactive.
- The two API credentials go in as Edge Function secrets, never in a `VITE_` variable. Only the Supabase URL and publishable key go in `comic-tracker/.env.local` (already gitignored).
- Docker isn't installed, so we use the hosted project rather than a local Supabase. Free projects pause after a week of inactivity.

### API limits that shape the design

| | Metron | ComicVine |
|---|---|---|
| Auth | `Authorization: Bearer` | `api_key` query parameter |
| Limit | 20/min and 5,000/day; 429 with `Retry-After` | 200 per resource per hour, plus burst detection |
| Page size | 100, fixed | Up to 100 |
| Terms | No data or image terms found | Non-commercial; link back wherever data is shown |

- **No sort option in Metron.** Sorting covers loaded results only, and the UI says so ("Sorted 100 of 640 loaded").
- **Writer/Artist can be imprecise.** From reading Metron's code, its creator and role filters don't have to match the same credit. An artist searched under Writer can return issues someone else wrote. We drop contradictions when credits are already cached and label the rest "role confirmed in details". Checking every result would exceed the rate limit.
- **Metron's issue list has no format.** The trade/hardcover filter is therefore offered on the Series tab only, where Metron supports it.

## 2. Database

One migration, two tables:

**`catalog_issues`**: a stable record that the collection feature can reference later
- `id uuid` PK, `source` (`metron` | `comicvine`), `source_id`, unique on (`source`, `source_id`)
- `cv_id` (indexed), `series_name`, `series_source_id`, `volume`, `number text`, `cover_date`, `store_date`, `publisher`, `image_url`
- `detail jsonb`, `detail_fetched_at`, `updated_at`

`number` is text because issues can be numbered `1/2` or `1.MU`. Publisher is null until details are fetched, as Metron's issue list omits it.

**`catalog_query_cache`**: `cache_key` PK, `response jsonb`, `expires_at`

- **Access:** RLS on for both. Signed-in users can read `catalog_issues`; nobody can read the query cache from the client. Only the Edge Function writes.
- **Cache life:** searches 24 hours, name matches and issue details 7 days, roles 30 days. If the API fails, serve expired data marked as stale.
- Variants stay inside `detail` for now. Metron gives them no ID, so milestone 2 will need its own variants table.

## 3. Edge Function contract

`POST /functions/v1/comics`; signed-in user required.

| `action` | Input | Upstream |
|---|---|---|
| `lookup` | `type` (series, character, creator, publisher), `q`, `format?`, `page` | Metron `/series/`, `/character/`, `/creator/`, `/publisher/` |
| `issues` | One of `title`, `seriesId`, `characterId`, `creatorId` + `role`, `publisherId`; `filters` (year, publisher, number); `page` | Metron `/issue/` |
| `issue` | `source`, `sourceId` | Metron `/issue/{id}/` or ComicVine `/issue` |
| `cvVolumes` | `q` | ComicVine volume search |
| `cvIssues` | `volumeId`, `number?`, `page` | ComicVine `/issues` |

- List response: `{ items, total, page, hasMore, stale }`
- Error response: `{ error: { code, message, retryAfter? } }`, where code is `unauthorized`, `bad_request`, `rate_limited`, `upstream_unavailable` or `not_found`
- **Duplicates:** opening a ComicVine issue first checks Metron by `cv_id` and uses the Metron record if there is one.
- Never log ComicVine URLs, as they contain the key.

## 4. Work steps

Each step ends in something you can check.

1. **Complete the spec.** Fill in the blank sections, remove Marvel and Genre, fix "volumns".
2. **Tooling.** Add `@supabase/supabase-js`, `react-router`, `@tanstack/react-query`; dev: `supabase`, `vitest`, `jsdom`, Testing Library. Remove starter content. *Check: build, lint and an empty test run pass.*
3. **Supabase setup.** `supabase init`, link, write and push the migration. *Check: tables exist; a signed-out read returns nothing.*
4. **API spike.** With your real credentials, save sample responses as test fixtures. Confirm role names/IDs, ComicVine search parameters, and that covers load from another site. *Check: fixtures match the contract; adjust it here if not.*
5. **Edge Function, Metron.** Auth check, client, mappers, title parser, cache, then `lookup`, `issues`, `issue`. *Check: mapper and parser tests pass; a curl search works; the repeat is served from cache.*
6. **Login.** Sign-in page and protected routes. *Check: signed-out visits go to login.*
7. **Basic search.** Search field, Title tab, compact results, "Load more". *Check: `Amazing Spider-Man 300` finds the issue.*
8. **Remaining tabs.** Character, Series, Writer, Artist, Publisher, with the pick-a-match step. *Check: each tab reaches issues.*
9. **Details page.** Cover with full-screen view, facts, credits, variants, genres, related links. *Check: opens from results and by direct URL.*
10. **View, filter, sort.** Expanded/compact toggle (remembered), filter panel, sort menu. *Check: settings survive the back button.*
11. **ComicVine fallback.** When a title search finds nothing, offer "Search ComicVine", with a link back on every result. *Check: a comic missing from Metron can be opened.*
12. **Polish.** Error states below, 375px layout, keyboard and screen-reader pass.

Search state (tab, term, picked match, filters, sort) lives in the URL, so Back and refresh work.

## 5. Files

All under `comic-tracker/`.

**Create: backend**
```
supabase/config.toml                       (generated)
supabase/migrations/<timestamp>_catalog.sql
supabase/functions/_shared/types.ts        shared request/response types
supabase/functions/comics/index.ts         auth, validation, routing
supabase/functions/comics/metron.ts        client + mappers
supabase/functions/comics/comicvine.ts     client + mappers
supabase/functions/comics/cache.ts
supabase/functions/comics/parseTitle.ts    "Series 300" -> series + number
supabase/functions/comics/__fixtures__/    saved API samples
supabase/functions/comics/*.test.ts        mappers, parser
```

**Create: frontend**
```
.env.example
src/lib/supabase.ts
src/lib/comicsApi.ts                       typed calls to the function
src/auth/AuthProvider.tsx, useAuth.ts, RequireAuth.tsx, LoginPage.tsx
src/search/SearchPage.tsx, search.css
src/search/SearchBar.tsx, ParameterTabs.tsx, MatchPicker.tsx
src/search/ResultsList.tsx, ComicListItem.tsx
src/search/ResultControls.tsx              filter, sort, view toggle
src/search/useSearchState.ts               URL state
src/search/sortIssues.ts
src/comic/ComicDetailsPage.tsx, CoverViewer.tsx, RelatedLinks.tsx, comic.css
src/test/setup.ts
*.test.ts(x) beside the code they cover
```

**Modify**
- `package.json`, `vite.config.ts` (test config), `index.html` (title)
- `src/main.tsx`, `src/App.tsx` (providers and routes)
- `src/index.css`: keep its colour variables and dark mode, make the layout mobile first
- `public/icons.svg`: reuse this sprite for the tab icons
- `../docs/specs/comic-search.md`

**Delete:** `src/App.css`, `src/assets/{hero.png,react.svg,vite.svg}`

Your uncommitted README and spec-template moves stay as they are.

## 6. Edge cases

| Case | Behaviour |
|---|---|
| Empty search | Button disabled, no request |
| No results | Suggest another tab; on Title, offer ComicVine |
| Series name ending in a number (`Spider-Man 2099`) | If series + number finds nothing, retry with the full text as the name |
| Rate limited | Show cached data if any, otherwise a retry countdown; no automatic retry loop |
| API down | Stale results with a notice, or an error with Retry |
| Missing or broken cover | Placeholder with title and number |
| Missing date, volume or credits | Hide the row; undated comics sort last |
| Issue numbers `1/2`, `1.MU`, `-1` | Numeric-aware sort with a text fallback |
| Session expired | Go to login, then back to the same search |
| Fast repeated searches | Only the latest result is shown |

## 7. Verification

**Automated:** `npm run test`, `npm run lint`, `npm run build`. Tests cover both API mappers, the title parser, issue sorting, URL state, the match picker (none, one, many) and error states. They use fixtures, never live APIs.

**Security**
- Function call without a valid login returns 401.
- Signed-out clients can't read either table; signed-in clients can't write.
- Neither API credential appears in `dist/` after a build.

**By hand, on a phone** (`npm run dev -- --host`) at about 375px:
1. Sign in, search `Amazing Spider-Man 300`, open it, enlarge the cover, go back to the same place in the results.
2. Search each of the six tabs, including a name with several matches.
3. Find a trade using the Series format filter.
4. Change filter, sort and view, then refresh.
5. Search something Metron lacks and open it from ComicVine.
6. Time searches: the 2-second PRD target should hold for cached ones. Record uncached times, which depend on Metron.

## 8. Risks

- **Coverage:** neither source is confirmed to meet the PRD's 95% target. Try about 20 comics you own during step 4, before building the UI.
- **Terms:** I couldn't read Metron's own docs site (it blocks automated access), so check its terms when you sign up. We link to covers rather than copying them. ComicVine's non-commercial rule matters if this ever becomes a paid product.
- **Free database limit (500 MB):** fine for on-demand caching, not for copying a full catalog.
