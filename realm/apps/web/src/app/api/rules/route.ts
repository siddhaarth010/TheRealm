import { NextResponse } from 'next/server';
import { getAllRules } from '@/lib/rules';

export async function GET() {
  const rules = await getAllRules();
  return NextResponse.json(rules);
}
