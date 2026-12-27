import {
  AuthApiError,
  AuthRetryableFetchError,
  type AuthError,
} from '@supabase/supabase-js'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

async function submit() {
  await userEvent.type(await screen.findByLabelText('Email'), 'me@example.com')
  await userEvent.type(screen.getByLabelText('Password'), 'hunter2')
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('LoginPage', () => {
  it('returns to the page that was asked for, leaving login out of history', async () => {
    const { router, signInWithPassword } = renderApp('/collection', 'signedOut')
    await submit()
    await screen.findByRole('heading', { name: 'Collection' })
    expect(signInWithPassword).toHaveBeenCalledWith({
      email: 'me@example.com',
      password: 'hunter2',
    })
    expect(router.state.location.pathname).toBe('/collection')
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it.each<[string, AuthError, RegExp]>([
    [
      'wrong password',
      new AuthApiError('', 400, 'invalid_credentials'),
      /incorrect/,
    ],
    [
      'too many attempts',
      new AuthApiError('', 429, 'over_request_rate_limit'),
      /too many attempts/i,
    ],
    ['offline', new AuthRetryableFetchError('', 0), /can't reach the server/i],
    ['anything else', new AuthApiError('', 400, undefined), /couldn't sign in/i],
  ])('explains the problem: %s', async (_name, error, message) => {
    const { signInWithPassword } = renderApp('/login', 'signedOut')
    signInWithPassword.mockResolvedValue({ error })
    await submit()
    expect(await screen.findByText(message)).toBeTruthy()
    expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe(
      'me@example.com',
    )
  })

  it('blocks a second submit while signing in', async () => {
    const { signInWithPassword } = renderApp('/login', 'signedOut')
    signInWithPassword.mockReturnValue(new Promise(() => {}))
    await submit()
    const button = await screen.findByRole<HTMLButtonElement>('button', {
      name: 'Signing in…',
    })
    expect(button.disabled).toBe(true)
    await userEvent.click(button)
    expect(signInWithPassword).toHaveBeenCalledTimes(1)
  })
})
