import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const FINGERSPOT_WEBHOOK_SECRET = process.env.FINGERSPOT_WEBHOOK_SECRET || 'secret_rs_efarina_123';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${FINGERSPOT_WEBHOOK_SECRET}`) {
      return NextResponse.json({ error: 'Akses Ditolak. Token tidak valid.' }, { status: 401 });
    }

    const body = await request.json();

    const res = await fetch(`${API_URL}/webhook/fingerspot`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${FINGERSPOT_WEBHOOK_SECRET}`
      },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (!res.ok) {
       return NextResponse.json({ error: data.message || 'Error dari backend' }, { status: res.status });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("Fingerspot Webhook Error:", error);
    return NextResponse.json({ error: 'Terjadi kesalahan internal server' }, { status: 500 });
  }
}
