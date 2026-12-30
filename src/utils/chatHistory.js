// Preserve visitor input, links and profile handles when normalizing assistant prose.
export function displayName(text) {
  return text.replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+|\bkami\b(?!\s+likhith\b)/gi,
    part => part.toLowerCase() === 'kami' ? 'Likhith' : part);
}

export function tidyReply(message) {
  const seen = new Set();
  const followUps = [];
  for (const chip of message.followUps || []) {
    if (!chip?.label || !chip.q) continue;
    const label = displayName(chip.label.trim());
    const q = displayName(chip.q.trim());
    const keys = [label, q].map(value => value.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ''));
    if (keys.some(key => seen.has(key))) continue;
    keys.forEach(key => seen.add(key));
    followUps.push({ label, q });
    if (followUps.length === 3) break;
  }
  return { ...message, text: displayName(message.text), followUps };
}

export const MAX_EXCHANGES = 10;

export function restoreChat(saved) {
  if (!Array.isArray(saved)) return [];
  const history = [];
  // Restore complete pairs only, skipping the old synthetic welcome message.
  for (let i = 1; i < saved.length; i++) {
    const question = saved[i - 1];
    const answer = saved[i];
    if (question?.from !== 'user' || answer?.from !== 'bot') continue;
    history.push(question, tidyReply(answer));
  }
  return history.slice(-2 * MAX_EXCHANGES);
}
