/**
 * Server-side Asaas client - NEVER import this in client components
 * API key is kept server-only (no NEXT_PUBLIC_ prefix)
 */

const ASAAS_API_URL = 'https://www.asaas.com/api/v3'

export interface AsaasCustomer {
  id?: string
  name: string
  email: string
  phone?: string
  cpfCnpj?: string
  postalCode?: string
  address?: string
  addressNumber?: string
  complement?: string
  province?: string
  externalReference?: string
  notificationDisabled?: boolean
  additionalEmails?: string
}

export interface AsaasSubscription {
  id?: string
  customer: string
  billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX' | 'UNDEFINED'
  value: number
  nextDueDate: string
  cycle: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'SEMIANNUALLY' | 'YEARLY'
  description?: string
  endDate?: string
  maxPayments?: number
  externalReference?: string
  split?: any[]
}

export interface AsaasPayment {
  id?: string
  customer: string
  billingType: 'BOLETO' | 'CREDIT_CARD' | 'PIX' | 'UNDEFINED'
  value: number
  dueDate: string
  description?: string
  externalReference?: string
}

async function asaasRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const apiKey = process.env.ASAAS_API_KEY
  if (!apiKey) throw new Error('ASAAS_API_KEY not configured')

  const response = await fetch(`${ASAAS_API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'access_token': apiKey,
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Asaas API Error: ${JSON.stringify(error)}`)
  }

  return response.json()
}

export async function createCustomer(data: AsaasCustomer): Promise<AsaasCustomer> {
  return asaasRequest<AsaasCustomer>('/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getCustomerByReference(externalReference: string): Promise<AsaasCustomer | null> {
  try {
    const response = await asaasRequest<{ data: AsaasCustomer[] }>(
      `/customers?externalReference=${externalReference}`
    )
    return response.data?.[0] || null
  } catch {
    return null
  }
}

export async function createSubscription(data: AsaasSubscription): Promise<AsaasSubscription> {
  return asaasRequest<AsaasSubscription>('/subscriptions', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  return asaasRequest<void>(`/subscriptions/${subscriptionId}`, { method: 'DELETE' })
}

export async function getPixQrCode(paymentId: string): Promise<{
  encodedImage: string
  payload: string
  expirationDate: string
}> {
  return asaasRequest<any>(`/payments/${paymentId}/pixQrCode`)
}

export async function getOrCreateCustomer(user: {
  id: string
  full_name: string
  email: string
  phone?: string | null
  city?: string
  state?: string
}): Promise<AsaasCustomer> {
  const existing = await getCustomerByReference(user.id)
  if (existing) return existing

  return createCustomer({
    name: user.full_name,
    email: user.email,
    phone: user.phone || undefined,
    province: user.city && user.state ? `${user.city} - ${user.state}` : undefined,
    externalReference: user.id,
    notificationDisabled: false,
  })
}
