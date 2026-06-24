'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Message, SessionEvent } from '@realm/shared';

interface SessionChatPanelProps {
  messages: Message[];
  sessionEvents: SessionEvent[];
  sessionId: string;
  onSendMessage: (content: string, isInCharacter: boolean) => void;
  isDM: boolean;
  currentUserId: string;
}

export default function SessionChatPanel({
  messages,
  sessionEvents,
  sessionId,
  onSendMessage,
  isDM,
  currentUserId,
}: SessionChatPanelProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'events'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [isInCharacter, setIsInCharacter] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const eventScrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages/events
  useEffect(() => {
    if (activeTab === 'chat' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, activeTab]);

  useEffect(() => {
    if (activeTab === 'events' && eventScrollRef.current) {
      eventScrollRef.current.scrollTop = eventScrollRef.current.scrollHeight;
    }
  }, [sessionEvents, activeTab]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendMessage(chatInput.trim(), isInCharacter);
    setChatInput('');
  };

  const getAuthorName = (userId: string) => {
    if (userId === 'mock-user-dm-999') return 'Eldrin (DM)';
    if (userId === 'mock-user-player-1') return 'Mia';
    if (userId === 'mock-user-player-2') return 'Raj';
    return userId === currentUserId ? 'You' : 'Adventurer';
  };

  const formatTimestamp = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getEventIcon = (type: SessionEvent['type']) => {
    switch (type) {
      case 'dice_roll': return '[Roll]';
      case 'hp_change': return '[HP]';
      case 'condition_change': return '[Cond]';
      case 'initiative': return '[Init]';
      case 'turn_advance': return '[Turn]';
      case 'participant_added': return '[Add]';
      case 'participant_removed': return '[Rem]';
      case 'session_start': return '[Start]';
      case 'session_end': return '[End]';
      case 'chat': return '[Chat]';
      case 'death_save': return '[Save]';
      default: return '[Event]';
    }
  };

  // Filter events to this session
  const relevantEvents = sessionEvents.filter(e => e.session_id === sessionId);

  return (
    <div className="session-sidebar">
      {/* Tab header */}
      <div className="session-sidebar__tabs">
        <button
          onClick={() => setActiveTab('chat')}
          className={`session-sidebar__tab ${activeTab === 'chat' ? 'session-sidebar__tab--active' : ''}`}
        >
           Chat
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`session-sidebar__tab ${activeTab === 'events' ? 'session-sidebar__tab--active' : ''}`}
        >
           Events
          {relevantEvents.length > 0 && (
            <span style={{
              marginLeft: '4px',
              fontSize: '10px',
              background: 'var(--color-bg-overlay)',
              borderRadius: 'var(--radius-full)',
              padding: '1px 6px',
              color: 'var(--color-text-secondary)'
            }}>
              {relevantEvents.length}
            </span>
          )}
        </button>
      </div>

      {/* Chat tab */}
      {activeTab === 'chat' && (
        <div className="session-sidebar__content">
          <div ref={chatScrollRef} className="session-sidebar__messages">
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: 'var(--space-8)', fontSize: 'var(--text-sm)' }}>
                No messages yet. Break the silence!
              </div>
            )}
            {messages.map(msg => {
              const isMe = msg.user_id === currentUserId;
              return (
                <div key={msg.id} className={`chat-message ${msg.is_in_character ? 'chat-message--ic' : ''} ${isMe ? 'chat-message--self' : ''}`}>
                  <div className="chat-message__header">
                    <span className="chat-message__author">{getAuthorName(msg.user_id)}</span>
                    {msg.is_in_character && <span className="chat-message__ic-badge">IC</span>}
                    <span className="chat-message__time">{formatTimestamp(msg.created_at)}</span>
                  </div>
                  <div className="chat-message__body">{msg.content}</div>
                </div>
              );
            })}
          </div>

          {/* Chat input */}
          <form onSubmit={handleSend} className="session-sidebar__input-area">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
              <label style={{ fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: isInCharacter ? 'var(--color-accent-300)' : 'var(--color-text-tertiary)' }}>
                <input
                  type="checkbox"
                  checked={isInCharacter}
                  onChange={(e) => setIsInCharacter(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                 In Character
              </label>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={isInCharacter ? "Speak as your character..." : "Send a message..."}
                className="input"
                style={{ minHeight: '36px', fontSize: 'var(--text-sm)', flex: 1 }}
              />
              <button type="submit" className="btn btn--primary btn--sm" disabled={!chatInput.trim()}>
                Send
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Events tab */}
      {activeTab === 'events' && (
        <div className="session-sidebar__content">
          <div ref={eventScrollRef} className="session-sidebar__messages">
            {relevantEvents.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: 'var(--space-8)', fontSize: 'var(--text-sm)' }}>
                No events logged yet.
              </div>
            )}
            {relevantEvents.map(evt => (
              <div key={evt.id} className="event-entry" style={{ borderLeftColor: evt.type === 'death_save' ? 'var(--color-danger)' : undefined }}>
                <span className="event-entry__icon" style={{ color: evt.type === 'death_save' ? 'var(--color-danger)' : undefined }}>
                  {getEventIcon(evt.type)}
                </span>
                <div className="event-entry__content">
                  <span className="event-entry__desc" style={{ color: evt.type === 'death_save' ? 'var(--color-text-primary)' : undefined }}>
                    {evt.description}
                  </span>
                  <span className="event-entry__time">{formatTimestamp(evt.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
