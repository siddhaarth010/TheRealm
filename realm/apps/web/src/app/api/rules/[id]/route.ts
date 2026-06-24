import { NextResponse } from 'next/server';
import { getRuleById } from '@/lib/rules';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  const rule = await getRuleById(resolvedParams.id);
  
  if (!rule) {
    return NextResponse.json({ error: 'Rule not found' }, { status: 404 });
  }

  return NextResponse.json(rule);
}
