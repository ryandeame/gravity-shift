import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const payload = await request.json();
        console.info('[Transport]', payload);
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.warn('[Transport] invalid payload', error);
        return NextResponse.json({ ok: false }, { status: 400 });
    }
}
