'use client';

import React, { useState, useMemo } from 'react';
import { SRD_SPELLS } from '@realm/shared';
import { Search, Eye, EyeOff } from 'lucide-react';

const SPELLS_DATA = SRD_SPELLS;
const ITEMS_PER_PAGE = 24;

export default function CompendiumSpellsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dmMode, setDmMode] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
    setExpandedId(null);
  };

  const allFiltered = useMemo(() => {
    const query = searchQuery.toLowerCase();
    if (!query) return SPELLS_DATA;
    
    return SPELLS_DATA.filter((s: any) => 
      s.name.toLowerCase().includes(query) || 
      s.school.toLowerCase().includes(query) ||
      (s.classes && s.classes.some((c: string) => c.toLowerCase().includes(query)))
    );
  }, [searchQuery]);

  const totalPages = Math.ceil(allFiltered.length / ITEMS_PER_PAGE);
  const paginatedSpells = allFiltered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="animate-fadeInUp">
      <div style={{ marginBottom: 'var(--space-8)' }} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text-primary)' }}>
            Spells & Magic ({SPELLS_DATA.length} Spells)
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            Arcane and divine invocations for spellcasters from the SRD.
          </p>
        </div>

        {/* DM Mode Toggle */}
        <button 
          onClick={() => setDmMode(!dmMode)}
          className={`btn btn--sm flex items-center gap-2 ${dmMode ? 'btn--primary' : 'btn--secondary'}`}
          style={{ border: dmMode ? '1px solid var(--color-primary)' : '1px solid var(--color-border)' }}
        >
          {dmMode ? <Eye size={16} /> : <EyeOff size={16} />}
          {dmMode ? 'DM Mode: ON' : 'DM Mode: OFF'}
        </button>
      </div>

      <div style={{ marginBottom: 'var(--space-6)' }}>
        {/* Search Bar */}
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}><Search size={16} /></div>
          <input 
            type="text" 
            placeholder="Search spells by name, school, or class..." 
            value={searchQuery}
            onChange={handleSearchChange}
            className="input"
            style={{ width: '100%', paddingLeft: '36px' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        {paginatedSpells.map((spell: any) => {
          const isExpanded = expandedId === spell.id;
          return (
            <div 
              key={spell.id} 
              className="card card--raised texture-linen" 
              style={{ cursor: 'pointer', transition: 'all 0.2s ease-in-out' }}
              onClick={() => setExpandedId(isExpanded ? null : spell.id)}
            >
              {/* Summary Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--color-accent-300)' }}>
                    {spell.name}
                  </h2>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', fontStyle: 'italic', marginBottom: isExpanded ? 'var(--space-4)' : '0' }}>
                    {spell.level === 0 ? `${spell.school} Cantrip` : `Level ${spell.level} ${spell.school}`}
                    {spell.classes && spell.classes.length > 0 && ` • ${spell.classes.join(', ')}`}
                  </p>
                </div>
                <span style={{ color: 'var(--color-text-secondary)' }}>{isExpanded ? '▲' : '▼'}</span>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="animate-fadeIn" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
                  
                  {dmMode ? (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)', background: 'var(--color-bg-deep)', padding: 'var(--space-3)', borderRadius: 'var(--radius-sm)' }}>
                        <div><strong style={{ color: 'var(--color-accent-200)' }}>Casting Time:</strong> {spell.casting_time}</div>
                        <div><strong style={{ color: 'var(--color-accent-200)' }}>Range:</strong> {spell.range}</div>
                        <div><strong style={{ color: 'var(--color-accent-200)' }}>Components:</strong> {spell.components} {spell.material ? `(${spell.material})` : ''}</div>
                        <div><strong style={{ color: 'var(--color-accent-200)' }}>Duration:</strong> {spell.duration}</div>
                      </div>

                      <p style={{ marginBottom: 'var(--space-4)', lineHeight: '1.6', whiteSpace: 'pre-wrap', fontSize: 'var(--text-md)' }}>
                        {spell.description}
                      </p>
                    </>
                  ) : (
                    <div className="text-center p-4 bg-[var(--color-bg-deep)] rounded-lg mb-4 text-[var(--color-text-secondary)] italic">
                      <p>The intricate mechanics and casting components of this spell are hidden by the DM.</p>
                      <p className="mt-2 text-[var(--text-xs)]">Ask your DM for details if you learn this spell.</p>
                    </div>
                  )}

                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center" style={{ padding: 'var(--space-4)', background: 'var(--color-bg-deep)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <button 
            className="btn btn--secondary btn--sm" 
            disabled={currentPage === 1}
            onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          >
            Previous
          </button>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Page {currentPage} of {totalPages}
          </span>
          <button 
            className="btn btn--secondary btn--sm" 
            disabled={currentPage === totalPages}
            onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          >
            Next
          </button>
        </div>
      )}

      {allFiltered.length === 0 && (
        <p style={{ textAlign: 'center', marginTop: 'var(--space-6)', color: 'var(--color-text-secondary)' }}>
          No spells found matching "{searchQuery}".
        </p>
      )}
    </div>
  );
}
