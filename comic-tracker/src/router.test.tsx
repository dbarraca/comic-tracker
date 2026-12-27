import { AuthRetryableFetchError } from '@supabase/supabase-js'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './test/renderApp'

const heading = (name: string) => screen.findByRole('heading', { name })
const signInButton = () => screen.findByRole('button', { name: 'Sign in' })

describe('signed out', () => {
  it.each([
    '/',
    '/login',
    '/search',
    '/collection',
    '/shopping',
    '/reading',
    '/nope',
  ])('shows only login at %s', async (path) => {
    const { router } = renderApp(path, 'signedOut')
    await signInButton()
    expect(router.state.location.pathname).toBe('/login')
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})

describe('signed in', () => {
  it.each([
    ['/', '/search', 'Search'],
    ['/login', '/search', 'Search'],
    ['/search', '/search', 'Search'],
    ['/collection', '/collection', 'Collection'],
    ['/shopping', '/shopping', 'Shopping lists'],
    ['/reading', '/reading', 'Reading'],
    ['/nope', '/nope', 'Page not found'],
  ])('%s opens %s', async (path, expected, title) => {
    const { router } = renderApp(path, 'signedIn')
    await heading(title)
    expect(router.state.location.pathname).toBe(expected)
  })

  it('moves between tabs and marks the current one', async () => {
    renderApp('/search', 'signedIn')
    await userEvent.click(await screen.findByRole('link', { name: 'Reading' }))
    await heading('Reading')
    expect(
      screen.getByRole('link', { current: 'page' }).textContent,
    ).toBe('Reading')
  })

  it('signs out this device only', async () => {
    const { signOut } = renderApp('/collection', 'signedIn')
    await userEvent.click(
      await screen.findByRole('button', { name: 'Sign out' }),
    )
    await signInButton()
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' })
  })

  it('says so when sign-out fails', async () => {
    const { signOut } = renderApp('/collection', 'signedIn')
    signOut.mockResolvedValue({ error: new AuthRetryableFetchError('', 0) })
    await userEvent.click(
      await screen.findByRole('button', { name: 'Sign out' }),
    )
    expect((await screen.findByRole('alert')).textContent).toMatch(
      /couldn't sign out/i,
    )
  })

  it('returns to the same page after the session ends elsewhere', async () => {
    const { router, changeSession } = renderApp(
      '/collection?sort=title',
      'signedIn',
    )
    await heading('Collection')
    await changeSession(false)
    await signInButton()
    await changeSession(true)
    await heading('Collection')
    expect(router.state.location.search).toBe('?sort=title')
  })
})

describe('loading', () => {
  it('shows neither login nor the page until the session is known', async () => {
    const { changeSession } = renderApp('/collection', 'loading')
    await screen.findByRole('status')
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull()
    expect(screen.queryByRole('heading')).toBeNull()
    await changeSession(true)
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull())
    await heading('Collection')
  })
})
