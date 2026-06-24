'use client';

import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { RuleEntry } from '@/lib/rules';

export default function RulesBrowser({ initialRules }: { initialRules: RuleEntry[] }) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isSimpleMode, setIsSimpleMode] = useState<boolean>(true);

  const categories = ['All', ...Array.from(new Set(initialRules.map(r => r.category)))];

  const filteredRules = useMemo(() => {
    return initialRules.filter(rule => {
      const matchesCategory = activeCategory === 'All' || rule.category === activeCategory;
      const matchesSearch = rule.title.toLowerCase().includes(search.toLowerCase()) || 
                            rule.simple.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [initialRules, search, activeCategory]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>Rules & Mechanics</h2>
        <div className="flex items-center gap-2 p-1 bg-[var(--color-bg-deep)] rounded-lg border border-[var(--color-border)] shadow-inner">
          <button 
            className={`btn btn--sm ${isSimpleMode ? 'btn--primary shadow-md' : 'btn--ghost'}`}
            onClick={() => setIsSimpleMode(true)}
          >
            Beginner (Simple)
          </button>
          <button 
            className={`btn btn--sm ${!isSimpleMode ? 'btn--primary shadow-md' : 'btn--ghost'}`}
            onClick={() => setIsSimpleMode(false)}
          >
            Standard (SRD)
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <input 
          type="text" 
          placeholder="Search rules (e.g., Frightened, Dodge)..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-[var(--color-border)] rounded-lg px-4 py-3 focus:outline-none focus:border-[var(--color-primary)]"
          style={{ background: 'var(--color-bg-deep)', color: 'var(--color-text-primary)' }}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide" style={{ maskImage: 'linear-gradient(to right, black 80%, transparent)' }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all shadow-md ${
              activeCategory === cat 
                ? 'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent-400)] text-white scale-105 ring-2 ring-white/20' 
                : 'bg-[var(--color-bg-raised)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-white hover:border-[var(--color-primary)]/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {filteredRules.map((rule, index) => (
          <div 
            key={rule.id} 
            className="card texture-linen hover-glow flex flex-col gap-4 p-6 animate-fadeInUp cursor-pointer"
            style={{ animationDelay: `${Math.min(index * 50, 400)}ms` }}
          >
            <div className="flex justify-between items-start gap-2 border-b border-[var(--color-border)] pb-3">
              <h3 className="text-2xl font-bold text-[var(--color-accent-200)] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                {rule.title}
              </h3>
              <span className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-widest bg-[var(--color-primary)]/10 px-2 py-1 rounded-full border border-[var(--color-primary)]/20 whitespace-nowrap">
                {rule.category}
              </span>
            </div>
            
            <div className="text-[var(--color-text-secondary)] leading-relaxed flex-grow">
              {isSimpleMode ? (
                <div className="text-lg font-medium" style={{ color: 'var(--color-text-primary)' }}>
                  {rule.simple}
                </div>
              ) : (
                <div className="prose prose-invert prose-emerald max-w-none">
                  {rule.flavor_text && <div className="text-[var(--color-text-secondary)] italic mb-4"><ReactMarkdown>{rule.flavor_text}</ReactMarkdown></div>}
                  <ReactMarkdown>{rule.mechanics_text}</ReactMarkdown>
                </div>
              )}
            </div>

            {rule.srdUrl && !isSimpleMode && (
              <a 
                href={rule.srdUrl} 
                target="_blank" 
                rel="noreferrer"
                className="btn btn--sm btn--ghost self-start mt-2 border border-[var(--color-border)]"
              >
                Read SRD Text ↗
              </a>
            )}
          </div>
        ))}
        {filteredRules.length === 0 && (
          <div className="col-span-full py-12 text-center text-[var(--color-text-secondary)]">
            No rules found matching "{search}" in {activeCategory}.
          </div>
        )}
      </div>
      <div className="mt-12 p-6 bg-[var(--color-bg-raised)] border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-secondary)] text-center">
        <p className="mb-2">
          This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") provided by Wizards of the Coast LLC and available at <a href="https://dnd.wizards.com/resources/systems-reference-document" target="_blank" rel="noreferrer" className="underline hover:text-white">https://dnd.wizards.com/resources/systems-reference-document</a>.
        </p>
        <p>
          The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noreferrer" className="underline hover:text-white">https://creativecommons.org/licenses/by/4.0/legalcode</a>.
        </p>
      </div>
    </div>
  );
}
