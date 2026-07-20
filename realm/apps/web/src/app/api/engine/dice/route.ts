import { NextResponse } from 'next/server';
import { rollDice, parseDiceNotation } from '@realm/shared/src/engine/diceParser';

export async function POST(request: Request) {
  try {
    const { notation, advantageState } = await request.json();
    
    // Server securely parses and generates the result
    const parsed = parseDiceNotation(notation);
    if (advantageState === 'advantage') parsed.isAdvantage = true;
    if (advantageState === 'disadvantage') parsed.isDisadvantage = true;

    const result = rollDice(parsed);

    // In a full implementation:
    // 1. Get user session from Supabase Auth
    // 2. Insert into `dice_rolls` table
    // 3. Broadcast to the Realtime channel so everyone sees the 3D dice animation
    // const supabase = createRouteHandlerClient({ cookies });
    // await supabase.from('dice_rolls').insert({...result, user_id: user.id});
    // supabase.channel('session:XYZ').send({type: 'broadcast', event: 'dice_roll', payload: result})

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
