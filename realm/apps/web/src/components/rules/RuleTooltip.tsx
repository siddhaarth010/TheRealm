'use client';

import React, { useState, useEffect, useRef } from 'react';
import { RuleEntry } from '@/lib/rules';

interface RuleTooltipProps {
  term: string;
  children: React.ReactNode;
}

export default function RuleTooltip({ term, children }: RuleTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [ruleData, setRuleData] = useState<RuleEntry | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchRule = async () => {
    if (ruleData || isLoading) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/rules/${term.toLowerCase()}`);
      if (res.ok) {
        const data = await res.json();
        setRuleData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true);
      fetchRule();
    }, 300); // 300ms delay to prevent flashing
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(false);
  };

  return (
    <div 
      className="relative inline-block cursor-help group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <span className="underline decoration-dashed decoration-[var(--color-primary)] underline-offset-4">
        {children}
      </span>
      
      {isOpen && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 glass-panel card--raised texture-linen border border-[var(--color-border)] rounded-lg shadow-xl p-4 pointer-events-none animate-fadeIn duration-200">
          {isLoading ? (
            <div className="text-sm text-[var(--color-text-secondary)]">Loading...</div>
          ) : ruleData ? (
            <div className="flex flex-col gap-1">
              <span className="font-serif font-bold text-[var(--color-text-primary)]">{ruleData.title}</span>
              <span className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider">{ruleData.category}</span>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                {ruleData.simple}
              </p>
            </div>
          ) : (
            <div className="text-sm text-[var(--color-danger)]">Rule not found.</div>
          )}
          {/* Tooltip arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-[var(--color-bg-secondary)] drop-shadow-sm"></div>
        </div>
      )}
    </div>
  );
}
