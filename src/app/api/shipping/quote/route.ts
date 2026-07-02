import { NextResponse } from 'next/server';
import { calculateShipping } from '@/lib/db';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const provinceCode = typeof body?.provinceCode === 'string' ? body.provinceCode : '';
  const province = typeof body?.province === 'string' ? body.province : '';
  const totalGrams = Number(body?.totalGrams);

  if (!province && !provinceCode) {
    return NextResponse.json({ error: 'Province is required.' }, { status: 400 });
  }
  if (!Number.isFinite(totalGrams) || totalGrams < 0) {
    return NextResponse.json({ error: 'Total weight must be a non-negative number.' }, { status: 400 });
  }

  try {
    const quote = await calculateShipping(provinceCode, province, totalGrams);
    return NextResponse.json({ quote });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to calculate shipping.' },
      { status: 502 },
    );
  }
}
