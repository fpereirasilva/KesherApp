import { NextResponse } from 'next/server'
import { getOrCreateCustomer } from '@/lib/asaas-server'

export async function POST(request: Request) {
  try {
    const user = await request.json()
    const customer = await getOrCreateCustomer(user)
    return NextResponse.json(customer)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
