import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

interface QuestionnaireData {
  has_addictions?: string
  accepts_spiritual_guidance?: string
  wants_children?: string
  accepts_partner_with_children?: string
  financial_situation?: string
  has_debts?: string
  financial_organization?: number
  jealousy_level?: number
  aggressive_history?: string
  emotional_balance?: number
  tendency_to_control?: boolean
  [key: string]: any
}

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient()
    const { userId, questionnaireData }: { userId: string; questionnaireData: QuestionnaireData } = await request.json()

    const alerts: Array<{
      user_id: string
      alert_type: string
      alert_reason: string
      severity: 'low' | 'medium' | 'high'
      questionnaire_data: QuestionnaireData
      status: 'pending'
    }> = []

    if (questionnaireData.has_addictions === 'current') {
      alerts.push({
        user_id: userId,
        alert_type: 'addiction',
        alert_reason: 'Usuario declarou vicio ativo. Avaliar estabilidade emocional.',
        severity: 'high',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if (questionnaireData.accepts_spiritual_guidance === 'no') {
      alerts.push({
        user_id: userId,
        alert_type: 'spiritual_guidance',
        alert_reason: 'Usuario nao esta aberto a acompanhamento espiritual.',
        severity: 'medium',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if (questionnaireData.wants_children === 'no' && questionnaireData.accepts_partner_with_children === 'no') {
      alerts.push({
        user_id: userId,
        alert_type: 'family_planning',
        alert_reason: 'Diferenca de proposito familiar.',
        severity: 'medium',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if (
      questionnaireData.financial_situation === 'unstable' &&
      questionnaireData.has_debts === 'many' &&
      (questionnaireData.financial_organization || 0) < 3
    ) {
      alerts.push({
        user_id: userId,
        alert_type: 'financial',
        alert_reason: 'Instabilidade financeira e desorganizacao.',
        severity: 'medium',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if ((questionnaireData.jealousy_level || 0) >= 4) {
      alerts.push({
        user_id: userId,
        alert_type: 'emotional',
        alert_reason: 'Alto nivel de ciume declarado.',
        severity: 'medium',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if (questionnaireData.aggressive_history === 'yes') {
      alerts.push({
        user_id: userId,
        alert_type: 'aggression',
        alert_reason: 'Historico de comportamento agressivo. ATENCAO: Risco de violencia.',
        severity: 'high',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if ((questionnaireData.emotional_balance || 5) <= 2) {
      alerts.push({
        user_id: userId,
        alert_type: 'emotional',
        alert_reason: 'Baixo equilibrio emocional auto-declarado.',
        severity: 'medium',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if (questionnaireData.tendency_to_control) {
      alerts.push({
        user_id: userId,
        alert_type: 'behavioral',
        alert_reason: 'Tendencia a controlar o parceiro.',
        severity: 'medium',
        questionnaire_data: questionnaireData,
        status: 'pending',
      })
    }

    if (alerts.length > 0) {
      const { error } = await supabase.from('alerts').insert(alerts)
      if (error) throw error
    }

    return NextResponse.json({ success: true, alertsCreated: alerts.length })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
