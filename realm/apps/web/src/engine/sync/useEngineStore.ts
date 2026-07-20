import { create } from 'zustand';
import { LiveToken, CombatEncounter, Combatant, ConditionInstance, FogState, RealtimeEventType } from '@realm/shared';
import throttle from 'lodash/throttle';

interface SyncState {
  tokens: Record<string, LiveToken>;
  encounters: Record<string, CombatEncounter>;
  combatants: Record<string, Combatant>;
  conditions: Record<string, ConditionInstance>;
  fog: FogState | null;
  onlineUsers: string[];
  isConnected: boolean;
}

interface EngineStore extends SyncState {
  // Actions
  setTokens: (tokens: Record<string, LiveToken>) => void;
  updateTokenOptimistic: (tokenId: string, updates: Partial<LiveToken>) => void;
  updateFogOptimistic: (newFog: FogState) => void;
  setOnlineUsers: (users: string[]) => void;
  setIsConnected: (connected: boolean) => void;
  
  // Realtime hooks
  setBroadcastChannel: (sendFn: (type: RealtimeEventType, payload: any) => void) => void;
  broadcastEvent: (type: RealtimeEventType, payload: any) => void;
  _broadcastThrottled: (type: RealtimeEventType, payload: any) => void;
}

export const useEngineStore = create<EngineStore>((set, get) => ({
  tokens: {},
  encounters: {},
  combatants: {},
  conditions: {},
  fog: null,
  onlineUsers: [],
  isConnected: false,

  setTokens: (tokens) => set({ tokens }),
  setIsConnected: (connected) => set({ isConnected: connected }),
  
  updateTokenOptimistic: (tokenId, updates) => set((state) => {
    if (!state.tokens[tokenId]) return state;
    return {
      tokens: {
        ...state.tokens,
        [tokenId]: { ...state.tokens[tokenId], ...updates }
      }
    };
  }),

  updateFogOptimistic: (newFog) => set({ fog: newFog }),

  setOnlineUsers: (users) => set({ onlineUsers: users }),

  // Broadcast logic
  setBroadcastChannel: (sendFn) => {
    const throttled = throttle(sendFn, 33); // ~30Hz max
    set({ _broadcastThrottled: throttled });
  },

  broadcastEvent: (type, payload) => {
    const fn = get()._broadcastThrottled;
    if (fn) {
      fn(type, payload);
    }
  },

  _broadcastThrottled: () => {}, // Initial noop
}));
