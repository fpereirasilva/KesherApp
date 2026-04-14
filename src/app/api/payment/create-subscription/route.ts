import { NextResponse } from 'next/server'
import { createSubscription } from '@/lib/asaas-server'

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const subscription = await createSubscription(data)
    return NextResponse.json(subscription)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
