import { describe, expect, it, vi } from 'vitest'

const rpc = vi.fn()
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ rpc }),
}))

describe('Supabase connection diagnostic', () => {
  it('does not claim connection when runtime credentials are missing', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    vi.resetModules()
    const { diagnoseSupabaseConnection } = await import('./supabase')
    const result = await diagnoseSupabaseConnection()
    expect(result.ok).toBe(false)
    expect(result.database).toBe(false)
    expect(rpc).not.toHaveBeenCalled()
    vi.unstubAllEnvs()
  })
})
