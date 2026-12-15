// Configuración pública del proyecto de Supabase (no son secretos: la
// seguridad la ponen las funciones SQL de supabase/multijugador.sql).
// En local van en .env.local; en Vercel, en las variables de entorno.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY

export const onlineAvailable = Boolean(SUPABASE_URL && SUPABASE_KEY)
