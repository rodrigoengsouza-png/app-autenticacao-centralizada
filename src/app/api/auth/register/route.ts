import { NextRequest, NextResponse } from 'next/server'
import { registerUser } from '@/lib/auth'
import { registerSchema } from '@/lib/validations'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = registerSchema.parse(body)
    
    // Registrar usuário
    const result = await registerUser({
      email: validatedData.email,
      senha: validatedData.senha,
      nome_completo: validatedData.nome_completo
    })
    
    if (result.success) {
      return NextResponse.json(result, { status: 201 })
    } else {
      return NextResponse.json(result, { status: 400 })
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Dados inválidos' },
      { status: 400 }
    )
  }
}