import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

interface AsaasWebhookEvent {
  event: string
  payment?: {
    id: string
    customer: string
    value: number
    netValue: number
    status: string
    billingType: string
    confirmedDate?: string
    paymentDate?: string
    dueDate: string
    externalReference?: string
  }
  subscription?: {
    id: string
    customer: string
    status: string
    value: number
    cycle: string
    nextDueDate?: string
    externalReference?: string
  }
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
    const webhookData: AsaasWebhookEvent = await request.json()

    // Pagamento confirmado
    if (webhookData.event === 'PAYMENT_RECEIVED' || webhookData.event === 'PAYMENT_CONFIRMED') {
      const payment = webhookData.payment!

      const { data: subscription } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('asaas_payment_id', payment.id)
        .maybeSingle()

      if (subscription) {
        await supabase
          .from('user_subscriptions')
          .update({
            status: 'active',
            updated_at: new Date().toISOString(),
            next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          })
          .eq('id', subscription.id)
      } else if (payment.externalReference) {
        const { data: subByRef } = await supabase
          .from('user_subscriptions')
          .select('*')
          .eq('id', payment.externalReference)
          .maybeSingle()

        if (subByRef) {
          await supabase
            .from('user_subscriptions')
            .update({
              status: 'active',
              asaas_payment_id: payment.id,
              updated_at: new Date().toISOString(),
              next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            })
            .eq('id', subByRef.id)
        }
      }

      return NextResponse.json({ success: true, message: 'Pagamento processado' })
    }

    // Pagamento vencido
    if (webhookData.event === 'PAYMENT_OVERDUE') {
      const payment = webhookData.payment!
      const { data: subscription } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('asaas_payment_id', payment.id)
        .maybeSingle()

      if (subscription) {
        await supabase
          .from('user_subscriptions')
          .update({ status: 'overdue', updated_at: new Date().toISOString() })
          .eq('id', subscription.id)
      }

      return NextResponse.json({ success: true, message: 'Pagamento vencido processado' })
    }

    // Pagamento cancelado
    if (webhookData.event === 'PAYMENT_DELETED') {
      const payment = webhookData.payment!
      const { data: subscription } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('asaas_payment_id', payment.id)
        .maybeSingle()

      if (subscription && subscription.status === 'pending') {
        await supabase
          .from('user_subscriptions')
          .update({
            status: 'canceled',
            canceled_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', subscription.id)
      }

      return NextResponse.json({ success: true, message: 'Cancelamento processado' })
    }

    // Renovacao de assinatura
    if (webhookData.event === 'SUBSCRIPTION_PAYMENT_RECEIVED') {
      const subscription = webhookData.subscription!
      const { data: dbSub } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('asaas_subscription_id', subscription.id)
        .maybeSingle()

      if (dbSub) {
        await supabase
          .from('user_subscriptions')
          .update({
            status: 'active',
            updated_at: new Date().toISOString(),
            next_billing_date: subscription.nextDueDate,
            expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          })
          .eq('id', dbSub.id)
      }

      return NextResponse.json({ success: true, message: 'Renovacao processada' })
    }

    // Assinatura cancelada
    if (webhookData.event === 'SUBSCRIPTION_CANCELLED') {
      const subscription = webhookData.subscription!
      const { data: dbSub } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('asaas_subscription_id', subscription.id)
        .maybeSingle()

      if (dbSub) {
        await supabase
          .from('user_subscriptions')
          .update({
            status: 'canceled',
            canceled_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', dbSub.id)
      }

      return NextResponse.json({ success: true, message: 'Cancelamento processado' })
    }

    return NextResponse.json({ success: true, message: 'Evento recebido', event: webhookData.event })
  } catch (error: any) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
