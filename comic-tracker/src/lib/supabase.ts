import { createClient, type SupabaseClient } from '@supabase/supabase-js'

function connect(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null

  try {
    return createClient(url, key)
  } catch (error) {
    // createClient throws on a malformed URL
    console.error(error)
    return null
  }
}

/** Null when the Supabase settings are missing or invalid. */
export const supabase = connect()
