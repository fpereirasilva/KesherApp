import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { SUPER_ADMIN_EMAILS } from '@/config/superAdmins'

interface CreateUserRequest {
  email: string
  password: string
  fullName: string
  subscriptionPlan: 'shidduch' | 'conexao'
  adminId: string
}

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient()
    const { email, password, fullName, subscriptionPlan, adminId }: CreateUserRequest = await request.json()

    if (!email || !password || !fullName) {
      return NextResponse.json({ error: 'Email, senha e nome sao obrigatorios' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'A senha deve ter no minimo 8 caracteres' }, { status: 400 })
    }

    // Verificar admin autorizado
    const { data: adminUser } = await supabase
      .from('admin_users')
      .select('email, role, permissions')
      .eq('user_id', adminId)
      .eq('is_active', true)
      .maybeSingle()

    const isAuthorized = adminUser && (
      SUPER_ADMIN_EMAILS.includes(adminUser.email?.toLowerCase()) ||
      adminUser.role === 'super_admin' ||
      adminUser.permissions?.full_access ||
      adminUser.permissions?.can_manage_users
    )

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Acesso nao autorizado' }, { status: 403 })
    }

    // Verificar email existente
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('user_id')
      .ilike('email', email)
      .maybeSingle()

    if (existingUser) {
      return NextResponse.json({ error: 'Email ja cadastrado' }, { status: 400 })
    }

    // Criar usuario
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: email.toLowerCase(),
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, created_by_admin: true }
    })

    if (authError || !authData.user) {
      return NextResponse.json({ error: authError?.message || 'Erro ao criar usuario' }, { status: 400 })
    }

    const userId = authData.user.id

    await supabase.from('user_approval_status').insert({
      user_id: userId,
      status: 'approved',
      reviewed_by: adminId,
      reviewed_at: new Date().toISOString(),
      notes: 'Usuario criado pelo administrador'
    })

    await supabase.from('profiles').insert({
      user_id: userId,
      email: email.toLowerCase(),
      full_name: fullName,
      subscription_plan: subscriptionPlan,
      is_active: true,
      is_verified: false,
      profile_completed: false,
      questionnaire_completed: false,
      active_matches_count: 0,
      created_at: new Date().toISOString(),
      last_active: new Date().toISOString()
    })

    return NextResponse.json({ success: true, userId, email, message: 'Usuario criado com sucesso' })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro interno' }, { status: 500 })
  }
}
