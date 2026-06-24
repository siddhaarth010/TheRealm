'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useRealmData } from '@/context/RealmDataContext';

import InitiativeTracker from '@/components/InitiativeTracker';
import ParticipantRoster from '@/components/session/ParticipantRoster';
import SessionChatPanel from '@/components/session/SessionChatPanel';
import SessionTimer from '@/components/session/SessionTimer';
import DMNotesPanel from '@/components/DMNotesPanel';
import { RuleLink } from '@/components/RulesLookup';
import { Sword, Map, Camera, Eye, EyeOff } from 'lucide-react';
import { SessionRecapForm } from '@/components/session/SessionRecapForm';
import { NPCQuickAccess } from '@/components/npc/NPCQuickAccess';
import DiceRoller from '@/components/DiceRoller';
import dynamic from 'next/dynamic';

import PartyHUD from '@/components/session/hud/PartyHUD';
import ActionBarHUD from '@/components/session/hud/ActionBarHUD';

const BattleMapViewer = dynamic(() => import('@/components/session/BattleMapViewer'), {
  ssr: false,
  loading: () => <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-base)', color: 'var(--color-text-primary)' }}>Loading Map Engine...</div>
});

export default function PlaySessionPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.id as string;
  
  const { user } = useAuth();
  const { 
    campaigns, 
    members, 
    liveSessions, 
    messages,
    characters,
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
    sendMessage,
    sessionEvents,
    addSessionEvent,
    saveSessionRecap,
    sessionRecaps,
    npcs,
    setBattleMap,
    addRevealedZone,
    moveParticipantToken,
    useSpellSlot,
  } = useRealmData();

  const [showRecapForm, setShowRecapForm] = useState(false);
  const [showNPCPanel, setShowNPCPanel] = useState(false);
  const [showMapUploadModal, setShowMapUploadModal] = useState(false);
  const [mapUploadUrl, setMapUploadUrl] = useState('');
  const [dmNotesCollapsed, setDmNotesCollapsed] = useState(false);
  const [activeView, setActiveView] = useState<'roster' | 'map'>('roster');
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);

  const campaign = campaigns.find(c => c.id === campaignId);
  const member = members.find(m => m.campaign_id === campaignId && m.user_id === user?.id);
  const sessionState = liveSessions[campaignId];

  if (!campaign || !member) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)' }}>
        Loading Data...
      </div>
    );
  }

  const isDM = member.role === 'dm';

  // Get current user's character name for dice roller attribution
  const userChar = characters.find(c => c.campaign_id === campaignId && c.user_id === user?.id);
  const playerName = isDM ? 'DM' : (userChar?.name || user?.display_name || 'Player');

  // ---- No Active Session State ----
  if (!sessionState || sessionState.status === 'completed') {
    if (isDM) {
      return (
        <div className="texture-grain" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)', gap: 'var(--space-6)' }}>
          <div style={{ fontSize: '4rem', animation: 'float 3s ease-in-out infinite' }}>️</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)' }}>Ready to Begin?</h2>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: '400px', textAlign: 'center' }}>
            Start a live session to enter combat mode. Your campaign characters will be loaded automatically.
          </p>
          <button 
            className="btn btn--primary btn--lg"
            onClick={() => startLiveSession(campaignId)}
            style={{ fontSize: 'var(--text-lg)' }}
          >
            ️ Start Session
          </button>
          <button
            className="btn btn--ghost"
            onClick={() => router.push(`/campaigns/${campaignId}`)}
          >
            ← Back to Campaign Hub
          </button>
        </div>
      );
    } else {
      return (
        <div className="texture-grain" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)', gap: 'var(--space-4)' }}>
          <div style={{ fontSize: '3rem', animation: 'pulse 2s ease-in-out infinite' }}></div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)' }}>Waiting for DM</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>The Dungeon Master has not started the session yet. Hang tight!</p>
          <button
            className="btn btn--ghost"
            onClick={() => router.push(`/campaigns/${campaignId}`)}
          >
            ← Back to Campaign Hub
          </button>
        </div>
      );
    }
  }

  // ---- Active Session ----

  const sessionMessages = messages.filter(m => m.campaign_id === campaignId);

  const handleEndSession = () => {
    setShowRecapForm(true);
  };

  const handleSaveRecap = (recapData: any) => {
    const nextSessionNumber = sessionRecaps.filter(r => r.campaign_id === campaignId).length + 1;
    saveSessionRecap({
      ...recapData,
      id: `recap-${Date.now()}`,
      date: new Date().toISOString(),
      session_number: nextSessionNumber
    });
    endSession(campaignId);
    setShowRecapForm(false);
    router.push(`/campaigns/${campaignId}`);
  };

  const handleRollResult = (messageContent: string) => {
    sendMessage(campaignId, messageContent, false);
  };

  // Derive suggested data for recap
  const suggestedRolls = sessionEvents
    .filter(e => e.session_id === sessionState.session_id && e.type === 'dice_roll')
    .map(e => e.description)
    .slice(-10);

  const handleMapUpload = () => {
    setMapUploadUrl(sessionState.battle_map?.image_url || "");
    setShowMapUploadModal(true);
  };

  const handleSaveMapUpload = () => {
    setBattleMap(campaignId, mapUploadUrl.trim() || null, sessionState.battle_map?.is_revealed || false);
    setShowMapUploadModal(false);
  };

  const handleToggleReveal = () => {
    if (sessionState.battle_map) {
      setBattleMap(campaignId, sessionState.battle_map.image_url, !sessionState.battle_map.is_revealed);
    }
  };


  const handleMapClick = (x: number, y: number) => {
    if (isDM && selectedTokenId) {
      moveParticipantToken(campaignId, selectedTokenId, Math.round(x), Math.round(y));
      // Keep token selected after moving for ease of use
    }
  };

  const handleHUDAction = (actionName: string, type: 'attack' | 'spell' | 'action', level?: string) => {
    let message = '';
    if (type === 'attack') {
      message = `I attack with **${actionName}**!`;
      sendMessage(campaignId, message, true);
    } else if (type === 'spell') {
      message = `I cast **${actionName}**!`;
      sendMessage(campaignId, message, true);
      // Consume spell slot
      if (!isDM && userChar && level) {
        useSpellSlot(userChar.id, level);
      }
    } else {
      message = `I use my action to **${actionName}**!`;
      sendMessage(campaignId, message, true);
    }
  };

  // Determine HUD target
  let hudCharacter: any = undefined;
  let hudMonster: any = undefined;

  if (isDM) {
    if (selectedTokenId) {
      const selectedParticipant = sessionState.participants.find(p => p.id === selectedTokenId);
      if (selectedParticipant) {
        if (selectedParticipant.entity_type === 'character') {
          hudCharacter = characters.find(c => c.id === selectedParticipant.character_id);
        } else {
          // Construct basic monster fallback for the HUD since we don't hold full monster stats in the live session state yet
          hudMonster = { 
            id: selectedParticipant.id,
            name: selectedParticipant.name, 
            type: 'Monster',
            actions: [{ name: 'Multiattack' }, { name: 'Strike' }] 
          };
        }
      }
    }
  } else {
    hudCharacter = userChar;
  }

  return (
    <div className="session-layout">
      
      {/* ===== TOP BAR ===== */}
      <header className="session-topbar">
        <div className="session-topbar__left">
          <button
            onClick={() => router.push(`/campaigns/${campaignId}`)}
            className="btn btn--ghost btn--sm"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            ← {campaign.name}
          </button>
        </div>

        <div className="session-topbar__center">
          <SessionTimer startedAt={sessionState.started_at} isDM={isDM} />
          {sessionState.round_number > 0 && (
            <span className="session-topbar__round">
              Round {sessionState.round_number}
            </span>
          )}
        </div>

        <div className="session-topbar__right">
          {isDM && (
            <>
              <button
                onClick={() => rollAllInitiative(campaignId)}
                className="btn btn--sm"
                style={{ background: 'hsla(36, 84%, 52%, 0.15)', color: 'var(--color-accent-300)', border: '1px solid var(--color-border-accent)' }}
              >
                 Roll Initiative
              </button>
              <button
                onClick={() => setShowNPCPanel(!showNPCPanel)}
                className="btn btn--sm btn--secondary"
              >
                 NPCs
              </button>
              <button
                onClick={handleEndSession}
                className="btn btn--sm"
                style={{ background: 'hsla(0, 65%, 52%, 0.15)', color: 'var(--color-danger)', border: '1px solid hsla(0, 65%, 52%, 0.3)' }}
              >
                End Session
              </button>
            </>
          )}
        </div>
      </header>

      {/* ===== INITIATIVE STRIP ===== */}
      <InitiativeTracker
        participants={sessionState.participants}
        activeParticipantId={sessionState.active_participant_id}
        roundNumber={sessionState.round_number}
        onAdvanceTurn={() => advanceTurn(campaignId)}
        isDM={isDM}
      />

      {/* ===== MAIN CONTENT AREA ===== */}
      <div className="session-main">
        {/* Center: Participant Roster or Battle Map */}
        <div className="session-main__center" style={{ display: 'flex', flexDirection: 'column' }}>
          {/* View Toggle Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)', gap: 'var(--space-3)' }}>
            <div className="view-toggle">
              <button
                onClick={() => setActiveView('roster')}
                className={`view-toggle__btn ${activeView === 'roster' ? 'view-toggle__btn--active' : ''}`}
              >
                <Sword size={16} className="inline mr-2" /> Roster
              </button>
              <button
                onClick={() => setActiveView('map')}
                className={`view-toggle__btn ${activeView === 'map' ? 'view-toggle__btn--active' : ''}`}
              >
                <Map size={16} className="inline mr-2" /> Battle Map
              </button>
            </div>

            {/* DM Map Controls (only visible on map view) */}
            {isDM && activeView === 'map' && (
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button onClick={handleMapUpload} className="btn btn--secondary btn--sm">
                  <Camera size={14} className="inline mr-1" /> {sessionState.battle_map?.image_url ? 'Change Map' : 'Upload Map'}
                </button>
                {sessionState.battle_map?.image_url && (
                  <button onClick={handleToggleReveal} className="btn btn--sm" style={{
                    background: sessionState.battle_map.is_revealed ? 'hsla(142, 55%, 45%, 0.15)' : 'hsla(0, 65%, 52%, 0.15)',
                    color: sessionState.battle_map.is_revealed ? 'var(--color-success)' : 'var(--color-danger)',
                    border: `1px solid ${sessionState.battle_map.is_revealed ? 'hsla(142, 55%, 45%, 0.3)' : 'hsla(0, 65%, 52%, 0.3)'}`
                  }}>
                    {sessionState.battle_map.is_revealed ? <><Eye size={14} className="inline mr-1" /> Visible</> : <><EyeOff size={14} className="inline mr-1" /> Hidden</>}
                  </button>
                )}
              </div>
            )}
          </div>

          {activeView === 'roster' ? (
            <ParticipantRoster
              participants={sessionState.participants}
              activeParticipantId={sessionState.active_participant_id}
              isDM={isDM}
              onUpdateHp={(pid, delta) => updateParticipantHp(campaignId, pid, delta)}
              onRollDeathSave={(pid) => rollDeathSave(campaignId, pid)}
              onToggleCondition={(pid, cond) => toggleParticipantCondition(campaignId, pid, cond)}
              onAddParticipant={(name, hp, emoji, type) => addParticipant(campaignId, name, hp, emoji, type)}
              onRemoveParticipant={(pid) => removeParticipant(campaignId, pid)}
            />
          ) : (
            <div style={{ width: '100%', flexGrow: 1, minHeight: 0, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' }}>
              {sessionState.battle_map?.image_url ? (
                <BattleMapViewer
                  mapImageUrl={sessionState.battle_map.image_url}
                  isRevealed={sessionState.battle_map.is_revealed}
                  participants={sessionState.participants}
                  activeParticipantId={sessionState.active_participant_id}
                  isDM={isDM}
                  onMapClick={handleMapClick}
                  onTokenClick={(p) => isDM && setSelectedTokenId(selectedTokenId === p.id ? null : p.id)}
                  onTokenDragEnd={(pid, x, y) => moveParticipantToken(campaignId, pid, Math.round(x), Math.round(y))}
                  revealedZones={sessionState.battle_map?.revealed_zones || []}
                  onAddRevealedZone={(x, y, r) => addRevealedZone(campaignId, x, y, r)}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deep)', color: 'var(--color-text-tertiary)', gap: 'var(--space-4)' }}>
                  <div style={{ marginBottom: 'var(--space-2)', opacity: 0.4 }}><Map size={48} className="mx-auto" /></div>
                  <h3>No Battle Map Set</h3>
                  {isDM ? (
                    <button onClick={handleMapUpload} className="btn btn--primary flex items-center justify-center gap-2"><Camera size={16} /> Upload Image URL</button>
                  ) : (
                    <p style={{ fontSize: 'var(--text-sm)' }}>Waiting for the DM to set the scene...</p>
                  )}
                </div>
              )}

              {/* Token Placement Hint */}
              {isDM && selectedTokenId && (
                <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', background: 'var(--color-accent-400)', color: 'var(--color-bg-deepest)', padding: '8px 16px', borderRadius: 'var(--radius-md)', fontWeight: 'bold', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
                  Click anywhere on the map to place {sessionState.participants.find(p => p.id === selectedTokenId)?.name}
                </div>
              )}

              {/* HUD Overlays */}
              <PartyHUD 
                participants={sessionState.participants} 
                onParticipantClick={(p) => isDM && setSelectedTokenId(selectedTokenId === p.id ? null : p.id)}
              />

              <ActionBarHUD 
                character={hudCharacter} 
                monster={hudMonster} 
                onActionClick={handleHUDAction} 
              />

            </div>
          )}
        </div>

        {/* Right Sidebar: Chat + DM Notes */}
        <div className="session-main__sidebar">
          <SessionChatPanel
            messages={sessionMessages}
            sessionEvents={sessionEvents}
            sessionId={sessionState.session_id}
            onSendMessage={(content, isIC) => sendMessage(campaignId, content, isIC)}
            isDM={isDM}
            currentUserId={user?.id || ''}
          />
          {isDM && (
            <DMNotesPanel
              notes={sessionState.dm_notes}
              onSave={(notes) => updateDMNotes(campaignId, notes)}
              isCollapsed={dmNotesCollapsed}
              onToggleCollapse={() => setDmNotesCollapsed(!dmNotesCollapsed)}
            />
          )}
        </div>
      </div>

      {/* ===== BOTTOM DICE TRAY ===== */}
      <DiceRoller
        campaignId={campaignId}
        sessionId={sessionState.session_id}
        onRollResult={handleRollResult}
        onLogEvent={addSessionEvent}
        playerName={playerName}
      />

      {/* ===== MODALS ===== */}
      {showRecapForm && (
        <SessionRecapForm
          campaignId={campaignId}
          onClose={() => setShowRecapForm(false)}
          onSave={handleSaveRecap}
          suggestedRolls={suggestedRolls}
          suggestedLocations={[]}
        />
      )}

      {showNPCPanel && (
        <NPCQuickAccess
          npcs={npcs.filter(n => n.campaign_id === campaignId)}
          onClose={() => setShowNPCPanel(false)}
        />
      )}

      {showMapUploadModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)' }}>
          <div style={{ background: 'var(--color-bg-deep)', padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', width: '400px', border: '1px solid var(--color-border)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', marginBottom: 'var(--space-2)' }}>Upload Battle Map</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>Enter the URL of the map image. Leave blank to remove the map.</p>
            <input 
              type="text" 
              className="input w-full" 
              placeholder="https://example.com/map.jpg"
              value={mapUploadUrl}
              onChange={(e) => setMapUploadUrl(e.target.value)}
              style={{ marginBottom: 'var(--space-6)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
              <button className="btn btn--ghost" onClick={() => setShowMapUploadModal(false)}>Cancel</button>
              <button className="btn btn--primary" onClick={handleSaveMapUpload}>Save Map</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
