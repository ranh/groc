const SPLIT_RE = /\band\b|\balso\b|\bplus\b|\bwith\b|,/gi;
const FILLER_RE = /^(?:a|an|the|some|any)\s+/i;

export function splitIntoItems(text) {
  return text
    .split(SPLIT_RE)
    .map(t => t.trim().replace(FILLER_RE, '').trim())
    .filter(t => t.length > 0);
}
