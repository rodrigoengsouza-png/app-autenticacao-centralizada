import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para as tabelas
export interface User {
  id: string
  email: string
  nome_completo: string
  role: 'admin' | 'usuario_comum'
  escritorio_id: string
  status: 'ativo' | 'inativo'
  criado_em: string
  atualizado_em: string
}

export interface Escritorio {
  id: string
  nome: string
  criado_em: string
}