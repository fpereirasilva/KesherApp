/**
 * Client-side Asaas helper - calls server API routes
 * API key is NEVER exposed to the browser
 */

export interface AsaasCustomer {
  id?: string
  name: string
  email: string
  phone?: string
  cpfCnpj?: string
  externalReference?: string
}

export interface AsaasSubscription {
  id?: string
  customer: string
  billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX' | 'UNDEFINED'
  value: number
  nextDueDate: string
  cycle: 'MONTHLY' | 'YEARLY'
  description?: string
  externalReference?: string
}

export async function getOrCreateAsaasCustomer(user: {
  id: string
  full_name: string
  email: string
  phone?: string | null
  city?: string
  state?: string
}): Promise<AsaasCustomer> {
  const res = await fetch('/api/payment/create-customer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  })
  if (!res.ok) throw new Error('Failed to create customer')
  return res.json()
}

export async function createSubscription(data: AsaasSubscription): Promise<AsaasSubscription> {
  const res = await fetch('/api/payment/create-subscription', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create subscription')
  return res.json()
}

export async function getPixQrCode(paymentId: string): Promise<{
  encodedImage: string
  payload: string
  expirationDate: string
}> {
  const res = await fetch(`/api/payment/pix-qrcode?paymentId=${paymentId}`)
  if (!res.ok) throw new Error('Failed to get PIX QR code')
  return res.json()
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  const res = await fetch('/api/payment/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subscriptionId }),
  })
  if (!res.ok) throw new Error('Failed to cancel subscription')
}

export async function createShidduchSubscription(
  customerId: string,
  userId: string,
  billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX' = 'PIX',
  billingCycle: 'monthly' | 'annual' = 'monthly'
): Promise<AsaasSubscription> {
  const nextMonth = new Date()
  nextMonth.setMonth(nextMonth.getMonth() + 1)
  const isAnnual = billingCycle === 'annual'

  return createSubscription({
    customer: customerId,
    billingType,
    value: isAnnual ? 360.00 : 36.00,
    nextDueDate: nextMonth.toISOString().split('T')[0],
    cycle: isAnnual ? 'YEARLY' : 'MONTHLY',
    description: `Plano Shidduch Consciente ${isAnnual ? '(Anual)' : '(Mensal)'} - Kesher App`,
    externalReference: `shidduch_${billingCycle}_${userId}`,
  })
}

export async function createConexaoSubscription(
  customerId: string,
  userId: string,
  billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX' = 'PIX',
  billingCycle: 'monthly' | 'annual' = 'monthly'
): Promise<AsaasSubscription> {
  const nextMonth = new Date()
  nextMonth.setMonth(nextMonth.getMonth() + 1)
  const isAnnual = billingCycle === 'annual'

  return createSubscription({
    customer: customerId,
    billingType,
    value: isAnnual ? 720.00 : 72.00,
    nextDueDate: nextMonth.toISOString().split('T')[0],
    cycle: isAnnual ? 'YEARLY' : 'MONTHLY',
    description: `Plano Conexao Aberta ${isAnnual ? '(Anual)' : '(Mensal)'} - Kesher App`,
    externalReference: `conexao_${billingCycle}_${userId}`,
  })
}

// Legacy export for backwards compat
export const asaas = {
  createCustomer: getOrCreateAsaasCustomer,
  createSubscription,
  cancelSubscription,
  getPixQrCode,
}
