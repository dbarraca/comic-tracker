import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom doesn't implement scrolling, which ScrollRestoration uses
window.scrollTo = vi.fn()

afterEach(cleanup)
