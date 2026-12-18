import { createClient } from '@supabase/supabase-js'

// The client wants the project root (https://<ref>.supabase.co). A URL ending in /rest/v1 sends
// sign-in to /rest/v1/auth/v1/token, which PostgREST rejects with PGRST125.
const url = (process.env.REACT_APP_SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '')

export const supabase = createClient(
    url,
    process.env.REACT_APP_SUPABASE_ANON_KEY
)
