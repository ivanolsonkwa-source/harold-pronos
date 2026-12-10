import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

// Appelée chaque jour par le cron Vercel : garde le projet Supabase gratuit actif.
export async function GET() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  const { error } = await sb.from('site_settings').select('id').limit(1)
  return Response.json({ ok: !error })
}
