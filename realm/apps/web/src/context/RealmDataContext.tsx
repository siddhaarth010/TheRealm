'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Campaign, CampaignMember, Character, Message, SessionZeroConfig, CampaignTone, CampaignRole, LiveSessionState, CombatParticipant, Condition, WorldMapState, MapPin, HomebrewRegistry, HomebrewMonster, HomebrewItem, HomebrewSpell, SessionRecap, SessionEvent, SessionEventType } from '@realm/shared';
import { useAuth } from './AuthContext';
import { get, set } from 'idb-keyval';

interface RealmDataContextType {
  campaigns: Campaign[];
  members: CampaignMember[];
  characters: Character[];
  messages: Message[];
  polls: Record<string, SessionZeroConfig>;
  createCampaign: (name: string, tone: CampaignTone, maxPlayers: number) => Campaign;
  joinCampaign: (inviteCode: string) => Promise<string>;
  getCampaignDetails: (campaignId: string) => {
    campaign: Campaign | undefined;
    membersList: { user_id: string; role: CampaignRole; display_name: string; avatar_url: string | null }[];
    charactersList: Character[];
  };
  createCharacter: (campaignId: string, character: Partial<Character>) => Character;
  updateCharacter: (characterId: string, updates: Partial<Character>) => void;
  updateCharacterHp: (characterId: string, hpCurrent: number) => void;
  sendLevelUpPrompt: (characterId: string, targetLevel: number) => void;
  completeLevelUp: (characterId: string, updates: Partial<Character>) => void;
  useSpellSlot: (characterId: string, level: string) => void;
  restoreAllSpellSlots: (characterId: string) => void;
  sendMessage: (campaignId: string, content: string, isInCharacter: boolean) => void;
  castVote: (campaignId: string, type: 'tone' | 'safety' | 'schedule', optionId: string, value?: any) => void;
  finalizeSessionZero: (campaignId: string) => void;
  deleteCampaign: (campaignId: string) => void;

  // Live Session — Tier 0 Theater of the Mind
  liveSessions: Record<string, LiveSessionState>;
  startLiveSession: (campaignId: string) => void;
  endSession: (campaignId: string) => void;
  addParticipant: (campaignId: string, name: string, hpMax: number, portraitEmoji: string, entityType: 'character' | 'monster') => void;
  removeParticipant: (campaignId: string, participantId: string) => void;
  updateParticipantHp: (campaignId: string, participantId: string, delta: number) => void;
  rollDeathSave: (campaignId: string, participantId: string) => void;
  toggleParticipantCondition: (campaignId: string, participantId: string, condition: Condition) => void;
  rollAllInitiative: (campaignId: string) => void;
  advanceTurn: (campaignId: string) => void;
  updateDMNotes: (campaignId: string, notes: string) => void;

  // Tier 1 Lite Map
  setBattleMap: (campaignId: string, url: string | null, isRevealed: boolean) => void;
  moveParticipantToken: (campaignId: string, participantId: string, x: number | undefined, y: number | undefined) => void;
  addRevealedZone: (campaignId: string, x: number, y: number, r: number) => void;
  clearRevealedZones: (campaignId: string) => void;

  // Session Events (timestamped log)
  sessionEvents: SessionEvent[];
  addSessionEvent: (event: Omit<SessionEvent, 'id' | 'timestamp'>) => void;

  // World Map
  worldMaps: Record<string, WorldMapState>;
  setWorldMap: (campaignId: string, mapState: WorldMapState) => void;
  addMapPin: (campaignId: string, pin: MapPin) => void;
  updateMapPin: (campaignId: string, pin: MapPin) => void;
  togglePinReveal: (campaignId: string, pinId: string, isRevealed: boolean) => void;

  // Homebrew
  homebrew: Record<string, HomebrewRegistry>;
  saveHomebrewMonster: (campaignId: string, monster: HomebrewMonster) => void;
  deleteHomebrewMonster: (campaignId: string, monsterId: string) => void;
  saveHomebrewItem: (campaignId: string, item: HomebrewItem) => void;
  deleteHomebrewItem: (campaignId: string, itemId: string) => void;
  saveHomebrewSpell: (campaignId: string, spell: HomebrewSpell) => void;
  deleteHomebrewSpell: (campaignId: string, spellId: string) => void;

  // Session Recaps
  sessionRecaps: SessionRecap[];
  saveSessionRecap: (recap: SessionRecap) => void;

  // NPCs
  npcs: import('@realm/shared').NPC[];
  saveNPC: (npc: import('@realm/shared').NPC) => void;
  deleteNPC: (campaignId: string, npcId: string) => void;
}

const RealmDataContext = createContext<RealmDataContextType | undefined>(undefined);

const SEED_CAMPAIGN_ID = 'mines-of-phandelver';
const SEED_SESSION_ID = 'session-tier0-001';

const DEFAULT_POLL: SessionZeroConfig = {
  tone_votes: {
    'mock-user-player-1': 'epic',
    'mock-user-player-2': 'serious',
  },
  safety_topics: [
    { topic: 'Graphic Violence', description: 'Detailed descriptions of gore/dismemberment', votes: { 'mock-user-player-1': true, 'mock-user-player-2': true } },
    { topic: 'Romantic Content', description: 'Romance and intimate relationships', votes: { 'mock-user-player-1': true, 'mock-user-player-2': false } },
    { topic: 'Arachnophobia', description: 'Spiders and insectoid monsters', votes: { 'mock-user-player-1': true, 'mock-user-player-2': true } }
  ],
  schedule_options: [
    { id: '1', datetime: 'Friday @ 8:00 PM', votes: ['mock-user-player-1'], is_confirmed: false },
    { id: '2', datetime: 'Saturday @ 2:00 PM', votes: ['mock-user-player-1', 'mock-user-player-2'], is_confirmed: false },
    { id: '3', datetime: 'Sunday @ 7:00 PM', votes: ['mock-user-player-2'], is_confirmed: false }
  ],
  house_rules: '1. No player-versus-player combat without consent.\n2. Standard Array or Point Buy only.\n3. Potions as a bonus action.',
  is_finalized: false
};

const DEFAULT_LIVE_SESSION: LiveSessionState = {
  campaign_id: SEED_CAMPAIGN_ID,
  session_id: SEED_SESSION_ID,
  status: 'active',
  participants: [
    { id: 'p1', session_id: SEED_SESSION_ID, name: 'Valeros', character_id: 'char-elrin-1', initiative_roll: null, hp_current: 12, hp_max: 12, conditions: [], turn_order: 0, portrait_emoji: 'VAL', entity_type: 'character', dex_modifier: 2 },
    { id: 'p2', session_id: SEED_SESSION_ID, name: 'Valerie', character_id: 'char-elrin-2', initiative_roll: null, hp_current: 10, hp_max: 10, conditions: [], turn_order: 1, portrait_emoji: 'VAL', entity_type: 'character', dex_modifier: 0 },
    { id: 'p3', session_id: SEED_SESSION_ID, name: 'Goblin', character_id: null, initiative_roll: null, hp_current: 7, hp_max: 7, conditions: [], turn_order: 2, portrait_emoji: 'GBL', entity_type: 'monster', dex_modifier: 2 },
    { id: 'p4', session_id: SEED_SESSION_ID, name: 'Goblin Archer', character_id: null, initiative_roll: null, hp_current: 7, hp_max: 7, conditions: [], turn_order: 3, portrait_emoji: 'ARC', entity_type: 'monster', dex_modifier: 2 },
  ],
  active_participant_id: null,
  round_number: 0,
  started_at: new Date(Date.now() - 60000 * 15).toISOString(), // 15 minutes ago
  dm_notes: '',
};

/** Check if a saved live session has the old Token-based shape */
function isLegacySessionShape(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  const firstKey = Object.keys(data)[0];
  if (!firstKey) return false;
  const session = data[firstKey];
  return session && ('tokens' in session || 'map_image_url' in session || 'fog_of_war' in session);
}

export function RealmDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [polls, setPolls] = useState<Record<string, SessionZeroConfig>>({});
  const [liveSessions, setLiveSessions] = useState<Record<string, LiveSessionState>>({});
  const [worldMaps, setWorldMaps] = useState<Record<string, WorldMapState>>({});
  const [homebrew, setHomebrew] = useState<Record<string, HomebrewRegistry>>({});
  const [sessionRecaps, setSessionRecaps] = useState<SessionRecap[]>([]);
  const [npcs, setNpcs] = useState<import('@realm/shared').NPC[]>([]);
  const [sessionEvents, setSessionEvents] = useState<SessionEvent[]>([]);

  useEffect(() => {
    // Load database state from localStorage or seed defaults
    const localCampaigns = localStorage.getItem('realm_db_campaigns');
    const localMembers = localStorage.getItem('realm_db_members');
    const localCharacters = localStorage.getItem('realm_db_characters');
    const localMessages = localStorage.getItem('realm_db_messages');
    const localPolls = localStorage.getItem('realm_db_polls');
    const localLiveSessions = localStorage.getItem('realm_db_live_sessions');
    const localWorldMaps = localStorage.getItem('realm_db_world_maps');
    const localHomebrew = localStorage.getItem('realm_db_homebrew');
    const localRecaps = localStorage.getItem('realm_db_recaps');
    const localNpcs = localStorage.getItem('realm_db_npcs');
    const localEvents = localStorage.getItem('realm_db_session_events');

    if (localCampaigns && localMembers) {
      setCampaigns(JSON.parse(localCampaigns));
      setMembers(JSON.parse(localMembers));
      setCharacters(localCharacters ? JSON.parse(localCharacters) : []);
      setMessages(localMessages ? JSON.parse(localMessages) : []);
      setPolls(localPolls ? JSON.parse(localPolls) : {});
      
      // Async load for massive map files using IndexedDB to avoid QuotaExceededError
      get('realm_db_world_maps').then(idbMaps => {
        if (idbMaps) {
          setWorldMaps(idbMaps);
        } else if (localWorldMaps) {
          // Migration from localStorage to IndexedDB
          const parsed = JSON.parse(localWorldMaps);
          setWorldMaps(parsed);
          set('realm_db_world_maps', parsed).catch(console.error);
        } else {
          setWorldMaps({});
        }
      }).catch(err => {
        console.error('IDB load error, fallback to LS', err);
        setWorldMaps(localWorldMaps ? JSON.parse(localWorldMaps) : {});
      });

      setHomebrew(localHomebrew ? JSON.parse(localHomebrew) : {});
      setSessionRecaps(localRecaps ? JSON.parse(localRecaps) : []);
      setNpcs(localNpcs ? JSON.parse(localNpcs) : []);
      setSessionEvents(localEvents ? JSON.parse(localEvents) : []);

      // Migration: if the stored live sessions have the old Token-based shape, wipe and reseed
      if (localLiveSessions) {
        const parsed = JSON.parse(localLiveSessions);
        if (isLegacySessionShape(parsed)) {
          console.info('[REALM] Migrating live sessions from Token-based to Participant-based shape');
          const migrated = { [SEED_CAMPAIGN_ID]: DEFAULT_LIVE_SESSION };
          setLiveSessions(migrated);
          localStorage.setItem('realm_db_live_sessions', JSON.stringify(migrated));
        } else {
          setLiveSessions(parsed);
        }
      } else {
        setLiveSessions({});
      }
    } else {
      // Seed default campaign data
      const seedCampaign: Campaign = {
        id: SEED_CAMPAIGN_ID,
        name: 'The Lost Mines of Phandelver',
        banner_url: null,
        tone: 'epic',
        status: 'active',
        dm_user_id: 'mock-user-dm-999',
        invite_code: 'PHAND1',
        max_players: 5,
        created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      };

      const seedMembers: CampaignMember[] = [
        { id: 'm1', campaign_id: SEED_CAMPAIGN_ID, user_id: 'mock-user-dm-999', role: 'dm', joined_at: new Date().toISOString() },
        { id: 'm2', campaign_id: SEED_CAMPAIGN_ID, user_id: 'mock-user-player-1', role: 'player', joined_at: new Date().toISOString() },
        { id: 'm3', campaign_id: SEED_CAMPAIGN_ID, user_id: 'mock-user-player-2', role: 'player', joined_at: new Date().toISOString() },
      ];

      const seedCharacters: Character[] = [
        {
          id: 'char-elrin-1',
          campaign_id: SEED_CAMPAIGN_ID,
          user_id: 'mock-user-player-1',
          name: 'Valeros',
          race: 'Elf',
          class: 'Fighter',
          subclass: null,
          level: 1,
          hp_current: 12,
          hp_max: 12,
          ac: 16,
          speed: 30,
          ability_scores: { STR: 16, DEX: 14, CON: 15, INT: 10, WIS: 12, CHA: 8 },
          skills: { Athletics: true, Acrobatics: false, Perception: true },
          spell_slots: {},
          inventory: [
            { id: 'i1', name: 'Longsword', quantity: 1, weight: 3, description: '1d8 slashing damage', mechanics_text: '1d8 slashing damage', equipped: true },
            { id: 'i2', name: 'Chain Mail', quantity: 1, weight: 55, description: 'AC 16', mechanics_text: 'AC 16', equipped: true }
          ],
          traits: ['I charge in headfirst when danger strikes', 'I value loyalty above gold', 'Sarcastic but warm-hearted'],
          portrait_url: '️',
          background: 'Soldier',
          is_homebrew_race: false,
          is_homebrew_class: false,
          created_at: new Date().toISOString(),
        },
        {
          id: 'char-elrin-2',
          campaign_id: SEED_CAMPAIGN_ID,
          user_id: 'mock-user-player-2',
          name: 'Valerie',
          race: 'Dwarf',
          class: 'Cleric',
          subclass: 'Life Domain',
          level: 1,
          hp_current: 10,
          hp_max: 10,
          ac: 18,
          speed: 25,
          ability_scores: { STR: 14, DEX: 10, CON: 16, INT: 10, WIS: 16, CHA: 12 },
          skills: { Religion: true, Medicine: true, Insight: true },
          spell_slots: { '1': { max: 2, used: 0 } },
          inventory: [
            { id: 'i3', name: 'Mace', quantity: 1, weight: 4, description: '1d6 bludgeoning damage', mechanics_text: '1d6 bludgeoning damage', equipped: true },
            { id: 'i4', name: 'Scale Mail', quantity: 1, weight: 45, description: 'AC 14 + DEX', mechanics_text: 'AC 14 + DEX', equipped: true },
            { id: 'i5', name: 'Shield', quantity: 1, weight: 6, description: 'AC +2', mechanics_text: 'AC +2', equipped: true }
          ],
          traits: ['I hang back and plan before taking action', 'I trust the guidance of the gods', 'Always carries snacks for the party'],
          portrait_url: '️',
          background: 'Acolyte',
          is_homebrew_race: false,
          is_homebrew_class: false,
          created_at: new Date().toISOString(),
        }
      ];

      const seedMessages: Message[] = [
        { id: 'msg1', campaign_id: SEED_CAMPAIGN_ID, session_id: null, user_id: 'mock-user-dm-999', content: 'Welcome to REALM! I have loaded the Lost Mines of Phandelver campaign maps and tokens.', is_in_character: false, created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
        { id: 'msg2', campaign_id: SEED_CAMPAIGN_ID, session_id: null, user_id: 'mock-user-player-1', content: 'Awesome! Valeros is ready to smash some goblins.', is_in_character: false, created_at: new Date(Date.now() - 3600000 * 1.8).toISOString() },
        { id: 'msg3', campaign_id: SEED_CAMPAIGN_ID, session_id: null, user_id: 'mock-user-player-1', content: 'Hail, travelers! Let us clear these roads of danger.', is_in_character: true, created_at: new Date(Date.now() - 3600000 * 1.7).toISOString() },
        { id: 'msg4', campaign_id: SEED_CAMPAIGN_ID, session_id: null, user_id: 'mock-user-player-2', content: 'Valerie follows closely, keeping her mace ready and a shield raised.', is_in_character: true, created_at: new Date(Date.now() - 3600000 * 1.5).toISOString() }
      ];

      const seedPolls = {
        [SEED_CAMPAIGN_ID]: DEFAULT_POLL
      };
      
      const seedLiveSessions = {
        [SEED_CAMPAIGN_ID]: DEFAULT_LIVE_SESSION
      };

      const seedWorldMaps = {
        [SEED_CAMPAIGN_ID]: {
          campaign_id: SEED_CAMPAIGN_ID,
          map_image_url: null,
          svg_data: null,
          bounds_x: 1000,
          bounds_y: 1000,
          pins: []
        }
      };

      const seedHomebrew = {
        [SEED_CAMPAIGN_ID]: {
          campaign_id: SEED_CAMPAIGN_ID,
          monsters: [],
          items: [],
          spells: []
        }
      };

      const seedRecaps: SessionRecap[] = [
        {
          id: 'recap-1',
          campaign_id: SEED_CAMPAIGN_ID,
          session_number: 1,
          date: new Date(Date.now() - 86400000 * 3).toISOString(),
          key_events: ['Met in a tavern', 'Got hired by Gundren Rockseeker', 'Ambushed by goblins on the road'],
          outcome: 'Surprise attack survived, tracking goblins to their hideout.',
          cliffhanger: 'The party finds a hidden trail leading into the thick woods...',
          mvp_moment: 'Valerie rolled a natural 20 on religion to identify the goblin deity markings!',
          notable_rolls: [
            'Valeros rolled 18 to hit Goblin #1',
            'Valerie cast Healing Word for 5 HP'
          ],
          locations_visited: ['Neverwinter', 'Triboar Trail']
        }
      ];

      setCampaigns([seedCampaign]);
      setMembers(seedMembers);
      setCharacters(seedCharacters);
      setMessages(seedMessages);
      setPolls(seedPolls);
      setLiveSessions(seedLiveSessions);
      setWorldMaps(seedWorldMaps);
      setHomebrew(seedHomebrew);
      setSessionRecaps(seedRecaps);
      setNpcs([]);
      setSessionEvents([]);

      localStorage.setItem('realm_db_campaigns', JSON.stringify([seedCampaign]));
      localStorage.setItem('realm_db_members', JSON.stringify(seedMembers));
      localStorage.setItem('realm_db_characters', JSON.stringify(seedCharacters));
      localStorage.setItem('realm_db_messages', JSON.stringify(seedMessages));
      localStorage.setItem('realm_db_polls', JSON.stringify(seedPolls));
      localStorage.setItem('realm_db_live_sessions', JSON.stringify(seedLiveSessions));
      set('realm_db_world_maps', seedWorldMaps).catch(console.error);
      localStorage.setItem('realm_db_homebrew', JSON.stringify(seedHomebrew));
      localStorage.setItem('realm_db_recaps', JSON.stringify(seedRecaps));
      localStorage.setItem('realm_db_npcs', JSON.stringify([]));
      localStorage.setItem('realm_db_session_events', JSON.stringify([]));
    }
  }, []);

  const saveToStorage = (updatedCampaigns: Campaign[], updatedMembers: CampaignMember[], updatedCharacters: Character[], updatedMessages: Message[], updatedPolls: Record<string, SessionZeroConfig>, updatedLiveSessions: Record<string, LiveSessionState> = liveSessions, updatedWorldMaps: Record<string, WorldMapState> = worldMaps, updatedHomebrew: Record<string, HomebrewRegistry> = homebrew) => {
    setCampaigns(updatedCampaigns);
    setMembers(updatedMembers);
    setCharacters(updatedCharacters);
    setMessages(updatedMessages);
    setPolls(updatedPolls);
    setLiveSessions(updatedLiveSessions);
    setWorldMaps(updatedWorldMaps);
    setHomebrew(updatedHomebrew);

    localStorage.setItem('realm_db_campaigns', JSON.stringify(updatedCampaigns));
    localStorage.setItem('realm_db_members', JSON.stringify(updatedMembers));
    localStorage.setItem('realm_db_characters', JSON.stringify(updatedCharacters));
    localStorage.setItem('realm_db_messages', JSON.stringify(updatedMessages));
    localStorage.setItem('realm_db_polls', JSON.stringify(updatedPolls));
    localStorage.setItem('realm_db_live_sessions', JSON.stringify(updatedLiveSessions));
    set('realm_db_world_maps', updatedWorldMaps).catch(console.error);
    localStorage.setItem('realm_db_homebrew', JSON.stringify(updatedHomebrew));
  };

  // ---- Helper: persist live sessions only ----
  const saveLiveSessions = (updated: Record<string, LiveSessionState>) => {
    setLiveSessions(updated);
    localStorage.setItem('realm_db_live_sessions', JSON.stringify(updated));
  };

  // ---- Helper: persist session events ----
  const saveEvents = (updated: SessionEvent[]) => {
    setSessionEvents(updated);
    localStorage.setItem('realm_db_session_events', JSON.stringify(updated));
  };

  // ===========================================================
  //  Campaign CRUD (unchanged from original)
  // ===========================================================

  const createCampaign = (name: string, tone: CampaignTone, maxPlayers: number) => {
    if (!user) throw new Error('Must be logged in to create a campaign.');

    const newCampaign: Campaign = {
      id: `campaign-${Math.random().toString(36).substring(2, 9)}`,
      name,
      banner_url: null,
      tone,
      status: 'active',
      dm_user_id: user.id,
      invite_code: Math.random().toString(36).substring(2, 8).toUpperCase(),
      max_players: maxPlayers,
      created_at: new Date().toISOString(),
    };

    const newMember: CampaignMember = {
      id: `member-${Math.random().toString(36).substring(2, 9)}`,
      campaign_id: newCampaign.id,
      user_id: user.id,
      role: 'dm',
      joined_at: new Date().toISOString(),
    };

    const updatedCampaigns = [...campaigns, newCampaign];
    const updatedMembers = [...members, newMember];

    // Initialize session zero config
    const updatedPolls = {
      ...polls,
      [newCampaign.id]: {
        tone_votes: {},
        safety_topics: [
          { topic: 'Graphic Violence', description: 'Detailed descriptions of gore/dismemberment', votes: {} },
          { topic: 'Romantic Content', description: 'Romance and intimate relationships', votes: {} },
          { topic: 'Arachnophobia', description: 'Spiders and insectoid monsters', votes: {} }
        ],
        schedule_options: [
          { id: '1', datetime: 'Friday @ 8:00 PM', votes: [], is_confirmed: false },
          { id: '2', datetime: 'Saturday @ 2:00 PM', votes: [], is_confirmed: false },
          { id: '3', datetime: 'Sunday @ 7:00 PM', votes: [], is_confirmed: false }
        ],
        house_rules: 'Potions can be consumed as a bonus action.',
        is_finalized: false
      }
    };

    saveToStorage(updatedCampaigns, updatedMembers, characters, messages, updatedPolls);
    return newCampaign;
  };

  const joinCampaign = async (inviteCode: string): Promise<string> => {
    if (!user) throw new Error('Must be logged in to join.');

    const cleanCode = inviteCode.trim().toUpperCase();
    const campaign = campaigns.find(c => c.invite_code === cleanCode);

    if (!campaign) {
      throw new Error('Campaign not found with that code.');
    }

    // Check membership
    const isMember = members.some(m => m.campaign_id === campaign.id && m.user_id === user.id);
    if (isMember) {
      return campaign.id;
    }

    // Check player limit
    const count = members.filter(m => m.campaign_id === campaign.id).length;
    if (count >= campaign.max_players + 1) { // +1 for DM
      throw new Error('This campaign is full.');
    }

    const newMember: CampaignMember = {
      id: `member-${Math.random().toString(36).substring(2, 9)}`,
      campaign_id: campaign.id,
      user_id: user.id,
      role: 'player',
      joined_at: new Date().toISOString(),
    };

    const updatedMembers = [...members, newMember];
    saveToStorage(campaigns, updatedMembers, characters, messages, polls);
    return campaign.id;
  };

  const getCampaignDetails = (campaignId: string) => {
    const campaign = campaigns.find(c => c.id === campaignId);
    
    let dbUsers: import('@realm/shared').User[] = [];
    try {
      dbUsers = JSON.parse(localStorage.getItem('realm_db_users') || '[]');
    } catch(e) {}

    const campMembers = members.filter(m => m.campaign_id === campaignId);
    const membersList = campMembers.map(m => {
      let displayName = 'Unknown Adventurer';
      
      const dbUser = dbUsers.find(u => u.id === m.user_id);
      if (dbUser) {
        displayName = dbUser.display_name;
      } else if (m.user_id === user?.id) {
        displayName = user.display_name;
      } else if (m.user_id === 'mock-user-dm-1' || m.user_id === 'mock-user-dm-999') {
        displayName = 'Eldrin the GM';
      } else if (m.user_id === 'mock-user-player-1') {
        displayName = 'Mia';
      } else if (m.user_id === 'mock-user-player-2') {
        displayName = 'Raj';
      }
      return {
        user_id: m.user_id,
        role: m.role,
        display_name: displayName,
        avatar_url: dbUser?.avatar_url || null,
      };
    });

    const charactersList = characters.filter(c => c.campaign_id === campaignId);

    return { campaign, membersList, charactersList };
  };

  const createCharacter = (campaignId: string, char: Partial<Character>) => {
    if (!user) throw new Error('Must be logged in to create a character.');

    // Remove existing character for this user in this campaign
    const filteredChars = characters.filter(c => !(c.campaign_id === campaignId && c.user_id === user.id));

    const newChar: Character = {
      id: `char-${Math.random().toString(36).substring(2, 9)}`,
      campaign_id: campaignId,
      user_id: user.id,
      name: char.name || 'Hero',
      race: char.race || 'Human',
      class: char.class || 'Fighter',
      subclass: char.subclass || null,
      level: char.level || 1,
      hp_current: char.hp_max || 10,
      hp_max: char.hp_max || 10,
      ac: char.ac || 10,
      speed: char.speed || 30,
      ability_scores: char.ability_scores || { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 },
      skills: char.skills || {},
      spell_slots: char.spell_slots || {},
      inventory: char.inventory || [],
      traits: char.traits || [],
      portrait_url: char.portrait_url || 'PC',
      background: char.background || 'Heroic',
      is_homebrew_race: char.is_homebrew_race || false,
      is_homebrew_class: char.is_homebrew_class || false,
      created_at: new Date().toISOString(),
    };

    const updatedCharacters = [...filteredChars, newChar];
    saveToStorage(campaigns, members, updatedCharacters, messages, polls);
    return newChar;
  };

  const updateCharacter = (characterId: string, updates: Partial<Character>) => {
    const updatedCharacters = characters.map(c => {
      if (c.id === characterId) {
        return { ...c, ...updates };
      }
      return c;
    });
    saveToStorage(campaigns, members, updatedCharacters, messages, polls);
  };

  const updateCharacterHp = (characterId: string, hpCurrent: number) => {
    const updatedCharacters = characters.map(c => {
      if (c.id === characterId) {
        const boundHp = Math.max(0, Math.min(c.hp_max, hpCurrent));
        return { ...c, hp_current: boundHp };
      }
      return c;
    });
    saveToStorage(campaigns, members, updatedCharacters, messages, polls);
  };

  const sendLevelUpPrompt = (characterId: string, targetLevel: number) => {
    const updatedCharacters = characters.map(c => {
      if (c.id === characterId) {
        return { ...c, pending_level_up_to: targetLevel };
      }
      return c;
    });
    saveToStorage(campaigns, members, updatedCharacters, messages, polls);
  };

  const completeLevelUp = (characterId: string, updates: Partial<Character>) => {
    const updatedCharacters = characters.map(c => {
      if (c.id === characterId) {
        return { ...c, ...updates, pending_level_up_to: null };
      }
      return c;
    });
    saveToStorage(campaigns, members, updatedCharacters, messages, polls);
  };

  const useSpellSlot = (characterId: string, level: string) => {
    const updatedCharacters = characters.map(c => {
      if (c.id === characterId && c.spell_slots[level]) {
        const slot = c.spell_slots[level];
        if (slot.used < slot.max) {
          return {
            ...c,
            spell_slots: {
              ...c.spell_slots,
              [level]: { ...slot, used: slot.used + 1 }
            }
          };
        }
      }
      return c;
    });
    saveToStorage(campaigns, members, updatedCharacters, messages, polls);
  };

  const restoreAllSpellSlots = (characterId: string) => {
    const updatedCharacters = characters.map(c => {
      if (c.id === characterId) {
        const resetSlots: Record<string, { max: number; used: number }> = {};
        Object.entries(c.spell_slots).forEach(([level, slot]) => {
          resetSlots[level] = { ...slot, used: 0 };
        });
        return { ...c, spell_slots: resetSlots };
      }
      return c;
    });
    saveToStorage(campaigns, members, updatedCharacters, messages, polls);
  };

  const sendMessage = (campaignId: string, content: string, isInCharacter: boolean) => {
    if (!user) return;

    const newMsg: Message = {
      id: `msg-${Math.random().toString(36).substring(2, 9)}`,
      campaign_id: campaignId,
      session_id: null,
      user_id: user.id,
      content,
      is_in_character: isInCharacter,
      created_at: new Date().toISOString(),
    };

    const updatedMessages = [...messages, newMsg];
    saveToStorage(campaigns, members, characters, updatedMessages, polls);
  };

  const castVote = (campaignId: string, type: 'tone' | 'safety' | 'schedule', optionId: string, value?: any) => {
    if (!user) return;

    const campaignPoll = polls[campaignId] || { ...DEFAULT_POLL };
    const user_id = user.id;

    if (type === 'tone') {
      campaignPoll.tone_votes = {
        ...campaignPoll.tone_votes,
        [user_id]: optionId as CampaignTone,
      };
    } else if (type === 'safety') {
      campaignPoll.safety_topics = campaignPoll.safety_topics.map(t => {
        if (t.topic === optionId) {
          return {
            ...t,
            votes: {
              ...t.votes,
              [user_id]: value as boolean
            }
          };
        }
        return t;
      });
    } else if (type === 'schedule') {
      campaignPoll.schedule_options = campaignPoll.schedule_options.map(o => {
        if (o.id === optionId) {
          const userVoted = o.votes.includes(user_id);
          const newVotes = userVoted ? o.votes.filter(id => id !== user_id) : [...o.votes, user_id];
          return { ...o, votes: newVotes };
        }
        return o;
      });
    }

    const updatedPolls = {
      ...polls,
      [campaignId]: campaignPoll
    };
    saveToStorage(campaigns, members, characters, messages, updatedPolls);
  };

  const finalizeSessionZero = (campaignId: string) => {
    const campaignPoll = polls[campaignId];
    if (!campaignPoll) return;

    campaignPoll.is_finalized = true;

    // Confirm scheduling option with highest votes
    let maxVotes = -1;
    let confirmedOptionId = '';
    campaignPoll.schedule_options.forEach(o => {
      if (o.votes.length > maxVotes) {
        maxVotes = o.votes.length;
        confirmedOptionId = o.id;
      }
    });

    campaignPoll.schedule_options = campaignPoll.schedule_options.map(o => ({
      ...o,
      is_confirmed: o.id === confirmedOptionId
    }));

    // Tally tone votes to see if DM wants to adjust campaign tone
    const tallies: Record<string, number> = {};
    Object.values(campaignPoll.tone_votes).forEach(t => {
      tallies[t] = (tallies[t] || 0) + 1;
    });

    let topTone: CampaignTone = 'epic';
    let topCount = 0;
    Object.entries(tallies).forEach(([tone, count]) => {
      if (count > topCount) {
        topCount = count;
        topTone = tone as CampaignTone;
      }
    });

    const updatedCampaigns = campaigns.map(c => {
      if (c.id === campaignId) {
        return { ...c, tone: topTone };
      }
      return c;
    });

    const updatedPolls = {
      ...polls,
      [campaignId]: campaignPoll
    };

    saveToStorage(updatedCampaigns, members, characters, messages, updatedPolls);
  };

  const deleteCampaign = (campaignId: string) => {
    const updatedCampaigns = campaigns.filter(c => c.id !== campaignId);
    const updatedMembers = members.filter(m => m.campaign_id !== campaignId);
    const updatedCharacters = characters.filter(c => c.campaign_id !== campaignId);
    const updatedMessages = messages.filter(m => m.campaign_id !== campaignId);

    const updatedPolls = { ...polls };
    delete updatedPolls[campaignId];
    
    const updatedLiveSessions = { ...liveSessions };
    delete updatedLiveSessions[campaignId];

    const updatedWorldMaps = { ...worldMaps };
    delete updatedWorldMaps[campaignId];

    const updatedHomebrew = { ...homebrew };
    delete updatedHomebrew[campaignId];

    saveToStorage(updatedCampaigns, updatedMembers, updatedCharacters, updatedMessages, updatedPolls, updatedLiveSessions, updatedWorldMaps, updatedHomebrew);
  };

  // ===========================================================
  //  Live Session — Tier 0 Theater of the Mind
  // ===========================================================

  const startLiveSession = (campaignId: string) => {
    const sessionId = `session-${Date.now()}`;
    const campaignChars = characters.filter(c => c.campaign_id === campaignId);

    const participants: CombatParticipant[] = campaignChars.map((char, idx) => ({
      id: `p-${Math.random().toString(36).substring(2, 9)}`,
      session_id: sessionId,
      name: char.name,
      character_id: char.id,
      initiative_roll: null,
      hp_current: char.hp_current,
      hp_max: char.hp_max,
      conditions: [],
      turn_order: idx,
      portrait_emoji: char.portrait_url || 'PC',
      entity_type: 'character' as const,
      dex_modifier: Math.floor((char.ability_scores.DEX - 10) / 2),
    }));

    const newSession: LiveSessionState = {
      campaign_id: campaignId,
      session_id: sessionId,
      status: 'active',
      participants,
      active_participant_id: null,
      round_number: 0,
      started_at: new Date().toISOString(),
      dm_notes: '',
    };

    const updated = { ...liveSessions, [campaignId]: newSession };
    saveLiveSessions(updated);

    // Log session start event
    addSessionEventInternal({
      session_id: sessionId,
      type: 'session_start',
      actor_name: 'System',
      description: `Session started with ${participants.length} participant${participants.length !== 1 ? 's' : ''}.`,
    });
  };

  const endSession = (campaignId: string) => {
    const session = liveSessions[campaignId];
    if (!session) return;

    addSessionEventInternal({
      session_id: session.session_id,
      type: 'session_end',
      actor_name: 'System',
      description: `Session ended. ${session.round_number} round${session.round_number !== 1 ? 's' : ''} of combat.`,
    });

    const updated = {
      ...liveSessions,
      [campaignId]: { ...session, status: 'completed' as const }
    };
    saveLiveSessions(updated);
  };

  const addParticipant = (campaignId: string, name: string, hpMax: number, portraitEmoji: string, entityType: 'character' | 'monster') => {
    const session = liveSessions[campaignId];
    if (!session) return;

    const newParticipant: CombatParticipant = {
      id: `p-${Math.random().toString(36).substring(2, 9)}`,
      session_id: session.session_id,
      name,
      character_id: null,
      initiative_roll: null,
      hp_current: hpMax,
      hp_max: hpMax,
      conditions: [],
      turn_order: session.participants.length,
      portrait_emoji: portraitEmoji,
      entity_type: entityType,
      dex_modifier: 0,
    };

    const updated = {
      ...liveSessions,
      [campaignId]: {
        ...session,
        participants: [...session.participants, newParticipant]
      }
    };
    saveLiveSessions(updated);

    addSessionEventInternal({
      session_id: session.session_id,
      type: 'participant_added',
      actor_name: 'DM',
      description: `${name} (${entityType === 'monster' ? 'NPC' : 'PC'}) joined combat with ${hpMax} HP.`,
    });
  };

  const removeParticipant = (campaignId: string, participantId: string) => {
    const session = liveSessions[campaignId];
    if (!session) return;

    const removed = session.participants.find(p => p.id === participantId);
    const filtered = session.participants.filter(p => p.id !== participantId);

    const updated = {
      ...liveSessions,
      [campaignId]: {
        ...session,
        participants: filtered,
        active_participant_id: session.active_participant_id === participantId ? null : session.active_participant_id,
      }
    };
    saveLiveSessions(updated);

    if (removed) {
      addSessionEventInternal({
        session_id: session.session_id,
        type: 'participant_removed',
        actor_name: 'DM',
        description: `${removed.name} removed from combat.`,
      });
    }
  };

  const updateParticipantHp = (campaignId: string, participantId: string, delta: number) => {
    const session = liveSessions[campaignId];
    if (!session) return;

    let targetName = '';
    let actionDesc = '';
    let newHpVal = 0;
    let oldHpVal = 0;
    let died = false;
    let unconscious = false;
    let revived = false;
    let deathSaveFailureAdded = false;

    const updatedParticipants = session.participants.map(p => {
      if (p.id === participantId) {
        targetName = p.name;
        oldHpVal = p.hp_current;
        const newHp = Math.max(0, Math.min(p.hp_max, p.hp_current + delta));
        newHpVal = newHp;
        
        let conditions = [...p.conditions];
        let death_saves = p.death_saves;

        // Healing
        if (delta > 0) {
          if (oldHpVal === 0) {
            revived = true;
            conditions = conditions.filter(c => c !== 'Unconscious');
            death_saves = undefined;
          }
        } 
        // Taking damage
        else if (delta < 0) {
          if (oldHpVal === 0 && p.entity_type === 'character') {
            // Took damage while at 0 HP
            deathSaveFailureAdded = true;
            death_saves = { 
              successes: death_saves?.successes || 0, 
              failures: (death_saves?.failures || 0) + 1 
            };
            if (death_saves.failures >= 3) {
              died = true;
              if (!conditions.includes('Dead')) conditions.push('Dead');
            }
          } else if (newHp === 0 && oldHpVal > 0) {
            // Just dropped to 0 HP
            if (p.entity_type === 'character') {
              unconscious = true;
              if (!conditions.includes('Unconscious')) conditions.push('Unconscious');
              death_saves = { successes: 0, failures: 0 };
            } else {
              died = true;
              if (!conditions.includes('Dead')) conditions.push('Dead');
            }
          }
        }

        return { ...p, hp_current: newHp, conditions, death_saves };
      }
      return p;
    });

    const target = session.participants.find(p => p.id === participantId);
    if (!target) return;

    const updated = {
      ...liveSessions,
      [campaignId]: { ...session, participants: updatedParticipants }
    };
    saveLiveSessions(updated);

    const action = delta < 0 ? `took ${Math.abs(delta)} damage` : `healed for ${delta}`;
    let desc = `${targetName} ${action} (${newHpVal}/${target.hp_max} HP).`;
    
    if (died) desc += ` ${targetName} has died.`;
    else if (unconscious) desc += ` ${targetName} fell unconscious.`;
    else if (revived) desc += ` ${targetName} regained consciousness.`;
    else if (deathSaveFailureAdded) desc += ` ${targetName} took damage while dying (1 Death Save failure added).`;

    addSessionEventInternal({
      session_id: session.session_id,
      type: 'hp_change',
      actor_name: targetName,
      description: desc,
    });
  };

  const rollDeathSave = (campaignId: string, participantId: string) => {
    const session = liveSessions[campaignId];
    if (!session) return;

    let targetName = '';
    let rollResult = 0;
    let desc = '';
    let died = false;
    let stabilized = false;
    let wokeUp = false;

    const updatedParticipants = session.participants.map(p => {
      if (p.id === participantId && p.death_saves) {
        targetName = p.name;
        rollResult = Math.floor(Math.random() * 20) + 1;
        let newSaves = { ...p.death_saves };

        if (rollResult === 1) {
          newSaves.failures += 2;
          desc = `Rolled a Natural 1! (2 Failures)`;
        } else if (rollResult <= 9) {
          newSaves.failures += 1;
          desc = `Rolled a ${rollResult}. (1 Failure)`;
        } else if (rollResult <= 19) {
          newSaves.successes += 1;
          desc = `Rolled a ${rollResult}. (1 Success)`;
        } else {
          desc = `Rolled a Natural 20!`;
          wokeUp = true;
        }

        let conditions = [...p.conditions];
        let hp_current = p.hp_current;

        if (wokeUp) {
          hp_current = 1;
          conditions = conditions.filter(c => c !== 'Unconscious');
          newSaves = { successes: 0, failures: 0 };
          desc += ` ${targetName} regains 1 HP and wakes up!`;
        } else if (newSaves.failures >= 3) {
          died = true;
          if (!conditions.includes('Dead')) conditions.push('Dead');
          desc += ` ${targetName} has failed 3 death saves and died.`;
        } else if (newSaves.successes >= 3) {
          stabilized = true;
          desc += ` ${targetName} has succeeded 3 death saves and is stable.`;
        }

        return { ...p, death_saves: newSaves, conditions, hp_current };
      }
      return p;
    });

    if (!targetName) return;

    const updated = {
      ...liveSessions,
      [campaignId]: { ...session, participants: updatedParticipants }
    };
    saveLiveSessions(updated);

    addSessionEventInternal({
      session_id: session.session_id,
      type: 'death_save',
      actor_name: targetName,
      description: desc,
    });
  };

  const toggleParticipantCondition = (campaignId: string, participantId: string, condition: Condition) => {
    const session = liveSessions[campaignId];
    if (!session) return;

    const updatedParticipants = session.participants.map(p => {
      if (p.id === participantId) {
        const hasCondition = p.conditions.includes(condition);
        return {
          ...p,
          conditions: hasCondition
            ? p.conditions.filter(c => c !== condition)
            : [...p.conditions, condition]
        };
      }
      return p;
    });

    const target = session.participants.find(p => p.id === participantId);
    const had = target?.conditions.includes(condition);
    const updated = {
      ...liveSessions,
      [campaignId]: { ...session, participants: updatedParticipants }
    };
    saveLiveSessions(updated);

    if (target) {
      addSessionEventInternal({
        session_id: session.session_id,
        type: 'condition_change',
        actor_name: target.name,
        description: `${target.name} ${had ? 'lost' : 'gained'} condition: ${condition}.`,
      });
    }
  };

  const rollAllInitiative = (campaignId: string) => {
    const session = liveSessions[campaignId];
    if (!session) return;

    // Roll d20 + DEX modifier for each participant
    const rolled = session.participants.map(p => ({
      ...p,
      initiative_roll: Math.floor(Math.random() * 20) + 1 + p.dex_modifier,
    }));

    // Sort descending by initiative_roll, assign turn_order
    const sorted = [...rolled].sort((a, b) => (b.initiative_roll ?? 0) - (a.initiative_roll ?? 0));
    sorted.forEach((p, idx) => { p.turn_order = idx; });

    const updated = {
      ...liveSessions,
      [campaignId]: {
        ...session,
        participants: sorted,
        active_participant_id: sorted.length > 0 ? sorted[0].id : null,
        round_number: 1,
      }
    };
    saveLiveSessions(updated);

    const rollSummary = sorted.map(p => `${p.name}: ${p.initiative_roll}`).join(', ');
    addSessionEventInternal({
      session_id: session.session_id,
      type: 'initiative',
      actor_name: 'System',
      description: `Initiative rolled — ${rollSummary}`,
    });
  };

  const advanceTurn = (campaignId: string) => {
    const session = liveSessions[campaignId];
    if (!session || session.participants.length === 0) return;

    const sorted = [...session.participants].sort((a, b) => a.turn_order - b.turn_order);
    const currentIdx = sorted.findIndex(p => p.id === session.active_participant_id);
    const nextIdx = (currentIdx + 1) % sorted.length;
    const newRound = nextIdx === 0 ? session.round_number + 1 : session.round_number;

    const updated = {
      ...liveSessions,
      [campaignId]: {
        ...session,
        active_participant_id: sorted[nextIdx].id,
        round_number: newRound,
      }
    };
    saveLiveSessions(updated);

    addSessionEventInternal({
      session_id: session.session_id,
      type: 'turn_advance',
      actor_name: 'System',
      description: `${sorted[nextIdx].name}'s turn${nextIdx === 0 ? ` — Round ${newRound}` : ''}.`,
    });
  };

  const updateDMNotes = (campaignId: string, notes: string) => {
    const session = liveSessions[campaignId];
    if (!session) return;

    const updated = {
      ...liveSessions,
      [campaignId]: { ...session, dm_notes: notes }
    };
    saveLiveSessions(updated);
  };

  const setBattleMap = (campaignId: string, url: string | null, isRevealed: boolean) => {
    const session = liveSessions[campaignId];
    if (!session) return;
    const updated = {
      ...liveSessions,
      [campaignId]: {
        ...session,
        battle_map: url ? { 
          image_url: url, 
          is_revealed: isRevealed,
          revealed_zones: session.battle_map?.revealed_zones || []
        } : undefined
      }
    };
    saveLiveSessions(updated);
  };

  const moveParticipantToken = (campaignId: string, participantId: string, x: number | undefined, y: number | undefined) => {
    const session = liveSessions[campaignId];
    if (!session) return;
    const updatedParticipants = session.participants.map(p => 
      p.id === participantId ? { ...p, x, y } : p
    );
    const updated = {
      ...liveSessions,
      [campaignId]: { ...session, participants: updatedParticipants }
    };
    saveLiveSessions(updated);
  };

  const addRevealedZone = (campaignId: string, x: number, y: number, r: number) => {
    const session = liveSessions[campaignId];
    if (!session || !session.battle_map) return;
    const updated = {
      ...liveSessions,
      [campaignId]: {
        ...session,
        battle_map: {
          ...session.battle_map,
          revealed_zones: [...(session.battle_map.revealed_zones || []), { x, y, r }]
        }
      }
    };
    saveLiveSessions(updated);
  };

  const clearRevealedZones = (campaignId: string) => {
    const session = liveSessions[campaignId];
    if (!session || !session.battle_map) return;
    const updated = {
      ...liveSessions,
      [campaignId]: {
        ...session,
        battle_map: {
          ...session.battle_map,
          revealed_zones: []
        }
      }
    };
    saveLiveSessions(updated);
  };

  // ---- Session Events ----

  const addSessionEventInternal = (event: Omit<SessionEvent, 'id' | 'timestamp'>) => {
    const newEvent: SessionEvent = {
      ...event,
      id: `evt-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date().toISOString(),
    };
    setSessionEvents(prev => {
      const updated = [...prev, newEvent];
      localStorage.setItem('realm_db_session_events', JSON.stringify(updated));
      return updated;
    });
  };

  const addSessionEvent = (event: Omit<SessionEvent, 'id' | 'timestamp'>) => {
    addSessionEventInternal(event);
  };

  // ===========================================================
  //  World Map (unchanged)
  // ===========================================================

  const setWorldMap = (campaignId: string, mapState: WorldMapState) => {
    const updatedWorldMaps = { ...worldMaps, [campaignId]: mapState };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, updatedWorldMaps);
  };

  const addMapPin = (campaignId: string, pin: MapPin) => {
    const wm = worldMaps[campaignId];
    if (!wm) return;
    const updatedWorldMaps = { ...worldMaps, [campaignId]: { ...wm, pins: [...wm.pins, pin] } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, updatedWorldMaps);
  };

  const updateMapPin = (campaignId: string, pin: MapPin) => {
    const wm = worldMaps[campaignId];
    if (!wm) return;
    const updatedPins = wm.pins.map(p => p.id === pin.id ? pin : p);
    const updatedWorldMaps = { ...worldMaps, [campaignId]: { ...wm, pins: updatedPins } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, updatedWorldMaps);
  };

  const togglePinReveal = (campaignId: string, pinId: string, isRevealed: boolean) => {
    const wm = worldMaps[campaignId];
    if (!wm) return;
    const updatedPins = wm.pins.map(p => p.id === pinId ? { ...p, is_revealed: isRevealed } : p);
    const updatedWorldMaps = { ...worldMaps, [campaignId]: { ...wm, pins: updatedPins } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, updatedWorldMaps);
  };

  // ===========================================================
  //  Homebrew (unchanged)
  // ===========================================================

  const saveHomebrewMonster = (campaignId: string, monster: HomebrewMonster) => {
    const registry = homebrew[campaignId] || { campaign_id: campaignId, monsters: [], items: [], spells: [] };
    const idx = registry.monsters.findIndex(m => m.id === monster.id);
    const updatedMonsters = [...registry.monsters];
    if (idx >= 0) updatedMonsters[idx] = monster;
    else updatedMonsters.push(monster);
    const updatedHomebrew = { ...homebrew, [campaignId]: { ...registry, monsters: updatedMonsters } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, worldMaps, updatedHomebrew);
  };

  const deleteHomebrewMonster = (campaignId: string, monsterId: string) => {
    const registry = homebrew[campaignId];
    if (!registry) return;
    const updatedMonsters = registry.monsters.filter(m => m.id !== monsterId);
    const updatedHomebrew = { ...homebrew, [campaignId]: { ...registry, monsters: updatedMonsters } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, worldMaps, updatedHomebrew);
  };

  const saveHomebrewItem = (campaignId: string, item: HomebrewItem) => {
    const registry = homebrew[campaignId] || { campaign_id: campaignId, monsters: [], items: [], spells: [] };
    const idx = registry.items.findIndex(i => i.id === item.id);
    const updatedItems = [...registry.items];
    if (idx >= 0) updatedItems[idx] = item;
    else updatedItems.push(item);
    const updatedHomebrew = { ...homebrew, [campaignId]: { ...registry, items: updatedItems } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, worldMaps, updatedHomebrew);
  };

  const deleteHomebrewItem = (campaignId: string, itemId: string) => {
    const registry = homebrew[campaignId];
    if (!registry) return;
    const updatedItems = registry.items.filter(i => i.id !== itemId);
    const updatedHomebrew = { ...homebrew, [campaignId]: { ...registry, items: updatedItems } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, worldMaps, updatedHomebrew);
  };

  const saveHomebrewSpell = (campaignId: string, spell: HomebrewSpell) => {
    const registry = homebrew[campaignId] || { campaign_id: campaignId, monsters: [], items: [], spells: [] };
    const idx = registry.spells.findIndex(s => s.id === spell.id);
    const updatedSpells = [...registry.spells];
    if (idx >= 0) updatedSpells[idx] = spell;
    else updatedSpells.push(spell);
    const updatedHomebrew = { ...homebrew, [campaignId]: { ...registry, spells: updatedSpells } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, worldMaps, updatedHomebrew);
  };

  const deleteHomebrewSpell = (campaignId: string, spellId: string) => {
    const registry = homebrew[campaignId];
    if (!registry) return;
    const updatedSpells = registry.spells.filter(s => s.id !== spellId);
    const updatedHomebrew = { ...homebrew, [campaignId]: { ...registry, spells: updatedSpells } };
    saveToStorage(campaigns, members, characters, messages, polls, liveSessions, worldMaps, updatedHomebrew);
  };

  // ===========================================================
  //  Session Recaps (unchanged)
  // ===========================================================

  const saveSessionRecap = (recap: SessionRecap) => {
    setSessionRecaps(prev => {
      const updated = [recap, ...prev];
      localStorage.setItem('realm_db_recaps', JSON.stringify(updated));
      return updated;
    });
  };

  // ===========================================================
  //  NPCs (unchanged)
  // ===========================================================

  const saveNPC = (npc: import('@realm/shared').NPC) => {
    setNpcs(prev => {
      const idx = prev.findIndex(n => n.id === npc.id);
      const updated = [...prev];
      if (idx >= 0) updated[idx] = npc;
      else updated.push(npc);
      localStorage.setItem('realm_db_npcs', JSON.stringify(updated));
      return updated;
    });
  };

  const deleteNPC = (campaignId: string, npcId: string) => {
    setNpcs(prev => {
      const updated = prev.filter(n => n.id !== npcId);
      localStorage.setItem('realm_db_npcs', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <RealmDataContext.Provider value={{
      campaigns,
      members,
      characters,
      messages,
      polls,
      liveSessions,
      worldMaps,
      homebrew,
      createCampaign,
      joinCampaign,
      getCampaignDetails,
      createCharacter,
      updateCharacter,
      updateCharacterHp,
      sendLevelUpPrompt,
      completeLevelUp,
      useSpellSlot,
      restoreAllSpellSlots,
      sendMessage,
      castVote,
      finalizeSessionZero,
      deleteCampaign,
      startLiveSession,
      endSession,
      addParticipant,
      removeParticipant,
      updateParticipantHp,
      rollDeathSave,
      toggleParticipantCondition,
      rollAllInitiative,
      advanceTurn,
      updateDMNotes,
      setBattleMap,
      moveParticipantToken,
      addRevealedZone,
      clearRevealedZones,
      sessionEvents,
      addSessionEvent,
      setWorldMap,
      addMapPin,
      updateMapPin,
      togglePinReveal,
      saveHomebrewMonster,
      deleteHomebrewMonster,
      saveHomebrewItem,
      deleteHomebrewItem,
      saveHomebrewSpell,
      deleteHomebrewSpell,
      sessionRecaps,
      saveSessionRecap,
      npcs,
      saveNPC,
      deleteNPC,
    }}>
      {children}
    </RealmDataContext.Provider>
  );
}

export function useRealmData() {
  const context = useContext(RealmDataContext);
  if (context === undefined) {
    throw new Error('useRealmData must be used within a RealmDataProvider');
  }
  return context;
}
