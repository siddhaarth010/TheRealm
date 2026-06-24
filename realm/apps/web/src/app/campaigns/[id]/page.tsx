'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useRealmData } from '../../../context/RealmDataContext';
import { CampaignRole, CampaignTone, Character, Message, SessionZeroConfig, SKILLS, AbilityScores } from '@realm/shared';
import DiceOverlay3D from '../../../components/DiceOverlay3D';
import { RuleLink, RULES_DB } from '../../../components/RulesLookup';
import LevelUpWizard from '../../../components/character/LevelUpWizard';
import { BookOpen, Crown, Sword, User, Pencil, Sparkles, Moon, ClipboardList, Book, Wrench } from 'lucide-react';
import AzgaarGenerator from '../../../components/AzgaarGenerator';
import WatabouGenerator from '../../../components/WatabouGenerator';
import MipuiGenerator from '../../../components/MipuiGenerator';
import MoodistGenerator from '../../../components/MoodistGenerator';

export default function CampaignHubPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { 
    getCampaignDetails, 
    messages, 
    sendMessage, 
    polls, 
    castVote, 
    finalizeSessionZero,
    updateCharacterHp,
    deleteCampaign,
    sessionRecaps,
    useSpellSlot,
    restoreAllSpellSlots,
    updateCharacter,
    sendLevelUpPrompt,
    completeLevelUp
  } = useRealmData();

  const campaignId = params?.id as string;
  const [activeTab, setActiveTab] = useState<'lobby' | 'chat' | 'character' | 'rules' | 'generators'>('lobby');
  const [activeGenerator, setActiveGenerator] = useState<'azgaar' | 'watabou' | 'mipui' | 'moodist'>('azgaar');
  const [copiedCode, setCopiedCode] = useState(false);
  const [showDiceTray, setShowDiceTray] = useState(false);
  const [diceContext, setDiceContext] = useState('');
  const [diceModifier, setDiceModifier] = useState(0);

  // Chat Tab States
  const [chatInput, setChatInput] = useState('');
  const [isInCharacter, setIsInCharacter] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Rules Tab Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [globalSimpleRules, setGlobalSimpleRules] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState<Partial<Character>>({});
  const [showLevelUpWizard, setShowLevelUpWizard] = useState(false);

  // Fetch campaign details
  const { campaign, membersList, charactersList } = getCampaignDetails(campaignId);
  const userRole = membersList.find(m => m.user_id === user?.id)?.role || 'player';
  const userCharacter = charactersList.find(c => c.user_id === user?.id);

  // Scroll chat to bottom when tab active or messages change
  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  if (!user || !campaign) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)' }}>
        <div className="card text-center" style={{ maxWidth: '400px' }}>
          <h3>Campaign Not Found</h3>
          <p style={{ margin: 'var(--space-4) 0' }}>Please log in or double check your URL link.</p>
          <button onClick={() => router.push('/dashboard')} className="btn btn--primary">Go to Dashboard</button>
        </div>
      </div>
    );
  }

  const campaignMessages = messages.filter(m => m.campaign_id === campaignId);
  const campaignPoll = polls[campaignId];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(campaign.invite_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendMessage(campaignId, chatInput.trim(), isInCharacter);
    setChatInput('');
  };

  const handleTriggerQuickRoll = (statName: string, modifier: number) => {
    setDiceContext(statName);
    setDiceModifier(modifier);
    setShowDiceTray(true);
  };

  const handleAdjustHp = (charId: string, amount: number) => {
    const target = charactersList.find(c => c.id === charId);
    if (!target) return;
    updateCharacterHp(charId, target.hp_current + amount);
  };

  const getSenderName = (msg: Message) => {
    const sender = membersList.find(m => m.user_id === msg.user_id);
    if (!sender) return 'System';

    if (msg.is_in_character) {
      const char = charactersList.find(c => c.user_id === msg.user_id);
      return char ? `${char.name} (${sender.display_name})` : sender.display_name;
    }
    return sender.display_name;
  };

  // Safe checks for schedule votes
  const userHasVotedSchedule = (optionId: string) => {
    const opt = campaignPoll?.schedule_options.find(o => o.id === optionId);
    return opt?.votes.includes(user.id) || false;
  };

  return (
    <div className="texture-grain" style={{ minHeight: '100vh', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)', display: 'flex', flexDirection: 'column' }}>
      
      {/* Upper Navigation Panel */}
      <header style={{
        height: 'var(--topbar-height)',
        background: 'var(--color-bg-deep)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-6)',
        position: 'sticky',
        top: 0,
        zIndex: 'var(--z-sticky)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <button onClick={() => router.push('/dashboard')} className="btn btn--secondary btn--sm">
             Dashboard
          </button>
          <span style={{ height: '20px', width: '1px', background: 'var(--color-border)' }} />
          <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-bold)', textTransform: 'capitalize' }}>
            {campaign.name} <span className={`badge badge--${campaign.tone}`} style={{ fontSize: 'var(--text-xs)', marginLeft: '8px' }}>{campaign.tone}</span>
          </h2>
        </div>

        {/* Copy Join code controls */}
        <div className="flex items-center gap-3">
          <Link href="/compendium" className="btn btn--ghost btn--sm font-bold" target="_blank" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent-300)' }}>
            <BookOpen size={16} className="inline mr-1" /> Compendium
          </Link>
          <Link href={`/campaigns/${campaignId}/map`} className="btn btn--secondary btn--sm font-bold" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            ️ World Map
          </Link>
          <Link href={`/campaigns/${campaignId}/play`} className="btn btn--primary btn--sm font-bold" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            ️ Live Session
          </Link>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginLeft: '8px' }}>Invite Code:</span>
          <button onClick={handleCopyCode} className="btn btn--secondary btn--sm font-bold" style={{ fontFamily: 'monospace' }}>
            {campaign.invite_code} {copiedCode ? ' Copied' : ''}
          </button>
        </div>
      </header>

      {/* Main Column Layout */}
      <div style={{ display: 'flex', flex: 1 }}>
        {/* Left Side Tab Navigation (Desktop Side Rail) */}
        <aside style={{
          width: 'var(--sidebar-width)',
          background: 'var(--color-bg-deep)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 'var(--space-4)'
        }} className="hide-mobile">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setActiveTab('lobby')}
              className={`btn w-full justify-start ${activeTab === 'lobby' ? 'btn--primary' : 'btn--ghost'}`}
            >
               Campaign Lobby
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`btn w-full justify-start ${activeTab === 'chat' ? 'btn--primary' : 'btn--ghost'}`}
            >
               Group Chat
            </button>
            <button
              onClick={() => setActiveTab('character')}
              className={`btn w-full justify-start ${activeTab === 'character' ? 'btn--primary' : 'btn--ghost'}`}
            >
               My Character
            </button>
            <Link
              href={`/campaigns/${campaignId}/rules`}
              className={`btn w-full justify-start btn--ghost`}
            >
               Rules Reference
            </Link>
            {campaign.dm_user_id === user?.id && (
              <>
                <button
                  onClick={() => router.push(`/campaigns/${campaignId}/npcs`)}
                  className={`btn w-full justify-start btn--ghost`}
                >
                   NPCs
                </button>
                <button
                  onClick={() => router.push(`/campaigns/${campaignId}/homebrew`)}
                  className={`btn w-full justify-start btn--ghost`}
                >
                   Homebrew Manager
                </button>
                <button
                  onClick={() => router.push(`/campaigns/${campaignId}/dm-toolkit`)}
                  className={`btn w-full justify-start btn--ghost`}
                >
                   DM Tools & Generators
                </button>
              </>
            )}
          </div>

          <div className="card card--glass" style={{ padding: 'var(--space-3)', fontSize: 'var(--text-xs)' }}>
            <h4 style={{ fontSize: 'var(--text-xs)', textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: 'var(--space-2)' }}>
              Party Roster ({membersList.length})
            </h4>
            <ul className="flex flex-col gap-2" style={{ listStyle: 'none' }}>
              {membersList.map(m => {
                const char = charactersList.find(c => c.user_id === m.user_id);
                return (
                <li key={m.user_id} className="flex items-center justify-between" style={{ padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex flex-col gap-1">
                    <span className="flex items-center gap-2">
                      <span className="flex items-center text-xs">{m.role === 'dm' ? <Crown size={12} /> : <Sword size={12} />}</span>
                      <strong style={{ color: 'var(--color-text-primary)' }}>{m.display_name}</strong>
                    </span>
                    {char && (
                      <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', paddingLeft: '18px' }}>
                        {char.name} (Lvl {char.level})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {userRole === 'dm' && char && m.role !== 'dm' && (
                      <button 
                        onClick={() => sendLevelUpPrompt(char.id, char.level + 1)}
                        className="btn btn--sm"
                        style={{ 
                          background: 'linear-gradient(45deg, hsla(36, 84%, 52%, 0.2), hsla(36, 84%, 40%, 0.2))',
                          border: '1px solid var(--color-border-accent)',
                          color: 'var(--color-accent-300)',
                          fontSize: '10px',
                          padding: '2px 6px'
                        }}
                        title="Grant Level Up"
                      >
                        ⭐ Level Up
                      </button>
                    )}
                    <span style={{ color: 'var(--color-text-tertiary)' }}>{m.role}</span>
                  </div>
                </li>
              )})}
            </ul>
          </div>
        </aside>

        {/* Dynamic Center Work Area */}
        <main style={{ flex: 1, padding: 'var(--space-6)', overflowY: 'auto', maxHeight: 'calc(100vh - var(--topbar-height))' }}>
          
          {/* ========================================================
             LOBBY TAB
             ======================================================== */}
          {activeTab === 'lobby' && (
            <div className="animate-fadeIn flex flex-col gap-6">
              
              {/* Notice Banner */}
              <div className="card card--glass animate-slideInLeft" style={{ borderLeft: '4px solid var(--color-accent-400)' }}>
                <h3>Welcome to Session Zero!</h3>
                <p style={{ marginTop: 'var(--space-2)' }}>
                  Before our first session, complete the expectation survey below. dungeon masters and players vote on scheduling options, mechanical restrictions, and safety lines.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Scheduling Poll */}
                <div className="card texture-linen flex flex-col gap-4">
                  <h3>️ Scheduling Poll</h3>
                  <p style={{ fontSize: 'var(--text-sm)' }}>
                    Vote on time slot choices to run Session 1. DMs will lock the winning slot.
                  </p>
                  
                  {campaignPoll?.schedule_options.map(opt => (
                    <div key={opt.id} className="flex justify-between items-center" style={{
                      padding: 'var(--space-3)',
                      borderRadius: 'var(--radius-md)',
                      background: opt.is_confirmed ? 'hsla(142, 55%, 45%, 0.15)' : 'var(--color-bg-deep)',
                      border: opt.is_confirmed ? '1px solid var(--color-success)' : '1px solid var(--color-border)'
                    }}>
                      <div className="flex flex-col">
                        <strong>{opt.datetime}</strong>
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
                          Votes: {opt.votes.length} ({opt.votes.length > 0 ? 'Mia, Raj' : 'None'})
                        </span>
                      </div>
                      
                      {!campaignPoll.is_finalized && (
                        <button
                          onClick={() => castVote(campaignId, 'schedule', opt.id)}
                          className={`btn btn--sm ${userHasVotedSchedule(opt.id) ? 'btn--primary' : 'btn--secondary'}`}
                        >
                          {userHasVotedSchedule(opt.id) ? 'Voted' : 'Vote'}
                        </button>
                      )}
                    </div>
                  ))}

                  {userRole === 'dm' && !campaignPoll?.is_finalized && (
                    <button onClick={() => finalizeSessionZero(campaignId)} className="btn btn--primary w-full" style={{ marginTop: 'var(--space-2)' }}>
                      Lock Poll Date & Tones
                    </button>
                  )}
                  {campaignPoll?.is_finalized && (
                    <div className="badge badge--success" style={{ alignSelf: 'center', textTransform: 'none', padding: '8px' }}>
                       Poll locked. Next session is confirmed.
                    </div>
                  )}
                </div>

                {/* Safety & Campaign Lines */}
                <div className="card texture-linen flex flex-col gap-4">
                  <h3>️ Safety & Expectation Lines</h3>
                  <p style={{ fontSize: 'var(--text-sm)' }}>
                    Declare comfort ratings. These guidelines are compiled anonymously for the DM.
                  </p>

                  {campaignPoll?.safety_topics.map(t => (
                    <div key={t.topic} className="flex justify-between items-center" style={{
                      padding: 'var(--space-3)',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-bg-deep)',
                      border: '1px solid var(--color-border)'
                    }}>
                      <div>
                        <strong>{t.topic}</strong>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>{t.description}</p>
                      </div>
                      
                      {!campaignPoll.is_finalized ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => castVote(campaignId, 'safety', t.topic, true)}
                            className={`btn btn--sm ${t.votes[user.id] === true ? 'btn--success' : 'btn--secondary'}`}
                          >
                            Comfortable
                          </button>
                          <button
                            onClick={() => castVote(campaignId, 'safety', t.topic, false)}
                            className={`btn btn--sm ${t.votes[user.id] === false ? 'btn--danger' : 'btn--secondary'}`}
                          >
                            Limit
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 'var(--text-xs)' }}>Locked</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Session Recaps */}
              <div className="card texture-linen">
                <h3> Session Chronicles (History)</h3>
                <div style={{ marginTop: 'var(--space-4)' }} className="flex flex-col gap-4">
                  {sessionRecaps
                    .filter(r => r.campaign_id === campaignId)
                    .sort((a, b) => b.session_number - a.session_number)
                    .map((recap) => (
                      <div key={recap.id} className="card card--glass" style={{ borderLeft: '3px solid var(--color-accent-300)', padding: 'var(--space-4)' }}>
                        <div className="flex justify-between items-start">
                          <h4>Session {recap.session_number}: The Chronicle</h4>
                          <span className="badge badge--accent">{new Date(recap.date).toLocaleDateString()}</span>
                        </div>
                        <ul className="list-disc ml-5 mt-3 text-sm space-y-1">
                          {recap.key_events.map((evt, idx) => <li key={idx}>{evt}</li>)}
                        </ul>
                        {recap.outcome && (
                          <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>
                            <strong>Outcome:</strong> {recap.outcome}
                          </p>
                        )}
                        {recap.cliffhanger && (
                          <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)', fontStyle: 'italic', color: 'var(--color-accent-300)' }}>
                            "{recap.cliffhanger}"
                          </p>
                        )}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-3)', fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
                          {recap.locations_visited.length > 0 && (
                            <span><strong>Locations:</strong> {recap.locations_visited.join(', ')}</span>
                          )}
                          {recap.mvp_moment && (
                            <span><strong>MVP Moment:</strong> {recap.mvp_moment}</span>
                          )}
                          {recap.notable_rolls.length > 0 && (
                            <div className="mt-1 opacity-70">
                              <strong>Notable Rolls:</strong>
                              <ul className="list-disc ml-4">
                                {recap.notable_rolls.map((roll, idx) => <li key={idx}>{roll}</li>)}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {sessionRecaps.filter(r => r.campaign_id === campaignId).length === 0 && (
                      <p className="text-center text-[var(--color-text-secondary)] italic py-4">No session recaps available yet. The DM can generate one by ending a live session.</p>
                    )}
                </div>
              </div>

              {/* Danger Zone */}
              {userRole === 'dm' && (
                <div className="card texture-linen" style={{ borderLeft: '4px solid var(--color-danger)' }}>
                  <h3 style={{ color: 'var(--color-danger)' }}>Danger Zone</h3>
                  <div className="flex justify-between items-center mt-4">
                    <div>
                      <strong style={{ display: 'block' }}>Delete Campaign</strong>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                        Permanently delete this campaign and all associated data. This action cannot be undone.
                      </span>
                    </div>
                    <button 
                      onClick={() => {
                        if (confirm('Are you absolutely sure you want to delete this campaign? This cannot be undone.')) {
                          deleteCampaign(campaignId);
                          router.push('/');
                        }
                      }}
                      className="btn btn--danger"
                    >
                      Delete Campaign
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================
             CHAT TAB
             ======================================================== */}
          {activeTab === 'chat' && (
            <div className="animate-fadeIn flex flex-col justify-between" style={{ height: 'calc(100vh - var(--topbar-height) - var(--space-12))' }}>
              
              {/* Chat Feed */}
              <div className="texture-linen" style={{
                flex: 1,
                background: 'var(--color-bg-deep)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)',
                overflowY: 'auto',
                marginBottom: 'var(--space-4)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)'
              }}>
                {campaignMessages.map((msg) => {
                  const isUser = msg.user_id === user.id;
                  return (
                    <div key={msg.id} style={{
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      maxWidth: '70%',
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      <span style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-text-tertiary)',
                        marginBottom: '2px',
                        alignSelf: isUser ? 'flex-end' : 'flex-start'
                      }}>
                        {getSenderName(msg)}
                      </span>
                      <div style={{
                        background: msg.is_in_character ? 'hsla(36, 84%, 52%, 0.12)' : isUser ? 'var(--color-bg-raised)' : 'var(--color-bg-surface)',
                        border: msg.is_in_character ? '1px solid var(--color-border-accent)' : '1px solid var(--color-border)',
                        padding: 'var(--space-3) var(--space-4)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--color-text-primary)',
                        fontStyle: msg.is_in_character ? 'italic' : 'normal',
                        fontSize: 'var(--text-sm)',
                        lineHeight: '1.5'
                      }}>
                        {msg.content}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Toolbar */}
              <form onSubmit={handleSendChat} className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <div className="flex gap-4 items-center">
                    {/* Toggle IC/OOC */}
                    <label className="flex items-center gap-2 cursor-pointer" style={{ fontSize: 'var(--text-sm)' }}>
                      <input
                        type="checkbox"
                        checked={isInCharacter}
                        onChange={(e) => setIsInCharacter(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                      <span>Speak In Character (IC) </span>
                    </label>
                  </div>

                  {/* Dice Trigger */}
                  <button
                    type="button"
                    onClick={() => { setDiceContext(''); setDiceModifier(0); setShowDiceTray(true); }}
                    className="btn btn--secondary btn--sm"
                  >
                     Roll Dice
                  </button>
                </div>

                <div className="flex gap-3">
                  <input
                    type="text"
                    className="input"
                    placeholder={isInCharacter ? "Speak as your character..." : "Send a message to the group chat..."}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn--primary">
                    Send
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================
             CHARACTER SHEET TAB
             ======================================================== */}
          {activeTab === 'character' && (
            <div className="animate-fadeIn">
              {!userCharacter ? (
                <div className="card text-center" style={{ padding: 'var(--space-12) var(--space-4)' }}>
                  <div style={{ fontSize: '3.5rem', marginBottom: 'var(--space-3)' }}></div>
                  <h3>No Character Found</h3>
                  <p style={{ maxWidth: '400px', margin: 'var(--space-2) auto var(--space-6) auto', color: 'var(--color-text-secondary)' }}>
                    You haven&apos;t created a character for this campaign yet. Enter the wizard and build yours in minutes.
                  </p>
                  <Link href={`/campaigns/${campaignId}/create-character`} className="btn btn--primary btn--lg">
                    Build Character
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* LEVEL UP BANNER */}
                  {userCharacter.pending_level_up_to !== null && userCharacter.pending_level_up_to !== undefined && (
                    <div 
                      className="card card--raised flex justify-between items-center animate-pulse"
                      style={{ 
                        background: 'linear-gradient(90deg, hsla(36, 84%, 52%, 0.8), hsla(36, 84%, 30%, 0.9))',
                        border: '2px solid var(--color-accent-400)',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-glow)'
                      }}
                      onClick={() => setShowLevelUpWizard(true)}
                    >
                      <div>
                        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                          LEVEL UP PENDING
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: 'var(--text-sm)' }}>
                          You have been granted enough experience to reach Level {userCharacter.pending_level_up_to}.
                        </p>
                      </div>
                      <button className="btn" style={{ background: '#fff', color: 'var(--color-bg-deep)', fontWeight: 'bold' }}>
                        Advance Now
                      </button>
                    </div>
                  )}

                  {/* Character Summary Header */}
                  <div className="card texture-linen flex items-center justify-between" style={{
                    background: 'linear-gradient(135deg, var(--color-bg-base), var(--color-bg-raised))'
                  }}>
                    <div className="flex items-center gap-4">
                      <div style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--color-bg-surface)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        border: '1px solid var(--color-border)'
                      }}>
                        {userCharacter.portrait_url || <User size={32} />}
                      </div>
                      <div>
                        {isEditing ? (
                          <input 
                            type="text" 
                            className="input" 
                            style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', padding: '4px 8px', marginBottom: '4px' }}
                            value={editValues.name || userCharacter.name} 
                            onChange={e => setEditValues({...editValues, name: e.target.value})}
                          />
                        ) : (
                          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)' }}>{userCharacter.name}</h2>
                        )}
                        
                        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          Level 
                          {isEditing ? (
                            <input 
                              type="number" 
                              className="input" 
                              style={{ width: '60px', padding: '2px 4px', fontSize: 'var(--text-sm)' }}
                              value={editValues.level ?? userCharacter.level} 
                              onChange={e => setEditValues({...editValues, level: parseInt(e.target.value) || 1})}
                            />
                          ) : (
                            userCharacter.level
                          )}
                          {' '}{userCharacter.race} {userCharacter.class} {userCharacter.subclass ? `(${userCharacter.subclass})` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-6 items-center">
                      {isEditing ? (
                        <div className="flex flex-col gap-2">
                          <button onClick={() => {
                            updateCharacter(userCharacter.id, editValues);
                            setIsEditing(false);
                          }} className="btn btn--primary btn--sm">Save</button>
                          <button onClick={() => {
                            setEditValues({});
                            setIsEditing(false);
                          }} className="btn btn--secondary btn--sm">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => {
                          setEditValues({ name: userCharacter.name, level: userCharacter.level, hp_max: userCharacter.hp_max, ac: userCharacter.ac });
                          setIsEditing(true);
                        }} className="btn btn--ghost btn--sm flex items-center gap-1"><Pencil size={14} /> Edit</button>
                      )}

                      {/* Interactive HP Panel */}
                      <div className="flex flex-col items-center">
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Hit Points</span>
                        <div className="flex items-center gap-2" style={{ marginTop: '4px' }}>
                          {!isEditing && <button onClick={() => handleAdjustHp(userCharacter.id, -1)} className="btn btn--secondary btn--sm" style={{ minWidth: '28px', padding: 0 }}>-</button>}
                          <strong style={{ fontSize: 'var(--text-lg)' }}>
                            {userCharacter.hp_current} / {isEditing ? (
                              <input 
                                type="number" 
                                className="input" 
                                style={{ width: '60px', padding: '2px 4px', fontSize: 'var(--text-lg)', textAlign: 'center' }}
                                value={editValues.hp_max ?? userCharacter.hp_max} 
                                onChange={e => setEditValues({...editValues, hp_max: parseInt(e.target.value) || 1})}
                              />
                            ) : (
                              userCharacter.hp_max
                            )}
                          </strong>
                          {!isEditing && <button onClick={() => handleAdjustHp(userCharacter.id, 1)} className="btn btn--secondary btn--sm" style={{ minWidth: '28px', padding: 0 }}>+</button>}
                        </div>
                      </div>

                      {/* Armor Class */}
                      <div className="flex flex-col items-center">
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>AC</span>
                        <strong style={{ fontSize: 'var(--text-xl)', marginTop: '4px' }}>
                          {isEditing ? (
                            <input 
                              type="number" 
                              className="input" 
                              style={{ width: '60px', padding: '2px 4px', fontSize: 'var(--text-xl)', textAlign: 'center' }}
                              value={editValues.ac ?? userCharacter.ac} 
                              onChange={e => setEditValues({...editValues, ac: parseInt(e.target.value) || 10})}
                            />
                          ) : (
                            <RuleLink word="ac">{userCharacter.ac.toString()}</RuleLink>
                          )}
                        </strong>
                      </div>

                      {/* Initiative Modifier */}
                      <div className="flex flex-col items-center">
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Initiative</span>
                        <button
                          onClick={() => handleTriggerQuickRoll('Initiative', Math.floor((userCharacter.ability_scores.DEX - 10) / 2))}
                          className="btn btn--secondary btn--sm"
                          style={{ marginTop: '4px', fontWeight: 'bold' }}
                        >
                          +{Math.floor((userCharacter.ability_scores.DEX - 10) / 2)}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Attributes Grid */}
                  <div className="grid grid-cols-6 gap-4">
                    {Object.entries(userCharacter.ability_scores).map(([name, score]) => {
                      const mod = Math.floor((score - 10) / 2);
                      return (
                        <div
                          key={name}
                          onClick={() => handleTriggerQuickRoll(`${name} Ability Check`, mod)}
                          className="card texture-linen text-center cursor-pointer hover-glow"
                          style={{
                            padding: 'var(--space-3)',
                            background: 'var(--color-bg-base)',
                            border: '1px solid var(--color-border)',
                            cursor: 'pointer'
                          }}
                        >
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 'bold' }}>
                            {name}
                          </span>
                          <h3 style={{ margin: '2px 0', fontSize: 'var(--text-2xl)' }}>{score}</h3>
                          <span className="badge badge--accent" style={{ fontSize: '10px' }}>
                            {mod >= 0 ? `+${mod}` : mod}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Spell Slots */}
                  {Object.keys(userCharacter.spell_slots).length > 0 && (
                    <div className="card texture-linen flex flex-col gap-4">
                      <div className="flex justify-between items-center">
                        <h3 className="flex items-center gap-2"><Sparkles size={18} /> Spell Slots</h3>
                        <button
                          onClick={() => restoreAllSpellSlots(userCharacter.id)}
                          className="btn btn--secondary btn--sm"
                        >
                          <Moon size={14} className="inline mr-1" /> Long Rest
                        </button>
                      </div>
                      {Object.entries(userCharacter.spell_slots)
                        .sort(([a], [b]) => Number(a) - Number(b))
                        .map(([level, slot]) => (
                          <div key={level} className="spell-slot-row">
                            <span className="spell-slot-row__label">Level {level}</span>
                            <div className="spell-slot-row__pips">
                              {Array.from({ length: slot.max }).map((_, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    if (idx < slot.max - slot.used) {
                                      useSpellSlot(userCharacter.id, level);
                                    }
                                  }}
                                  className={`spell-slot-pip ${idx < slot.max - slot.used ? 'spell-slot-pip--filled' : ''}`}
                                  title={idx < slot.max - slot.used ? 'Click to use' : 'Used'}
                                />
                              ))}
                            </div>
                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', minWidth: '40px', textAlign: 'right' }}>
                              {slot.max - slot.used}/{slot.max}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Skills Section */}
                  <div className="card texture-linen flex flex-col gap-2">
                    <h3 className="flex items-center gap-2"><ClipboardList size={18} /> Skills</h3>
                    <div style={{ columns: 2, columnGap: 'var(--space-4)' }}>
                      {Object.entries(SKILLS).map(([skillName, ability]) => {
                        const abilityScore = userCharacter.ability_scores[ability as keyof AbilityScores];
                        const baseMod = Math.floor((abilityScore - 10) / 2);
                        const isProficient = userCharacter.skills[skillName] === true;
                        const totalMod = isProficient ? baseMod + 2 : baseMod; // +2 prof bonus at level 1
                        return (
                          <div
                            key={skillName}
                            className="skill-row"
                            onClick={() => handleTriggerQuickRoll(`${skillName} Check`, totalMod)}
                            style={{ breakInside: 'avoid' }}
                          >
                            <span className={`skill-row__prof ${isProficient ? 'skill-row__prof--active' : ''}`} />
                            <span className="skill-row__name">{skillName}</span>
                            <span className="skill-row__ability">{ability}</span>
                            <span className="skill-row__modifier">
                              {totalMod >= 0 ? `+${totalMod}` : totalMod}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Stats Column Split */}
                  <div className="grid grid-cols-2 gap-6">
                    {/* Weapons & Attacks */}
                    <div className="card texture-linen flex flex-col gap-4">
                      <h3 className="flex items-center gap-2"><Sword size={18} /> Attacks & Equipment</h3>
                      <div className="flex flex-col gap-3">
                        {userCharacter.inventory.map(item => (
                          <div key={item.id} className="flex justify-between items-center" style={{
                            padding: 'var(--space-3)',
                            background: 'var(--color-bg-deep)',
                            borderRadius: 'var(--radius-md)'
                          }}>
                            <div>
                              <strong>{item.name}</strong>
                              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>{item.mechanics_text || item.description}</p>
                            </div>
                            
                            {(item.mechanics_text || item.description || '').includes('damage') && (
                              <button
                                onClick={() => handleTriggerQuickRoll(item.name, 3)}
                                className="btn btn--primary btn--sm"
                              >
                                Roll Attack (+5)
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Character Quirks & Traits */}
                    <div className="card texture-linen flex flex-col gap-4">
                      <h3 className="flex items-center gap-2"><Book size={18} /> Personality & Background</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        {userCharacter.traits.map((trait, idx) => (
                          <div key={idx} style={{
                            padding: 'var(--space-3)',
                            background: 'var(--color-bg-deep)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: 'var(--text-sm)',
                            borderLeft: '2px solid var(--color-accent-300)'
                          }}>
                            {trait}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}



        </main>
      </div>

      {/* Responsive Footer (Mobile Bottom Tab Bar) */}
      <footer style={{
        height: 'var(--bottombar-height)',
        background: 'var(--color-bg-deep)',
        borderTop: '1px solid var(--color-border)',
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-around',
        position: 'sticky',
        bottom: 0,
        zIndex: 'var(--z-sticky)'
      }} className="show-mobile">
        <button onClick={() => setActiveTab('lobby')} className="btn btn--ghost flex flex-col items-center" style={{ flex: 1, padding: 0 }}>
          <span style={{ fontSize: '1.25rem' }}></span>
          <span style={{ fontSize: '10px' }}>Lobby</span>
        </button>
        <button onClick={() => setActiveTab('chat')} className="btn btn--ghost flex flex-col items-center" style={{ flex: 1, padding: 0 }}>
          <span style={{ fontSize: '1.25rem' }}></span>
          <span style={{ fontSize: '10px' }}>Chat</span>
        </button>
        <button onClick={() => setActiveTab('character')} className="btn btn--ghost flex flex-col items-center" style={{ flex: 1, padding: 0 }}>
          <span style={{ fontSize: '1.25rem' }}></span>
          <span style={{ fontSize: '10px' }}>Hero</span>
        </button>
        <Link href={`/campaigns/${campaignId}/rules`} className="btn btn--ghost flex flex-col items-center" style={{ flex: 1, padding: 0 }}>
          <span style={{ fontSize: '1.25rem' }}></span>
          <span style={{ fontSize: '10px' }}>Rules</span>
        </Link>
      </footer>

      {/* Floating Bottom Dice Tray Component */}
      <DiceOverlay3D
        isOpen={showDiceTray}
        onClose={() => setShowDiceTray(false)}
        presetContext={diceContext}
        presetModifier={diceModifier}
      />
      {/* Level Up Wizard Modal */}
      {showLevelUpWizard && userCharacter && userCharacter.pending_level_up_to !== null && userCharacter.pending_level_up_to !== undefined && (
        <LevelUpWizard 
          character={userCharacter} 
          targetLevel={userCharacter.pending_level_up_to}
          onComplete={(updates) => {
            completeLevelUp(userCharacter.id, updates);
            setShowLevelUpWizard(false);
            sendMessage(campaignId, `Has reached Level ${userCharacter.pending_level_up_to}!`, true);
          }}
          onCancel={() => setShowLevelUpWizard(false)}
        />
      )}
    </div>
  );
}
