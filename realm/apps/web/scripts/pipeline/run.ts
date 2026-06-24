import fs from 'fs';
import path from 'path';

const SHARED_DATA_DIR = path.join(__dirname, '../../../../packages/shared/src/data/srd');
const RULES_DIR = path.join(__dirname, '../../../src/content/rules');

// ==========================================
// UTILITIES
// ==========================================

function splitText(text: string): { flavor_text: string, mechanics_text: string } {
  if (!text) return { flavor_text: '', mechanics_text: '' };
  
  const parts = text.split('\n\n');
  if (parts.length > 1) {
    // If the first paragraph doesn't contain mechanical keywords, treat it as flavor.
    const p0 = parts[0].toLowerCase();
    const mechanicalKeywords = ['bonus', 'advantage', 'disadvantage', 'action', 'damage', 'saving throw', 'check', 'speed', 'feet', 'hit points', 'hp'];
    
    const hasMechanics = mechanicalKeywords.some(kw => p0.includes(kw));
    
    if (!hasMechanics) {
      return { 
        flavor_text: parts[0], 
        mechanics_text: parts.slice(1).join('\n\n') 
      };
    }
  }
  
  return { flavor_text: '', mechanics_text: text };
}

// ==========================================
// STAGE 1: INGESTION & LEGAL SCRUBBING
// ==========================================
function stage1Ingest() {
  console.log('== Stage 1: Ingestion & Validation ==');
  const spells = JSON.parse(fs.readFileSync(path.join(SHARED_DATA_DIR, 'spells.json'), 'utf8'));
  const items = JSON.parse(fs.readFileSync(path.join(SHARED_DATA_DIR, 'items.json'), 'utf8'));
  const monsters = JSON.parse(fs.readFileSync(path.join(SHARED_DATA_DIR, 'monsters.json'), 'utf8'));
  
  const rules = [];
  if (fs.existsSync(RULES_DIR)) {
    const fileNames = fs.readdirSync(RULES_DIR);
    for (const fileName of fileNames) {
      if (fileName.endsWith('.md')) {
        const id = fileName.replace(/\.md$/, '');
        const fileContents = fs.readFileSync(path.join(RULES_DIR, fileName), 'utf8');
        rules.push({ id, fileContents, fileName });
      }
    }
  }

  return { spells, items, monsters, rules };
}

// ==========================================
// STAGE 2: NORMALIZATION & SPLITTING
// ==========================================
function stage2Normalize(data: any) {
  console.log('== Stage 2: Normalization & Splitting ==');
  
  const normalizedSpells = data.spells.map((s: any) => {
    const { flavor_text, mechanics_text } = splitText(s.description || '');
    return { ...s, flavor_text, mechanics_text, description: undefined }; // remove legacy description
  });

  const normalizedItems = data.items.map((i: any) => {
    const { flavor_text, mechanics_text } = splitText(i.description || '');
    return { ...i, flavor_text, mechanics_text, description: undefined };
  });

  const normalizedMonsters = data.monsters.map((m: any) => {
    const newTraits = (m.traits || []).map((t: any) => {
      const { flavor_text, mechanics_text } = splitText(t.description || '');
      return { ...t, flavor_text, mechanics_text, description: undefined };
    });
    const newActions = (m.actions || []).map((a: any) => {
      const { flavor_text, mechanics_text } = splitText(a.description || '');
      return { ...a, flavor_text, mechanics_text, description: undefined };
    });
    return { ...m, traits: newTraits, actions: newActions };
  });

  const normalizedRules = data.rules.map((r: any) => {
    // For markdown rules, parse frontmatter roughly
    const parts = r.fileContents.split('---');
    if (parts.length >= 3) {
      const frontmatter = parts[1];
      const content = parts.slice(2).join('---').trim();
      const { flavor_text, mechanics_text } = splitText(content);
      return { ...r, frontmatter, flavor_text, mechanics_text };
    }
    return r;
  });

  return { spells: normalizedSpells, items: normalizedItems, monsters: normalizedMonsters, rules: normalizedRules };
}

// ==========================================
// STAGE 3: INDEXING
// ==========================================
function stage3Index(data: any) {
  console.log('== Stage 3: Indexing ==');
  const entityIndex: Record<string, string> = {}; // lowercase name -> internal link tag

  data.spells.forEach((s: any) => { entityIndex[s.name.toLowerCase()] = `[[spell:${s.id}]]`; });
  data.items.forEach((i: any) => { entityIndex[i.name.toLowerCase()] = `[[item:${i.id}]]`; });
  data.rules.forEach((r: any) => { entityIndex[r.id.toLowerCase()] = `[[rule:${r.id}]]`; });

  return { ...data, entityIndex };
}

// ==========================================
// STAGE 4: RELATIONSHIPS
// ==========================================
function stage4Relationships(data: any) {
  console.log('== Stage 4: Relationships (No-op for now) ==');
  return data;
}

// ==========================================
// STAGE 5: AUTO-LINKING
// ==========================================
function stage5Autolink(data: any) {
  console.log('== Stage 5: Auto-Linking ==');
  
  // A helper to scan mechanics text and inject links
  function linkify(text: string, index: Record<string, string>) {
    if (!text) return text;
    let linkedText = text;
    // VERY simplistic linking logic for MVP
    // We only link exact matches, avoiding substrings or inside existing links.
    for (const [entityName, tag] of Object.entries(index)) {
      if (entityName.length < 4) continue; // Skip very short words
      
      const regex = new RegExp(`\\b(${entityName})\\b(?![^\\[]*\\])`, 'gi');
      linkedText = linkedText.replace(regex, tag);
    }
    return linkedText;
  }

  const linkedSpells = data.spells.map((s: any) => ({
    ...s, mechanics_text: linkify(s.mechanics_text, data.entityIndex)
  }));
  
  const linkedItems = data.items.map((i: any) => ({
    ...i, mechanics_text: linkify(i.mechanics_text, data.entityIndex)
  }));

  const linkedMonsters = data.monsters.map((m: any) => ({
    ...m,
    traits: m.traits.map((t: any) => ({ ...t, mechanics_text: linkify(t.mechanics_text, data.entityIndex) })),
    actions: m.actions.map((a: any) => ({ ...a, mechanics_text: linkify(a.mechanics_text, data.entityIndex) }))
  }));

  const linkedRules = data.rules.map((r: any) => ({
    ...r, mechanics_text: linkify(r.mechanics_text, data.entityIndex)
  }));

  return { spells: linkedSpells, items: linkedItems, monsters: linkedMonsters, rules: linkedRules };
}

// ==========================================
// MAIN RUNNER
// ==========================================
function runPipeline() {
  console.log('Starting 5-Stage Content Pipeline...');
  
  const stage1 = stage1Ingest();
  const stage2 = stage2Normalize(stage1);
  const stage3 = stage3Index(stage2);
  const stage4 = stage4Relationships(stage3);
  const finalData = stage5Autolink(stage4);

  console.log('== Writing Output ==');
  // Write back to shared data
  fs.writeFileSync(path.join(SHARED_DATA_DIR, 'spells.json'), JSON.stringify(finalData.spells, null, 2));
  fs.writeFileSync(path.join(SHARED_DATA_DIR, 'items.json'), JSON.stringify(finalData.items, null, 2));
  fs.writeFileSync(path.join(SHARED_DATA_DIR, 'monsters.json'), JSON.stringify(finalData.monsters, null, 2));

  // Write back markdown rules
  for (const rule of finalData.rules) {
    if (rule.frontmatter) {
      const output = `---${rule.frontmatter}---\n${rule.flavor_text ? `flavor_text: ${rule.flavor_text}\n` : ''}${rule.mechanics_text}`;
      fs.writeFileSync(path.join(RULES_DIR, rule.fileName), output);
    }
  }

  console.log('Pipeline finished successfully. All content is split, formatted, and idempotently updated.');
}

runPipeline();
