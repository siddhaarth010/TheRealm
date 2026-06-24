import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface RuleEntry {
  id: string;
  title: string;
  category: string;
  simple: string;
  srdUrl?: string;
  flavor_text?: string;
  mechanics_text: string;
}

const RULES_DIR = path.join(process.cwd(), 'src', 'content', 'rules');

export async function getAllRules(): Promise<RuleEntry[]> {
  try {
    if (!fs.existsSync(RULES_DIR)) {
      return [];
    }

    const fileNames = fs.readdirSync(RULES_DIR);
    const rules = fileNames
      .filter((fileName) => fileName.endsWith('.md'))
      .map((fileName) => {
        const id = fileName.replace(/\.md$/, '');
        const fullPath = path.join(RULES_DIR, fileName);
        const fileContents = fs.readFileSync(fullPath, 'utf8');
        const matterResult = matter(fileContents);

        return {
          id,
          title: matterResult.data.title || id,
          category: matterResult.data.category || 'General',
          simple: matterResult.data.simple || '',
          srdUrl: matterResult.data.srdUrl,
          flavor_text: matterResult.data.flavor_text || '',
          mechanics_text: matterResult.content,
        };
      });

    return rules.sort((a, b) => a.title.localeCompare(b.title));
  } catch (error) {
    console.error('Error reading rules directory:', error);
    return [];
  }
}

export async function getRuleById(id: string): Promise<RuleEntry | null> {
  try {
    const fullPath = path.join(RULES_DIR, `${id}.md`);
    if (!fs.existsSync(fullPath)) return null;

    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const matterResult = matter(fileContents);

    return {
      id,
      title: matterResult.data.title || id,
      category: matterResult.data.category || 'General',
      simple: matterResult.data.simple || '',
      srdUrl: matterResult.data.srdUrl,
      flavor_text: matterResult.data.flavor_text || '',
      mechanics_text: matterResult.content,
    };
  } catch (error) {
    console.error(`Error reading rule ${id}:`, error);
    return null;
  }
}
