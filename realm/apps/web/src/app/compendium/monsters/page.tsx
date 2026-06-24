'use client';

import React, { useState, useMemo } from 'react';
import MONSTERS_DATA from '../../../data/srd/monsters.json';
import { Search, Eye, EyeOff } from 'lucide-react';

const ITEMS_PER_PAGE = 24;

export default function CompendiumMonstersPage() {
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
    if (!query) return MONSTERS_DATA;
    
    return MONSTERS_DATA.filter((m: any) => 
      m.name.toLowerCase().includes(query) || 
      m.type.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const totalPages = Math.ceil(allFiltered.length / ITEMS_PER_PAGE);
  const paginatedMonsters = allFiltered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const renderAbilityMod = (score: number) => {
    const mod = Math.floor((score - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };

  return (
    <div className="animate-fadeInUp">
      <div style={{ marginBottom: 'var(--space-8)' }} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text-primary)' }}>
            Bestiary ({MONSTERS_DATA.length} Monsters)
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            A complete compendium of SRD creatures, beasts, and monstrosities.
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

      {/* Search Bar */}
      <div style={{ position: 'relative', maxWidth: '400px', marginBottom: 'var(--space-6)' }}>
        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}><Search size={16} /></div>
        <input 
          type="text" 
          placeholder="Search monsters by name or type..." 
          value={searchQuery}
          onChange={handleSearchChange}
          className="input"
          style={{ width: '100%', paddingLeft: '36px' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
        {paginatedMonsters.map((monster: any) => {
          const isExpanded = expandedId === monster.id;
          return (
            <div 
              key={monster.id} 
              className="card card--raised texture-linen" 
              style={{ padding: '0', display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'all 0.2s ease-in-out' }}
              onClick={() => setExpandedId(isExpanded ? null : monster.id)}
            >
              {/* Summary Header */}
              <div style={{ padding: 'var(--space-4)', borderBottom: isExpanded ? '3px solid var(--color-accent-600)' : 'none' }}>
                <div className="flex justify-between items-start">
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--color-accent-300)', lineHeight: '1.2', marginBottom: 'var(--space-1)' }}>
                    {monster.name}
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="badge badge--epic" style={{ fontSize: 'var(--text-xs)' }}>CR {monster.cr}</span>
                    <span style={{ color: 'var(--color-text-secondary)', fontSize: '10px' }}>{isExpanded ? '▲' : '▼'}</span>
                  </div>
                </div>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', fontStyle: 'italic', textTransform: 'capitalize' }}>
                  {monster.size} {monster.type}, {monster.alignment}
                </p>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="animate-fadeIn" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: 'var(--space-4)', flex: 1, fontSize: 'var(--text-sm)' }}>
                    
                    {dmMode ? (
                      <>
                        {/* Basic Stats */}
                        <div style={{ color: 'var(--color-accent-200)', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                          <div><strong>Armor Class</strong> {monster.ac}</div>
                          <div><strong>Hit Points</strong> {monster.hp}</div>
                          <div><strong>Speed</strong> {Object.entries(monster.speed || {}).map(([k, v]) => `${k} ${v} ft.`).join(', ')}</div>
                        </div>

                        {/* Ability Scores */}
                        <div className="flex justify-between text-center" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                          {['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'].map((stat, i) => {
                            const score = monster[stat.toLowerCase()] || 10;
                            return (
                              <div key={stat}>
                                <div style={{ fontWeight: 'bold', color: 'var(--color-accent-300)', fontSize: '10px' }}>{stat}</div>
                                <div>{score} ({renderAbilityMod(score)})</div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Defenses & Skills */}
                        <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                          {[
                            ['Saving Throws', ['strength_save', 'dexterity_save', 'constitution_save', 'intelligence_save', 'wisdom_save', 'charisma_save']
                              .filter(k => monster[k] !== null)
                              .map(k => `${k.split('_')[0].substring(0,3).toUpperCase()} +${monster[k]}`).join(', ')],
                            ['Skills', Object.entries(monster.skills || {}).map(([k, v]) => `${k} +${v}`).join(', ')],
                            ['Damage Vulnerabilities', monster.damage_vulnerabilities],
                            ['Damage Resistances', monster.damage_resistances],
                            ['Damage Immunities', monster.damage_immunities],
                            ['Condition Immunities', monster.condition_immunities],
                            ['Senses', monster.senses],
                            ['Languages', monster.languages],
                          ].map(([label, value]) => {
                            if (!value) return null;
                            return (
                              <div key={label as string} style={{ marginBottom: '2px' }}>
                                <strong style={{ color: 'var(--color-accent-200)' }}>{label as string}</strong> {value as string}
                              </div>
                            );
                          })}
                        </div>

                        {/* Traits */}
                        {monster.special_abilities && monster.special_abilities.length > 0 && (
                          <div style={{ marginBottom: 'var(--space-4)' }}>
                            {monster.special_abilities.map((t: any) => (
                              <p key={t.name} style={{ marginBottom: 'var(--space-2)' }}>
                                <strong style={{ color: 'var(--color-text-primary)', fontStyle: 'italic' }}>{t.name}.</strong> {t.desc}
                              </p>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        {monster.actions && monster.actions.length > 0 && (
                          <div style={{ marginBottom: 'var(--space-4)' }}>
                            <h3 style={{ fontSize: 'var(--text-lg)', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--space-2)', color: 'var(--color-accent-300)' }}>Actions</h3>
                            {monster.actions.map((a: any) => (
                              <p key={a.name} style={{ marginBottom: 'var(--space-2)' }}>
                                <strong style={{ color: 'var(--color-text-primary)', fontStyle: 'italic' }}>{a.name}.</strong> {a.desc}
                              </p>
                            ))}
                          </div>
                        )}

                        {/* Legendary Actions */}
                        {monster.legendary_actions && monster.legendary_actions.length > 0 && (
                          <div style={{ marginBottom: 'var(--space-4)' }}>
                            <h3 style={{ fontSize: 'var(--text-lg)', borderBottom: '1px solid var(--color-border)', marginBottom: 'var(--space-2)', color: 'var(--color-accent-300)' }}>Legendary Actions</h3>
                            {monster.legendary_actions.map((a: any) => (
                              <p key={a.name} style={{ marginBottom: 'var(--space-2)' }}>
                                <strong style={{ color: 'var(--color-text-primary)', fontStyle: 'italic' }}>{a.name}.</strong> {a.desc}
                              </p>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center p-4 bg-[var(--color-bg-deep)] rounded-lg mb-4 text-[var(--color-text-secondary)] italic">
                        <p>The true statistics of this creature are hidden by the DM.</p>
                      </div>
                    )}

                    {/* Description */}
                    {monster.desc && (
                      <div style={{ borderTop: dmMode ? '1px solid var(--color-border)' : 'none', paddingTop: dmMode ? 'var(--space-2)' : '0', marginTop: dmMode ? 'var(--space-2)' : '0', color: 'var(--color-text-secondary)', fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>
                        {monster.desc}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ padding: 'var(--space-3)', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid var(--color-border)', textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                    SRD 5.1 / CC-BY 4.0 Content
                  </div>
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
          No monsters found matching "{searchQuery}".
        </p>
      )}
    </div>
  );
}
