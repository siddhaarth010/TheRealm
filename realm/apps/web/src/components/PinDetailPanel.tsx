'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, PinCategory, NPC } from '@realm/shared';
import { getAllCategories, getMarkerColor } from './MapMarkerUtils';
import { X, Eye, EyeOff, Tag, BookOpen, Users, Clock, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';

interface PinDetailPanelProps {
  pin: MapPin;
  isDm: boolean;
  npcs?: NPC[];
  onClose: () => void;
  onUpdate: (updatedPin: MapPin) => void;
  onToggleReveal: (isRevealed: boolean) => void;
}

const PRESET_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7', 
  '#ec4899', '#06b6d4', '#78716c', '#dc2626', '#64748b',
];

export default function PinDetailPanel({ pin, isDm, npcs = [], onClose, onUpdate, onToggleReveal }: PinDetailPanelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(pin.name);
  const [editDesc, setEditDesc] = useState(pin.description);
  const [editLore, setEditLore] = useState(pin.lore || '');
  const [editNotes, setEditNotes] = useState(pin.dm_notes || '');
  const [editCategory, setEditCategory] = useState<PinCategory>(pin.category || 'custom');
  const [editColor, setEditColor] = useState(pin.color || '');
  const [editTags, setEditTags] = useState<string[]>(pin.tags || []);
  const [editLinkedNpcs, setEditLinkedNpcs] = useState<string[]>(pin.linked_npc_ids || []);
  const [newTag, setNewTag] = useState('');
  
  // Expandable sections
  const [showLore, setShowLore] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showNpcPicker, setShowNpcPicker] = useState(false);

  const categories = getAllCategories();

  // Update local state when pin prop changes
  useEffect(() => {
    setEditName(pin.name);
    setEditDesc(pin.description);
    setEditLore(pin.lore || '');
    setEditNotes(pin.dm_notes || '');
    setEditCategory(pin.category || 'custom');
    setEditColor(pin.color || '');
    setEditTags(pin.tags || []);
    setEditLinkedNpcs(pin.linked_npc_ids || []);
  }, [pin]);

  const handleSave = () => {
    onUpdate({
      ...pin,
      name: editName,
      description: editDesc,
      lore: editLore,
      dm_notes: editNotes,
      category: editCategory,
      icon: editCategory,
      color: editColor,
      tags: editTags,
      linked_npc_ids: editLinkedNpcs,
    });
    setIsEditing(false);
  };

  const handleAddTag = () => {
    const tag = newTag.trim().toLowerCase();
    if (tag && !editTags.includes(tag)) {
      setEditTags([...editTags, tag]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setEditTags(editTags.filter(t => t !== tag));
  };

  const handleToggleNpc = (npcId: string) => {
    if (editLinkedNpcs.includes(npcId)) {
      setEditLinkedNpcs(editLinkedNpcs.filter(id => id !== npcId));
    } else {
      setEditLinkedNpcs([...editLinkedNpcs, npcId]);
    }
  };

  const linkedNpcObjects = npcs.filter(n => (pin.linked_npc_ids || []).includes(n.id));
  const markerColor = editColor || getMarkerColor(editCategory);

  return (
    <div 
      className="absolute top-0 right-0 h-full flex flex-col z-10"
      style={{ 
        width: '360px',
        zIndex: 'var(--z-modal)',
        background: 'rgba(12, 12, 20, 0.95)',
        backdropFilter: 'blur(16px)',
        borderLeft: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.5)',
        animation: 'slideInRight 0.25s ease',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '12px',
      }}>
        <div style={{ flex: 1 }}>
          {isEditing ? (
            <input
              className="input w-full"
              value={editName}
              onChange={e => setEditName(e.target.value)}
              style={{ fontSize: '16px', fontWeight: 'bold', padding: '6px 10px' }}
              placeholder="Location name"
            />
          ) : (
            <>
              <h2 style={{ 
                fontSize: '18px', 
                fontWeight: 'bold', 
                color: '#fff',
                margin: 0,
              }}>{pin.name}</h2>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                marginTop: '4px',
              }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: markerColor,
                  display: 'inline-block',
                }} />
                <span style={{ 
                  fontSize: '11px', 
                  color: 'rgba(255,255,255,0.4)',
                  textTransform: 'capitalize'
                }}>
                  {pin.category || 'Location'}
                </span>
                {!pin.is_revealed && (
                  <span style={{ 
                    fontSize: '10px', 
                    color: '#ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px',
                    marginLeft: '8px'
                  }}>
                    <EyeOff size={10} /> Hidden
                  </span>
                )}
              </div>
            </>
          )}
        </div>
        <button 
          onClick={onClose} 
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: 'none',
            borderRadius: '6px',
            color: 'rgba(255,255,255,0.4)',
            cursor: 'pointer',
            padding: '6px',
            display: 'flex',
            transition: 'all 0.15s ease',
          }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable Content */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}>
        {isEditing ? (
          /* =================== EDIT MODE =================== */
          <>
            {/* Category Picker */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                Category
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {categories.map(({ category, label, color }) => (
                  <button
                    key={category}
                    onClick={() => setEditCategory(category)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '6px',
                      border: editCategory === category ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.08)',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: editCategory === category ? 600 : 400,
                      background: editCategory === category ? `${color}20` : 'rgba(255,255,255,0.03)',
                      color: editCategory === category ? color : 'rgba(255,255,255,0.5)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Picker */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                Marker Color (optional override)
              </label>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setEditColor('')}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    border: !editColor ? '2px solid #fff' : '1px solid rgba(255,255,255,0.1)',
                    cursor: 'pointer',
                    background: 'linear-gradient(45deg, #333 25%, #666 25%, #666 50%, #333 50%, #333 75%, #666 75%)',
                    backgroundSize: '8px 8px',
                  }}
                  title="Use default category color"
                />
                {PRESET_COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => setEditColor(color)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      border: editColor === color ? '2px solid #fff' : '1px solid rgba(255,255,255,0.1)',
                      cursor: 'pointer',
                      background: color,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                Description (visible to players)
              </label>
              <textarea
                className="input w-full"
                style={{ height: '80px', resize: 'vertical', fontSize: '13px' }}
                value={editDesc}
                onChange={e => setEditDesc(e.target.value)}
                placeholder="A brief description visible to all players..."
              />
            </div>

            {/* Lore */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                <BookOpen size={10} style={{ display: 'inline', marginRight: '4px' }} />
                Lore & History
              </label>
              <textarea
                className="input w-full"
                style={{ height: '100px', resize: 'vertical', fontSize: '13px' }}
                value={editLore}
                onChange={e => setEditLore(e.target.value)}
                placeholder="The rich history and backstory of this location..."
              />
            </div>

            {/* Tags */}
            <div>
              <label style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                <Tag size={10} style={{ display: 'inline', marginRight: '4px' }} />
                Tags
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                {editTags.map(tag => (
                  <span
                    key={tag}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 8px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px',
                      fontSize: '11px',
                      color: 'rgba(255,255,255,0.6)',
                    }}
                  >
                    #{tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: 0, display: 'flex' }}
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <input
                  className="input"
                  style={{ flex: 1, fontSize: '12px', padding: '4px 8px' }}
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  placeholder="Add tag..."
                />
                <button
                  onClick={handleAddTag}
                  style={{
                    padding: '4px 8px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '6px',
                    color: 'rgba(255,255,255,0.4)',
                    cursor: 'pointer',
                    fontSize: '11px',
                  }}
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>

            {/* DM Notes */}
            {isDm && (
              <div>
                <label style={{ fontSize: '10px', fontWeight: 600, color: '#c29b62', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                  DM Notes (private)
                </label>
                <textarea
                  className="input w-full"
                  style={{ 
                    height: '100px', 
                    resize: 'vertical', 
                    fontSize: '13px',
                    borderColor: 'rgba(194,155,98,0.3)',
                  }}
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  placeholder="Secrets, loot, DCs, traps..."
                />
              </div>
            )}

            {/* Linked NPCs Picker */}
            {isDm && npcs.length > 0 && (
              <div>
                <label style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                  <Users size={10} style={{ display: 'inline', marginRight: '4px' }} />
                  Linked NPCs
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '150px', overflowY: 'auto' }}>
                  {npcs.map(npc => (
                    <button
                      key={npc.id}
                      onClick={() => handleToggleNpc(npc.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 10px',
                        background: editLinkedNpcs.includes(npc.id) ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.03)',
                        border: editLinkedNpcs.includes(npc.id) ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '6px',
                        color: '#fff',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontSize: '12px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <span style={{ fontSize: '16px' }}>{npc.portrait_url || '👤'}</span>
                      <div>
                        <div style={{ fontWeight: 500 }}>{npc.name}</div>
                        <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>{npc.faction || 'Unknown'}</div>
                      </div>
                      {editLinkedNpcs.includes(npc.id) && (
                        <span style={{ marginLeft: 'auto', color: '#3b82f6', fontSize: '14px' }}>✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Save / Cancel */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <button
                className="btn btn--primary"
                style={{ flex: 1, fontSize: '13px', padding: '10px' }}
                onClick={handleSave}
              >
                Save Changes
              </button>
              <button
                className="btn btn--secondary"
                style={{ flex: 1, fontSize: '13px', padding: '10px' }}
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          /* =================== VIEW MODE =================== */
          <>
            {/* Tags Display */}
            {pin.tags && pin.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {pin.tags.map(tag => (
                  <span
                    key={tag}
                    style={{
                      padding: '2px 8px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px',
                      fontSize: '10px',
                      color: 'rgba(255,255,255,0.45)',
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '13px',
              lineHeight: '1.6',
              color: 'rgba(255,255,255,0.75)',
            }}>
              {pin.description || <span style={{ color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' }}>No description provided.</span>}
            </div>

            {/* Lore Section (Expandable) */}
            {(pin.lore || isDm) && (
              <div>
                <button
                  onClick={() => setShowLore(!showLore)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    width: '100%',
                    padding: '8px 12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '8px',
                    color: 'rgba(255,255,255,0.5)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <BookOpen size={14} />
                  Lore & History
                  {showLore ? <ChevronUp size={12} style={{ marginLeft: 'auto' }} /> : <ChevronDown size={12} style={{ marginLeft: 'auto' }} />}
                </button>
                {showLore && (
                  <div style={{
                    marginTop: '8px',
                    padding: '12px',
                    background: 'rgba(194,155,98,0.05)',
                    border: '1px solid rgba(194,155,98,0.1)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    lineHeight: '1.7',
                    color: 'rgba(255,255,255,0.65)',
                    fontStyle: pin.lore ? 'normal' : 'italic',
                    whiteSpace: 'pre-wrap',
                  }}>
                    {pin.lore || 'No lore written yet. Edit this pin to add lore.'}
                  </div>
                )}
              </div>
            )}

            {/* DM Notes */}
            {isDm && (
              <div>
                <div style={{ 
                  fontSize: '10px', 
                  fontWeight: 600, 
                  color: '#c29b62', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.05em', 
                  marginBottom: '6px',
                }}>
                  Private DM Notes
                </div>
                <div style={{
                  padding: '12px',
                  background: 'rgba(194,155,98,0.06)',
                  border: '1px solid rgba(194,155,98,0.12)',
                  borderLeft: '3px solid rgba(194,155,98,0.4)',
                  borderRadius: '8px',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  color: 'rgba(194,155,98,0.8)',
                  whiteSpace: 'pre-wrap',
                }}>
                  {pin.dm_notes || <span style={{ opacity: 0.4, fontStyle: 'italic' }}>No private notes.</span>}
                </div>
              </div>
            )}

            {/* Linked NPCs */}
            {linkedNpcObjects.length > 0 && (
              <div>
                <div style={{ 
                  fontSize: '10px', 
                  fontWeight: 600, 
                  color: 'rgba(255,255,255,0.4)', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.05em', 
                  marginBottom: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <Users size={10} /> Notable NPCs
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {linkedNpcObjects.map(npc => (
                    <div 
                      key={npc.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 12px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '8px',
                      }}
                    >
                      <span style={{ fontSize: '20px' }}>{npc.portrait_url || '👤'}</span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 500, color: '#fff' }}>{npc.name}</div>
                        <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>
                          {npc.faction ? npc.faction : 'Unknown faction'} • {npc.personality?.substring(0, 30)}...
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session History */}
            {pin.session_history && pin.session_history.length > 0 && (
              <div>
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    width: '100%',
                    padding: '8px 12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '8px',
                    color: 'rgba(255,255,255,0.5)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                  }}
                >
                  <Clock size={14} />
                  Session History ({pin.session_history.length})
                  {showHistory ? <ChevronUp size={12} style={{ marginLeft: 'auto' }} /> : <ChevronDown size={12} style={{ marginLeft: 'auto' }} />}
                </button>
                {showHistory && (
                  <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {pin.session_history.map((entry, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '8px 12px',
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.04)',
                          borderRadius: '6px',
                          fontSize: '12px',
                          color: 'rgba(255,255,255,0.5)',
                          borderLeft: '2px solid rgba(59,130,246,0.3)',
                        }}
                      >
                        {entry}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* DM Action Buttons */}
            {isDm && (
              <div style={{ 
                borderTop: '1px solid rgba(255,255,255,0.06)', 
                paddingTop: '16px', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '8px' 
              }}>
                {/* Visibility Toggle */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: pin.is_revealed ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
                  border: `1px solid ${pin.is_revealed ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                  borderRadius: '8px',
                }}>
                  <span style={{ fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.6)' }}>
                    Player Visibility
                  </span>
                  <button
                    onClick={() => onToggleReveal(!pin.is_revealed)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '5px 12px',
                      background: pin.is_revealed ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                      border: 'none',
                      borderRadius: '6px',
                      color: pin.is_revealed ? '#22c55e' : '#ef4444',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  >
                    {pin.is_revealed ? <><Eye size={12} /> Visible</> : <><EyeOff size={12} /> Hidden</>}
                  </button>
                </div>

                {/* Edit Button */}
                <button
                  className="btn btn--secondary w-full"
                  style={{ fontSize: '13px', padding: '10px' }}
                  onClick={() => setIsEditing(true)}
                >
                  Edit Details
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
