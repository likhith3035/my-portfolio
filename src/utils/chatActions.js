// Strict allowlist for safe, client-side portfolio agent actions.
// Never allows arbitrary JS, external URLs, or auto-sending messages/forms.

export const ALLOWED_PROJECT_IDS = new Set([
  'auramusic',
  'owndocs',
  'campusiq',
  'svcare',
  'studenthub',
  'secure-vault',
  'incog-talkk',
  'kiosk-vision',
  'dept-ai',
  'hostel-portal',
]);

export const PROJECT_LABELS = {
  auramusic: 'AuraMusic',
  owndocs: 'OwnDocs',
  campusiq: 'CampusIQ',
  svcare: 'SV Care Diagnostics',
  studenthub: 'StudentHub',
  'secure-vault': 'Secure Vault',
  'incog-talkk': 'Incog Talkk',
  'kiosk-vision': 'Kiosk Vision',
  'dept-ai': 'Dept. AI Assistant',
  'hostel-portal': 'Hostel Portal',
};

export const ALLOWED_CATEGORIES = new Set(['All', 'Web', 'AI', 'Mobile', 'Security']);
export const ALLOWED_SECTIONS = new Set(['home', 'projects', 'experience', 'about', 'support', 'contact']);
export const ALLOWED_THEMES = new Set(['light', 'dark', 'toggle']);
export const ALLOWED_COPY_FIELDS = new Set(['email', 'phone']);

const PROJECT_ALIASES = [
  ['owndocs', /\bowndocs?\b/i],
  ['auramusic', /\baura\s?music\b|\bauramuisc\b/i],
  ['campusiq', /\bcampus\s?iq\b|\bsmart\s?campus\b/i],
  ['svcare', /\bsv\s?care\b|\bdiagnostics\b/i],
  ['studenthub', /\bstudent\s?hub\b|\bgensync\b/i],
  ['secure-vault', /\bsecure\s?vault\b/i],
  ['incog-talkk', /\bincog\s?talkk?\b|\blivetalk\b/i],
  ['kiosk-vision', /\bkiosk\s?vision\b/i],
  ['dept-ai', /\bdept\.?\s*ai\b/i],
  ['hostel-portal', /\bhostel\s?portal\b/i],
];

const CATEGORY_ALIASES = [
  ['AI', /\b(ai|ml|machine\s+learning|rag|data\s+science)\b/i],
  ['Mobile', /\b(mobile|android|kotlin|compose|apk)\b/i],
  ['Security', /\b(security|cyber|cybersecurity|encryption|aes)\b/i],
  ['Web', /\b(web|react|next\.?js|frontend|full[\s-]?stack|pwa)\b/i],
];

function sanitizeDraftMessage(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 380);
}

export function validateAgentAction(action) {
  if (!action || typeof action !== 'object' || typeof action.type !== 'string') return null;
  switch (action.type) {
    case 'open_gallery': {
      const id = String(action.projectId || '').toLowerCase().trim();
      return ALLOWED_PROJECT_IDS.has(id) ? { type: 'open_gallery', projectId: id } : null;
    }
    case 'filter_projects': {
      const raw = String(action.category || '').trim();
      const match = [...ALLOWED_CATEGORIES].find((c) => c.toLowerCase() === raw.toLowerCase());
      return match ? { type: 'filter_projects', category: match } : null;
    }
    case 'set_theme': {
      const t = String(action.theme || '').toLowerCase().trim();
      return ALLOWED_THEMES.has(t) ? { type: 'set_theme', theme: t } : null;
    }
    case 'open_paper':
      return { type: 'open_paper' };
    case 'open_modern':
      return { type: 'open_modern' };
    case 'open_resume':
      return { type: 'open_resume' };
    case 'copy_contact': {
      const field = String(action.field || '').toLowerCase().trim();
      return ALLOWED_COPY_FIELDS.has(field) ? { type: 'copy_contact', field } : null;
    }
    case 'draft_contact': {
      const message = sanitizeDraftMessage(action.message);
      return message ? { type: 'draft_contact', message } : null;
    }
    case 'scroll_section': {
      const section = String(action.section || '').toLowerCase().trim();
      return ALLOWED_SECTIONS.has(section) ? { type: 'scroll_section', section } : null;
    }
    default:
      return null;
  }
}

export function parseReplyActionsAndSuggestions(rawText) {
  const normalized = rawText
    .trim()
    .replace(/\s+ACTION\s*:/i, '\nACTION:')
    .replace(/\s+SUGGEST\s*:/i, '\nSUGGEST:');
  const lines = normalized.split('\n');
  let suggestLine = '';
  const agentActions = [];

  for (let i = lines.length - 1; i >= 0; i--) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    if (/^SUGGEST\s*:/i.test(trimmed)) {
      suggestLine = trimmed.replace(/^SUGGEST\s*:/i, '').trim();
      lines.splice(i, 1);
      continue;
    }
    if (/^ACTION\s*:/i.test(trimmed)) {
      const jsonText = trimmed.replace(/^ACTION\s*:/i, '').trim();
      lines.splice(i, 1);
      try {
        const parsed = JSON.parse(jsonText);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of list.slice(0, 2)) {
          const valid = validateAgentAction(item);
          if (valid) agentActions.push(valid);
        }
      } catch {
        // Ignore malformed ACTION line safely.
      }
      continue;
    }
    break;
  }

  const reply = (lines.join('\n').trim() || 'What would you like to explore about Likhith?').replace(
    /\*\*(.*?)\*\*/g,
    '$1'
  );
  const followUps = suggestLine
    ? suggestLine
        .split('|')
        .map((s) => s.trim().replace(/^["'`]+|["'`]+$/g, ''))
        .filter((s) => s.length >= 3 && s.length <= 40)
        .slice(0, 3)
        .map((label) => ({ label, q: label }))
    : [];

  return { reply, followUps, agentActions };
}

export function findMentionedProjects(text) {
  const found = [];
  for (const [id, re] of PROJECT_ALIASES) {
    if (re.test(text)) found.push(id);
  }
  return found;
}

// Fast deterministic detector for clear, unambiguous user commands (works online & offline).
export function detectDirectAgentAction(text) {
  const clean = text.trim();
  const lower = clean.toLowerCase();

  // 1. Theme toggle
  if (/\b(switch|change|turn|set|go|enable)\b.*\bdark\s*(mode|theme)?\b|^dark\s*(mode|theme)$/i.test(clean)) {
    return { type: 'set_theme', theme: 'dark' };
  }
  if (/\b(switch|change|turn|set|go|enable)\b.*\blight\s*(mode|theme)?\b|^light\s*(mode|theme)$/i.test(clean)) {
    return { type: 'set_theme', theme: 'light' };
  }

  // 2. Paperfolio / Modern view switch
  if (/\b(open|switch|show|try|go\s+to|enable)\b.*\bpaper\s*(theme|view|mode|folio)?\b|\bpaperfolio\b/i.test(clean)) {
    return { type: 'open_paper' };
  }
  if (/\b(switch|go\s+back|back)\b.*\bmodern\s*(view|mode|theme)?\b/i.test(clean)) {
    return { type: 'open_modern' };
  }

  // 3. Open resume
  if (/\b(open|view|show|launch|download)\b.*\b(resume|cv|r[eé]sum[eé])\b/i.test(clean)) {
    return { type: 'open_resume' };
  }

  // 4. Copy email / phone
  if (/\bcopy\b.*\b(e-?mail|mail|gmail)\b/i.test(clean)) {
    return { type: 'copy_contact', field: 'email' };
  }
  if (/\bcopy\b.*\b(phone|number|mobile|call)\b/i.test(clean)) {
    return { type: 'copy_contact', field: 'phone' };
  }

  // 5. Draft contact message (never auto-sends!)
  if (/\b(draft|write|compose|prepare)\b.*\b(message|email|mail|note|inquiry)\b/i.test(clean)) {
    const topicMatch = clean.match(/\b(?:for|about|regarding)\s+(.{3,160})$/i);
    const topic = topicMatch ? topicMatch[1].replace(/[.?!]+$/, '').trim() : 'a potential opportunity';
    return {
      type: 'draft_contact',
      message: `Hi Likhith, I'm reaching out regarding ${topic}. I came across your portfolio and would love to connect and discuss further.`,
    };
  }

  // 6. Open project screenshots / gallery
  const mentioned = findMentionedProjects(clean);
  if (
    mentioned.length === 1 &&
    /\b(screenshots?|screens?|gallery|photos?|pics?|images?|preview|show\s+me|open)\b/i.test(clean)
  ) {
    return { type: 'open_gallery', projectId: mentioned[0] };
  }

  // 7. Filter Projects grid (e.g., "show only AI projects", "filter mobile apps", "show all projects")
  if (/\b(show|filter|list|only|display|view)\b.*\b(projects?|apps?|work|builds?)\b/i.test(clean)) {
    if (/\ball\b/i.test(lower)) return { type: 'filter_projects', category: 'All' };
    for (const [category, re] of CATEGORY_ALIASES) {
      if (re.test(clean)) return { type: 'filter_projects', category };
    }
  }

  return null;
}

export function describeAgentAction(action) {
  switch (action.type) {
    case 'open_gallery':
      return `Opened ${PROJECT_LABELS[action.projectId] || action.projectId}`;
    case 'filter_projects':
      return action.category === 'All'
        ? 'Showing all projects'
        : `Filtered Projects → ${action.category}`;
    case 'set_theme':
      return action.theme === 'toggle' ? 'Toggled theme' : `Switched to ${action.theme} mode`;
    case 'open_paper':
      return 'Opened Paperfolio (/paper)';
    case 'open_modern':
      return 'Returned to Modern view';
    case 'open_resume':
      return 'Opened résumé';
    case 'copy_contact':
      return action.field === 'email' ? 'Copied email' : 'Copied phone number';
    case 'draft_contact':
      return 'Drafted message — review & send';
    case 'scroll_section':
      return `Jumped to ${action.section}`;
    default:
      return '';
  }
}
