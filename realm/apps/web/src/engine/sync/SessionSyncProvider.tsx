'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { LiveToken, Scene, CombatEncounter, Combatant, ConditionInstance, FogState, RealtimeEventType } from '@realm/shared';

// For local dev without a real Supabase backend, we'll gracefully degrade
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'mock-key';

let supabaseClient: SupabaseClient | null = null;
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
}

import { useEngineStore } from './useEngineStore';

export function SessionSyncProvider({ sessionId, initialParticipants = [], children }: { sessionId: string; initialParticipants?: any[]; children: React.ReactNode }) {
  const { setTokens, updateTokenOptimistic, setOnlineUsers, setBroadcastChannel, setIsConnected } = useEngineStore();
  
  const channelRef = useRef<RealtimeChannel | null>(null);

  // Map legacy participants to LiveTokens on mount
  useEffect(() => {
    if (initialParticipants && initialParticipants.length > 0) {
      const initialTokens: Record<string, LiveToken> = {};
      initialParticipants.forEach(p => {
        initialTokens[p.id] = {
          id: p.id,
          scene_id: 'temp-scene',
          session_id: sessionId,
          campaign_id: 'temp-campaign',
          owner_user_id: null,
          linked_character_id: p.entity_type === 'character' ? p.character_id || null : null,
          linked_monster_id: null,
          name: p.name || 'Unknown',
          x: p.x || Math.random() * 500 + 100,
          y: p.y || Math.random() * 500 + 100,
          rotation: 0,
          size_category: p.entity_type === 'monster' ? 'Large' : 'Medium',
          elevation: 0,
          locked: false,
          image_url: null, // We fallback to emoji or placeholder in TokenLayer
          z_index: 0,
          created_at: new Date().toISOString(),
          // Extend LiveToken for legacy support locally
          current_hp: p.hp_current,
          max_hp: p.hp_max,
          temp_hp: 0,
          visible_to_players: true,
        };
      });
      setTokens(initialTokens);
    }
  }, [initialParticipants, sessionId, setTokens]);

  // Initialize and connect channel
  useEffect(() => {
    if (!supabaseClient || !sessionId) return;

    const channel = supabaseClient.channel(`session:${sessionId}`, {
      config: {
        presence: { key: 'user' },
        broadcast: { ack: false }
      }
    });

    channelRef.current = channel;

    // Connect the store's broadcast event to the actual channel
    setBroadcastChannel((type: RealtimeEventType, payload: any) => {
      channel.send({
        type: 'broadcast',
        event: 'sync_event',
        payload: { type, payload }
      });
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        // Extract online user IDs
        const online = Object.keys(state);
        setOnlineUsers(online);
      })
      .on('broadcast', { event: 'sync_event' }, ({ payload }) => {
        // Handle incoming ephemeral events
        const event = payload as { type: RealtimeEventType, payload: any };
        if (event.type === 'token_move') {
          updateTokenOptimistic(event.payload.id, {
            x: event.payload.x,
            y: event.payload.y,
            rotation: event.payload.rotation,
          });
        } else if (event.type === 'fog_brush') {
          useEngineStore.setState(s => {
            if (!s.fog) return s;
            const set = new Set(s.fog.revealed_cells);
            if (event.payload.action === 'reveal') {
              set.add(event.payload.cellKey);
            } else {
              set.delete(event.payload.cellKey);
            }
            return { fog: { ...s.fog, revealed_cells: Array.from(set) } };
          });
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tokens', filter: `session_id=eq.${sessionId}` }, (payload) => {
        // Handle durable token state changes
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          updateTokenOptimistic(payload.new.id, payload.new as LiveToken);
        } else if (payload.eventType === 'DELETE') {
          // Deletion logic would need a new action in the store, for now this is fine.
        }
      })
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
      });

    return () => {
      channel.unsubscribe();
      setIsConnected(false);
    };
  }, [sessionId, setOnlineUsers, updateTokenOptimistic, setBroadcastChannel]);

  return <>{children}</>;
}

// We map the old hook to the new store for backwards compatibility with components that haven't migrated
export function useSessionSync() {
  const store = useEngineStore();
  return {
    isConnected: store.isConnected,
    state: store,
    broadcastEvent: store.broadcastEvent,
    updateTokenOptimistic: store.updateTokenOptimistic,
    updateFogOptimistic: store.updateFogOptimistic
  };
}
