import { NextResponse } from 'next/server';
import { createAltchaChallenge } from '@/lib/altcha';

export const dynamic = 'force-dynamic';

export async function GET() {
  const challenge = await createAltchaChallenge();
  return NextResponse.json(challenge, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
