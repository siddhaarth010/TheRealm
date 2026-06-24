'use client';

import React, { useState, useMemo } from 'react';
import { RULES_DB } from '../../../components/RulesLookup';
import { Search } from 'lucide-react';

export default function CompendiumRulesPage() {
  const [isSimple, setIsSimple] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredRules = useMemo(() => {
    const query = searchQuery.toLowerCase();
    const allRules = Object.entries(RULES_DB);
    
    if (!query) return allRules;
    
    return allRules.filter(([_, rule]) => 
      rule.title.toLowerCase().includes(query) ||
      rule.simple.toLowerCase().includes(query) ||
      rule.standard.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const mechanics = filteredRules.filter(([_, rule]) => !rule.title.includes('(Condition)'));
  const conditions = filteredRules.filter(([_, rule]) => rule.title.includes('(Condition)'));

  const renderRuleCard = ([key, rule]: [string, any]) => {
    const isExpanded = expandedId === key;
    return (
      <div 
        key={key} 
        className="card card--raised texture-linen" 
        style={{ marginBottom: 'var(--space-4)', cursor: 'pointer', transition: 'all 0.2s ease-in-out' }}
        onClick={() => setExpandedId(isExpanded ? null : key)}
      >
        <div className="flex justify-between items-center" style={{ marginBottom: isExpanded ? 'var(--space-2)' : '0' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--color-accent-300)' }}>
            {rule.title}
          </h3>
          <span style={{ color: 'var(--color-text-secondary)' }}>{isExpanded ? '▲' : '▼'}</span>
        </div>
        
        {isExpanded && (
          <div className="animate-fadeIn" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
            {isSimple ? (
              <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--color-text-primary)', fontSize: 'var(--text-md)', fontWeight: 'var(--weight-medium)' }}>
                {rule.simple}
              </p>
            ) : (
              <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--color-text-secondary)', fontSize: 'var(--text-md)' }}>
                {rule.standard}
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="animate-fadeInUp">
      <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-8)' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text-primary)' }}>
            Rules & Conditions
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)' }}>
            Core mechanics and status effects for REALM.
          </p>
        </div>

        {/* Global Toggle */}
        <div className="flex" style={{
          background: 'var(--color-bg-deep)',
          padding: '4px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)'
        }}>
          <button
            onClick={() => setIsSimple(true)}
            className="btn btn--sm"
            style={{
              background: isSimple ? 'var(--color-bg-raised)' : 'transparent',
              color: isSimple ? 'var(--color-accent-300)' : 'var(--color-text-secondary)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: isSimple ? 'var(--shadow-glow)' : 'none'
            }}
          >
            Simple Vibe
          </button>
          <button
            onClick={() => setIsSimple(false)}
            className="btn btn--sm"
            style={{
              background: !isSimple ? 'var(--color-bg-raised)' : 'transparent',
              color: !isSimple ? 'var(--color-accent-300)' : 'var(--color-text-secondary)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: !isSimple ? 'var(--shadow-glow)' : 'none'
            }}
          >
            Full SRD Text
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', maxWidth: '400px', marginBottom: 'var(--space-8)' }}>
        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}><Search size={16} /></div>
        <input 
          type="text" 
          placeholder="Search rules and conditions..." 
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setExpandedId(null);
          }}
          className="input"
          style={{ width: '100%', paddingLeft: '36px' }}
        />
      </div>

      {mechanics.length > 0 && (
        <section style={{ marginBottom: 'var(--space-8)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            Core Mechanics
          </h2>
          {mechanics.map(renderRuleCard)}
        </section>
      )}

      {conditions.length > 0 && (
        <section>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            Status Conditions
          </h2>
          {conditions.map(renderRuleCard)}
        </section>
      )}

      {filteredRules.length === 0 && (
        <p style={{ textAlign: 'center', marginTop: 'var(--space-6)', color: 'var(--color-text-secondary)' }}>
          No rules found matching "{searchQuery}".
        </p>
      )}
    </div>
  );
}
