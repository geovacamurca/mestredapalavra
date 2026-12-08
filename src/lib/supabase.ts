import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const url = rawUrl?.trim().replace(/\/$/, '')
const anonKey = rawKey?.trim()

export type SupabaseConfiguration = {
  configured: boolean
  urlValid: boolean
  keyValid: boolean
  message?: string
}

function isValidProjectUrl(value?: string): boolean {
  if (!value) return false
  try {
    const parsed = new URL(value)
    return (parsed.protocol === 'https:' || parsed.hostname === 'localhost') &&
      (parsed.hostname.endsWith('.supabase.co') || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
  } catch {
    return false
  }
}

function isPublicKey(value?: string): boolean {
  // Supabase supports legacy anon JWTs and newer publishable keys in browser clients.
  return Boolean(value && (value.startsWith('sb_publishable_') || value.startsWith('eyJ')))
}

export const supabaseConfiguration: SupabaseConfiguration = {
  configured: Boolean(url && anonKey && isValidProjectUrl(url) && isPublicKey(anonKey)),
  urlValid: isValidProjectUrl(url),
  keyValid: isPublicKey(anonKey),
  ...(!url ? { message: 'VITE_SUPABASE_URL não foi definida no ambiente de execução.' } :
    !isValidProjectUrl(url) ? { message: 'VITE_SUPABASE_URL não é uma URL válida de projeto Supabase.' } :
    !anonKey ? { message: 'VITE_SUPABASE_ANON_KEY não foi definida no ambiente de execução.' } :
    !isPublicKey(anonKey) ? { message: 'A chave configurada não parece ser uma chave anon/publicável do Supabase.' } : {}),
}

export const supabaseConfigured = supabaseConfiguration.configured

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!supabaseConfigured || !url || !anonKey) {
    throw new Error(supabaseConfiguration.message ?? 'Configuração do Supabase inválida.')
  }
  client ??= createClient(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
    global: { headers: { 'X-Client-Info': 'mestre-da-palavra-web' } },
  })
  return client
}

export type ConnectionDiagnostic = {
  ok: boolean
  database: boolean
  profilesTable: boolean
  message: string
}

/** Verifies an actual request to PostgREST and the health RPC installed by migration 002. */
export async function diagnoseSupabaseConnection(): Promise<ConnectionDiagnostic> {
  if (!supabaseConfigured) {
    return { ok: false, database: false, profilesTable: false, message: supabaseConfiguration.message ?? 'Configuração incompleta.' }
  }
  try {
    const { data, error } = await getSupabase().rpc('connection_health')
    if (error) {
      if (error.code === 'PGRST202' || error.code === '42883') {
        return { ok: false, database: true, profilesTable: false, message: 'O Supabase respondeu, mas a migração de diagnóstico ainda não foi aplicada (RPC connection_health indisponível).' }
      }
      return { ok: false, database: true, profilesTable: false, message: `O Supabase respondeu, mas o diagnóstico do banco falhou: ${error.message}` }
    }
    const result = data as { database?: string; profiles_table?: boolean } | null
    const profilesTable = result?.profiles_table === true
    return {
      ok: result?.database === 'ok' && profilesTable,
      database: result?.database === 'ok',
      profilesTable,
      message: profilesTable ? 'Conexão real com Supabase e tabela profiles confirmadas.' : 'Conexão com o banco confirmada, mas a tabela profiles não foi encontrada. Aplique as migrações.',
    }
  } catch (reason) {
    return {
      ok: false,
      database: false,
      profilesTable: false,
      message: reason instanceof Error ? `Falha de rede ao acessar Supabase: ${reason.message}` : 'Falha inesperada ao acessar Supabase.',
    }
  }
}
