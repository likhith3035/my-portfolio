const normalize = value => value.toLowerCase().normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();

// Match one missing, extra, substituted or transposed character.
function near(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) [a, b] = [b, a];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function searchItems(items, query) {
  const phrase = normalize(query);
  if (!phrase) return items;
  const compact = phrase.replaceAll(' ', '');
  const terms = phrase.split(' ');
  return items.map(item => {
    const name = normalize(item.title);
    const key = name.replaceAll(' ', '');
    const words = normalize([item.group, item.detail, item.tags].join(' ')).split(' ');
    const title = name.split(' ');
    let score = key === compact ? 1000 : key.startsWith(compact) ? 500 : near(compact, key) ? 300 : 0;
    if (!score) {
      for (const part of terms) {
        const points = title.includes(part) ? 90 : name.includes(part) ? 65 :
          words.includes(part) ? 50 : words.some(w => w.startsWith(part)) ? 30 :
          title.some(w => near(part, w)) ? 25 : words.some(w => near(part, w)) ? 10 : 0;
        if (!points) return null;
        score += points;
      }
    }
    return { item, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map(hit => hit.item);
}
