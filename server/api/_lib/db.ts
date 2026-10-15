import { neon } from '@neondatabase/serverless';
import fs from 'fs';
import path from 'path';

// In local environment, ensure .env is read if DATABASE_URL is not yet populated
if (!process.env.DATABASE_URL) {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const idx = trimmed.indexOf('=');
          if (idx !== -1) {
            const key = trimmed.slice(0, idx).trim();
            const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
            if (!process.env[key]) process.env[key] = val;
          }
        }
      }
    }
  } catch (e) {}
}

const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST/neondb?sslmode=require';

// ── Resilient Local JSON Storage Engine ──────────────────────────────
const DATA_DIR = path.resolve(process.cwd(), 'data');

function readData(filename: string): any[] {
  try {
    const p = path.join(DATA_DIR, filename);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {}
  return [];
}

function writeData(filename: string, data: any[]) {
  try {
    const p = path.join(DATA_DIR, filename);
    fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {}
}

const memoryStore: Record<string, any[]> = {
  post_reactions: [],
  network_comments: [],
  follows: [],
  site_settings: [],
  sections: [],
  group_members: []
};

export function executeFallbackQuery(queryStr: string, params: any[] = []): any[] {
  const q = queryStr.trim();
  const lowerQ = q.toLowerCase();

  // 1. COUNT federation_resources
  if (lowerQ.includes('select count(*)') && lowerQ.includes('from federation_resources')) {
    const resources = readData('federation_resources.json');
    if (lowerQ.includes("type = 'work'") || (lowerQ.includes('type = $') && params[0] === 'work')) {
      const count = resources.filter(r => (r.type || 'work').toLowerCase() === 'work').length;
      return [{ count, total: count }];
    }
    if (lowerQ.includes("type = 'paper'") || (lowerQ.includes('type = $') && params[0] === 'paper')) {
      const count = resources.filter(r => (r.type || '').toLowerCase() === 'paper').length;
      return [{ count, total: count }];
    }
    if (lowerQ.includes('type = $')) {
      const count = resources.filter(r => (r.type || '').toLowerCase() === String(params[0]).toLowerCase()).length;
      return [{ count, total: count }];
    }
    return [{ count: resources.length, total: resources.length }];
  }

  // 2. COUNT organizations
  if (lowerQ.includes('select count(*)') && lowerQ.includes('from organizations')) {
    const orgs = readData('organizations.json');
    return [{ count: orgs.length, total: orgs.length }];
  }

  // 3. SINGLE resource by id or slug
  if (lowerQ.includes('from federation_resources') && (lowerQ.includes('federation_id = $1 or slug = $1') || lowerQ.includes('federation_id = $1'))) {
    const resources = readData('federation_resources.json');
    const target = String(params[0] || '').trim();
    const item = resources.find(r => r.federation_id === target || r.slug === target || r.id === target);
    return item ? [item] : [];
  }

  // 4. SINGLE organization by federation_id
  if (lowerQ.includes('from organizations') && (lowerQ.includes('federation_id = $1') || lowerQ.includes('id = $1'))) {
    const orgs = readData('organizations.json');
    const target = String(params[0] || '').trim();
    const item = orgs.find(o => o.federation_id === target || o.id === target);
    return item ? [item] : [];
  }

  // 5. INSERT INTO federation_resources
  if (lowerQ.includes('insert into federation_resources')) {
    const resources = readData('federation_resources.json');
    const [federation_id, type, slug, title, title_bn, title_en, author, year, category, description, identifiers, languages, license, pdf_url, read_url, source_collection] = params;
    const newRes = {
      federation_id,
      id: federation_id,
      type: type || 'work',
      slug,
      title,
      title_bn: title_bn || title,
      title_en: title_en || title,
      author,
      year: year || new Date().getFullYear(),
      category: category || 'theory',
      description: description || '',
      identifiers: typeof identifiers === 'string' ? JSON.parse(identifiers) : (identifiers || {}),
      languages: typeof languages === 'string' ? JSON.parse(languages) : (languages || ['bn', 'en']),
      license: license || 'CC-BY-SA 4.0',
      pdf_url: pdf_url || null,
      read_url: read_url || null,
      source_collection: source_collection || 'Peer Contributed',
      created_at: new Date().toISOString()
    };
    resources.unshift(newRes);
    writeData('federation_resources.json', resources);
    return [newRes];
  }

  // 6. INSERT INTO organizations
  if (lowerQ.includes('insert into organizations')) {
    const orgs = readData('organizations.json');
    const [federation_id, name, name_bn, country, country_flag, type, icon, description, members, verified, focus, website] = params;
    const newOrg = {
      federation_id,
      id: federation_id,
      name,
      name_bn: name_bn || name,
      country: country || 'Global',
      country_flag: country_flag || '🌍',
      type: type || 'collective',
      icon: icon || '🏛️',
      description: description || '',
      members: members || 1,
      verified: Boolean(verified),
      focus: typeof focus === 'string' ? JSON.parse(focus) : (focus || []),
      website: website || '',
      created_at: new Date().toISOString()
    };
    orgs.unshift(newOrg);
    writeData('organizations.json', orgs);
    return [newOrg];
  }

  // 7. SELECT organizations
  if (lowerQ.includes('from organizations')) {
    let orgs = readData('organizations.json');
    if (params.length > 0) {
      for (const p of params) {
        if (typeof p === 'string' && p.startsWith('%') && p.endsWith('%')) {
          const term = p.slice(1, -1).toLowerCase();
          orgs = orgs.filter(o => 
            (o.name && o.name.toLowerCase().includes(term)) ||
            (o.name_bn && o.name_bn.toLowerCase().includes(term)) ||
            (o.description && o.description.toLowerCase().includes(term)) ||
            (o.country && o.country.toLowerCase().includes(term))
          );
        } else if (typeof p === 'string' && p !== 'all') {
          orgs = orgs.filter(o => (o.type && o.type.toLowerCase() === p.toLowerCase()) || (o.country && o.country.toLowerCase() === p.toLowerCase()));
        }
      }
    }
    return orgs;
  }

  // 8. SELECT federation_resources (catalog/pagination)
  if (lowerQ.includes('from federation_resources')) {
    let resources = readData('federation_resources.json');
    return resources.slice(0, 50);
  }

  // 9. TRANSLATIONS
  if (lowerQ.includes('translations')) {
    let translations = readData('translations.json');
    if (lowerQ.includes('insert into translations')) {
      const [id, source_title, source_author, source_lang, target_lang, original_text, proposer_name, proposer_email] = params;
      const newTr = {
        id,
        source_title,
        source_author: source_author || 'Socialist Classic',
        source_lang: source_lang || 'en',
        target_lang,
        status: 'requested',
        original_text: original_text || '',
        proposer_name: proposer_name || null,
        proposer_email: proposer_email || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      translations.unshift(newTr);
      writeData('translations.json', translations);
      return [newTr];
    }
    if (lowerQ.includes('update translations')) {
      const id = params[params.length - 1];
      const idx = translations.findIndex(t => t.id === id);
      if (idx >= 0) {
        if (lowerQ.includes('translator')) {
          translations[idx].translator = params[0];
          translations[idx].translator_name = params[0];
          translations[idx].translator_email = params[1];
          translations[idx].status = 'in_progress';
        }
        if (lowerQ.includes('draft_content') || lowerQ.includes('translated_text')) {
          if (params[0] !== null && params[0] !== undefined) translations[idx].translated_text = params[0];
          if (params[1] !== null && params[1] !== undefined) translations[idx].progress = params[1];
        }
        if (lowerQ.includes('review_requested')) {
          translations[idx].status = 'review_requested';
          translations[idx].progress = 100;
        }
        if (lowerQ.includes('reviewer')) {
          translations[idx].status = 'published';
          translations[idx].reviewer = params[0];
        }
        translations[idx].updated_at = new Date().toISOString();
        writeData('translations.json', translations);
        return [translations[idx]];
      }
      return [];
    }
    if (lowerQ.includes('where id = $1')) {
      const item = translations.find(t => t.id === params[0]);
      return item ? [item] : [];
    }
    return translations;
  }

  // 10. NETWORK POSTS
  if (lowerQ.includes('network_posts')) {
    let posts = readData('network_posts.json');
    if (lowerQ.includes('insert into network_posts')) {
      const [id, author, author_email, country, country_flag, initials, lang, post_type, content, reactions] = params;
      const newPost = {
        id,
        author,
        author_email,
        country: country || 'Global',
        country_flag: country_flag || '🌍',
        initials: initials || (author || 'CJ').slice(0, 2).toUpperCase(),
        lang: lang || 'bn',
        post_type: post_type || 'debate',
        content,
        reactions: typeof reactions === 'string' ? JSON.parse(reactions) : (reactions || { solidarity: 1 }),
        comments: [],
        created_at: new Date().toISOString()
      };
      posts.unshift(newPost);
      writeData('network_posts.json', posts);
      return [newPost];
    }
    if (lowerQ.includes('update network_posts')) {
      const targetId = params[params.length - 1];
      const idx = posts.findIndex(p => p.id === targetId);
      if (idx >= 0) {
        posts[idx].reactions = posts[idx].reactions || {};
        if (lowerQ.includes('- 1')) {
          posts[idx].reactions.solidarity = Math.max(0, (posts[idx].reactions.solidarity || 1) - 1);
        } else {
          posts[idx].reactions.solidarity = (posts[idx].reactions.solidarity || 0) + 1;
        }
        writeData('network_posts.json', posts);
        return [posts[idx]];
      }
      return [];
    }
    return posts.map(p => ({ ...p, comments: p.comments || [] }));
  }

  // 11. POST REACTIONS
  if (lowerQ.includes('post_reactions')) {
    if (lowerQ.includes('insert into post_reactions')) {
      const [post_id, user_email, reaction_type] = params;
      const rec = { id: 'pr_' + Date.now(), post_id, user_email, reaction_type };
      memoryStore.post_reactions.push(rec);
      return [rec];
    }
    if (lowerQ.includes('select id from post_reactions')) {
      const [post_id, user_email, reaction_type] = params;
      return memoryStore.post_reactions.filter(r => r.post_id === post_id && r.user_email === user_email && r.reaction_type === reaction_type);
    }
    if (lowerQ.includes('delete from post_reactions')) {
      memoryStore.post_reactions = memoryStore.post_reactions.filter(r => r.id !== params[0]);
      return [];
    }
  }

  // 12. NETWORK COMMENTS
  if (lowerQ.includes('network_comments')) {
    let posts = readData('network_posts.json');
    if (lowerQ.includes('insert into network_comments')) {
      const [id, post_id, author, author_email, content] = params;
      const comment = { id, post_id, author, author_email, content, created_at: new Date().toISOString() };
      memoryStore.network_comments.push(comment);
      const postIdx = posts.findIndex(p => p.id === post_id);
      if (postIdx >= 0) {
        posts[postIdx].comments = posts[postIdx].comments || [];
        posts[postIdx].comments.push(comment);
        writeData('network_posts.json', posts);
      }
      return [comment];
    }
    if (lowerQ.includes('select * from network_comments')) {
      const targetPostId = params[0];
      const post = posts.find(p => p.id === targetPostId);
      return (post && post.comments) ? post.comments : memoryStore.network_comments.filter(c => c.post_id === targetPostId);
    }
  }

  // 13. NETWORK GROUPS
  if (lowerQ.includes('network_groups')) {
    let groups = readData('network_groups.json');
    if (lowerQ.includes('insert into network_groups')) {
      const [id, name, name_bn, category, group_type, lang, members_count, description, created_by] = params;
      const newGrp = { id, name, name_bn, category, group_type, lang, members_count: members_count || 1, description, created_by };
      groups.push(newGrp);
      writeData('network_groups.json', groups);
      return [newGrp];
    }
    return groups;
  }

  // 14. SOLIDARITY CAMPAIGNS
  if (lowerQ.includes('solidarity_campaigns')) {
    let sol = readData('network_solidarity.json');
    if (lowerQ.includes('insert into solidarity_campaigns')) {
      const [id, title, organization, country, country_flag, status, description, needs] = params;
      const newSol = { id, title, organization, country, country_flag, status, description, needs: typeof needs === 'string' ? JSON.parse(needs) : needs, pledges_count: 1 };
      sol.push(newSol);
      writeData('network_solidarity.json', sol);
      return [newSol];
    }
    if (lowerQ.includes('update solidarity_campaigns')) {
      const id = params[0];
      const item = sol.find(s => s.id === id);
      if (item) {
        item.pledges_count = (item.pledges_count || 0) + 1;
        writeData('network_solidarity.json', sol);
        return [{ pledges_count: item.pledges_count }];
      }
      return [];
    }
    return sol;
  }

  // 15. FOLLOWS
  if (lowerQ.includes('follows')) {
    if (lowerQ.includes('select following_email')) {
      return memoryStore.follows.filter(f => f.follower_email === params[0]);
    }
    if (lowerQ.includes('insert into follows')) {
      memoryStore.follows.push({ follower_email: params[0], following_email: params[1] });
      return [];
    }
    if (lowerQ.includes('delete from follows')) {
      memoryStore.follows = memoryStore.follows.filter(f => !(f.follower_email === params[0] && f.following_email === params[1]));
      return [];
    }
  }

  // 16. ARTICLES
  if (lowerQ.includes('articles')) {
    return readData('articles.json');
  }

  // 17. SITE SETTINGS
  if (lowerQ.includes('site_settings')) {
    if (lowerQ.includes('select value')) {
      const found = memoryStore.site_settings.find(s => s.key === params[0]);
      return found ? [found] : [];
    }
    return [];
  }

  // 18. SECTIONS
  if (lowerQ.includes('sections')) {
    return memoryStore.sections;
  }

  return [];
}

function createResilientSql(): any {
  const isPlaceholder = !connectionString || connectionString.includes('YOUR_HOST') || connectionString.includes('YOUR_PASSWORD');
  let realNeon: any = null;
  if (!isPlaceholder) {
    try {
      realNeon = neon(connectionString);
    } catch (e) {}
  }

  const queryFn = async (queryStr: string, params: any[] = []): Promise<any[]> => {
    if (realNeon && !isPlaceholder) {
      try {
        if (typeof realNeon.query === 'function') {
          return await realNeon.query(queryStr, params);
        }
      } catch (err: any) {
        const msg = String(err?.message || err);
        if (msg.includes('fetch failed') || msg.includes('ENOTFOUND') || msg.includes('ECONNREFUSED') || msg.includes('timeout')) {
          return executeFallbackQuery(queryStr, params);
        }
        throw err;
      }
    }
    return executeFallbackQuery(queryStr, params);
  };

  const tagFn: any = async (strings: any, ...values: any[]) => {
    if (Array.isArray(strings)) {
      let queryStr = strings[0];
      const params: any[] = [];
      for (let i = 0; i < values.length; i++) {
        params.push(values[i]);
        queryStr += `$${params.length}` + strings[i + 1];
      }
      return await queryFn(queryStr, params);
    }
    return await queryFn(String(strings), values[0] || []);
  };

  tagFn.query = queryFn;
  tagFn.transaction = async (fn: any) => fn(tagFn);

  return tagFn;
}

export const sql = createResilientSql();
export default sql;
