'use client';

import React, { useRef, useEffect } from 'react';
import { Message } from '@realm/shared';

interface EventLogProps {
  messages: Message[];
}

export default function EventLog({ messages }: EventLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getAuthorName = (userId: string) => {
    if (userId === 'mock-user-dm-999') return 'Eldrin (DM)';
    if (userId === 'mock-user-player-1') return 'Valeros';
    if (userId === 'mock-user-player-2') return 'Valerie';
    return 'System';
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-base)]/80 backdrop-blur-md border-l border-[var(--color-border)]">
      <div className="p-3 border-b border-white/5 bg-black/20">
        <h3 className="text-xs font-bold text-white/70 uppercase tracking-widest">Event Log</h3>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0 p-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className="text-sm bg-white/5 p-2.5 rounded-lg border border-white/5">
            <div className="font-semibold text-[var(--color-accent-400)] mb-0.5 text-xs tracking-wide">{getAuthorName(msg.user_id)}</div>
            <div className={msg.is_in_character ? 'text-white italic leading-relaxed' : 'text-white/80 leading-relaxed'}>{msg.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
