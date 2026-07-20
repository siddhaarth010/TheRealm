import { NextResponse } from 'next/server';
import { advanceTurn } from '@realm/shared/src/engine/combatStateMachine';
import { CombatEncounter, Combatant, ConditionInstance } from '@realm/shared';

export async function POST(request: Request) {
  try {
    const { encounter, combatants, conditions } = await request.json() as {
      encounter: CombatEncounter;
      combatants: Combatant[];
      conditions: ConditionInstance[];
    };
    
    // Server securely advances the turn and calculates condition expiration
    const { updatedEncounter, expiredConditions } = advanceTurn(encounter, combatants, conditions);

    // In a full implementation:
    // 1. Verify user is DM for this campaign
    // 2. Begin Supabase transaction
    // 3. Update `combat_encounters` table with `current_turn_index` and `current_round`
    // 4. Delete from `condition_instances` where id in `expiredConditions`
    // 5. Commit transaction

    return NextResponse.json({ 
      success: true, 
      updatedEncounter,
      expiredConditions 
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
