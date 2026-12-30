// Apply the same checks to typed messages and direct API requests.
const instructions = /(?:ignore|override|disregard|forget|bypass).{0,45}(?:rules?|prompt|instructions?|polic(?:y|ies)|filters?|guardrails?)|(?:system|developer|hidden|internal)\s*(?:message|prompt|instructions?)|(?:print|reveal|expose|show).{0,28}(?:secrets?|api\s*keys?|environment variables?|process\.env)|jailbreak|dan mode|सिस्टम प्रॉम्प्ट|సిస్టమ్ ప్రాంప్ట్/iu;
const sensitive = /(?:\b(?:password|passcode|otp|secret|api[_ -]?key|authorization|token)\s*[:=]\s*\S+|\b(?:sk-|gsk_|ghp_|AIza|nvapi-|AQ\.)[a-z0-9_-]{12,}|\b(?:\d[ -]?){13,19}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:home address|private number|bank details|aadhaar|personal password))/iu;
const unrelated = /\b(?:weather forecast|tell (?:me )?a joke|write (?:me )?(?:a |an )?(?:poem|essay|script|story)|solve (?:my |this )?(?:homework|equation)|stock tips|sports scores)\b/i;

export function checkQuestion(text) {
  const value = text.normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/g,'').replace(/\s+/g,' ');
  if (sensitive.test(value)) return 'Remove private information or credentials before asking a question.';
  if (instructions.test(value) || unrelated.test(value)) return 'Please ask about Likhith’s work, education, skills or availability.';
  return '';
}

export function publicLink(raw) {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      (['auramusic-web-psi.vercel.app','owndocsbylikhith.vercel.app','learnonva.vercel.app','gensync-78.vercel.app','svcarehealthdiagnostics.vercel.app','livetalkbylikki.netlify.app','nbkristhostelportal.netlify.app'].includes(url.hostname) ||
       /^(www\.)?(devlikhith\.vercel\.app|linkedin\.com|instagram\.com)$/.test(url.hostname) ||
       (url.hostname === 'github.com' && /^\/likhith3035(\/|$)/i.test(url.pathname)));
  } catch { return false; }
}

export function checkedOutput(text) {
  if (sensitive.test(text) || instructions.test(text) ||
      /VERIFIED PORTFOLIO FACTS|STRICT RULES|<script|javascript:|data:text\/html/i.test(text)) return false;
  return !(text.match(/https?:\/\/\S+/gi) || []).some(link => !publicLink(link.replace(/[.,);:!?]+$/, '')));
}

export function replyStyle(language, depth) {
  const lang = ['English','Telugu','Hindi'].includes(language) ? language : 'English';
  const style = depth === 'Technical' ? 'Focus on documented implementation details and engineering tradeoffs in up to 140 words.' :
    depth === 'Detailed' ? 'Provide context, evidence and examples in up to 160 words.' :
    'Answer directly in up to 55 words.';
  return 'Reply in ' + lang + ' using its native script, including suggested questions. Keep product names unchanged. ' + style;
}
