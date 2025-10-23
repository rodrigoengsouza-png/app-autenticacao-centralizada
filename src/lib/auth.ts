import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { supabase } from './supabase'

const JWT_SECRET = process.env.JWT_SECRET || 'cooarq-secret-key-2024'

export interface RegisterData {
  email: string
  senha: string
  nome_completo: string
  escritorio_id?: string
}

export interface LoginData {
  email: string
  senha: string
}

export interface AuthResponse {
  success: boolean
  message: string
  token?: string
  user?: any
}

// Função para registrar usuário
export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  try {
    // Verificar se email já existe
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', data.email)
      .single()

    if (existingUser) {
      return {
        success: false,
        message: 'Este email já está cadastrado'
      }
    }

    // Criptografar senha
    const hashedPassword = await bcrypt.hash(data.senha, 12)

    // Buscar escritório padrão se não fornecido
    let escritorio_id = data.escritorio_id
    if (!escritorio_id) {
      const { data: escritorio } = await supabase
        .from('escritorios')
        .select('id')
        .limit(1)
        .single()
      
      escritorio_id = escritorio?.id
    }

    // Inserir usuário
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        email: data.email,
        senha: hashedPassword,
        nome_completo: data.nome_completo,
        role: 'usuario_comum',
        escritorio_id,
        status: 'ativo'
      })
      .select()
      .single()

    if (error) {
      return {
        success: false,
        message: 'Erro ao criar usuário: ' + error.message
      }
    }

    // Gerar token JWT
    const token = jwt.sign(
      { 
        userId: newUser.id, 
        email: newUser.email,
        role: newUser.role 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return {
      success: true,
      message: 'Usuário registrado com sucesso',
      token,
      user: newUser
    }
  } catch (error) {
    return {
      success: false,
      message: 'Erro interno do servidor'
    }
  }
}

// Função para fazer login
export async function loginUser(data: LoginData): Promise<AuthResponse> {
  try {
    // Buscar usuário por email
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', data.email)
      .eq('status', 'ativo')
      .single()

    if (error || !user) {
      return {
        success: false,
        message: 'Email ou senha incorretos'
      }
    }

    // Verificar senha
    const isValidPassword = await bcrypt.compare(data.senha, user.senha)
    
    if (!isValidPassword) {
      return {
        success: false,
        message: 'Email ou senha incorretos'
      }
    }

    // Atualizar timestamp de último acesso
    await supabase
      .from('users')
      .update({ atualizado_em: new Date().toISOString() })
      .eq('id', user.id)

    // Gerar token JWT
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return {
      success: true,
      message: 'Login realizado com sucesso',
      token,
      user: { ...user, senha: undefined } // Remove senha da resposta
    }
  } catch (error) {
    return {
      success: false,
      message: 'Erro interno do servidor'
    }
  }
}

// Função para verificar token
export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}