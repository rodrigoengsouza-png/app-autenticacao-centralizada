import { NextRequest, NextResponse } from 'next/server'
import { loginUser } from '@/lib/auth'
import { loginSchema } from '@/lib/validations'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validar dados
    const validatedData = loginSchema.parse(body)
    
    // Fazer login
    const result = await loginUser(validatedData)
    
    if (result.success) {
      return NextResponse.json(result, { status: 200 })
    } else {
      return NextResponse.json(result, { status: 401 })
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Dados inválidos' },
      { status: 400 }
    )
  }
}