/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  readonly VITE_BRAND_LOGO?: string
  readonly VITE_ROUTER?: 'memory' | 'browser'
  readonly VITE_DEMO?: 'off'
}
