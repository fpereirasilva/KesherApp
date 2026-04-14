import { NextResponse } from 'next/server'
import { getPixQrCode } from '@/lib/asaas-server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const paymentId = searchParams.get('paymentId')

    if (!paymentId) {
      return NextResponse.json({ error: 'paymentId required' }, { status: 400 })
    }

    const qrCode = await getPixQrCode(paymentId)
    return NextResponse.json(qrCode)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
