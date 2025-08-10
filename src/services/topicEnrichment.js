const WIKI_API = 'https://en.wikipedia.org/w/api.php';

function buildWikiUrl(title) {
  const params = new URLSearchParams({
    action: 'query',
    prop: 'extracts|links|categories|info',
    exintro: '1',
    explaintext: '1',
    pllimit: 'max',
    cllimit: 'max',
    inprop: 'url',
    format: 'json',
    origin: '*',
    redirects: '1',
    titles: title
  });
  return `${WIKI_API}?${params.toString()}`;
}

const CS_KEYWORDS = [
  'computer', 'computing', 'algorithm', 'data', 'database', 'program', 'programming',
  'software', 'hardware', 'network', 'security', 'cryptograph', 'compiler', 'type',
  'operating system', 'distributed', 'parallel', 'concurrent', 'web', 'cloud', 'devops',
  'machine learning', 'deep learning', 'neural', 'ai', 'artificial intelligence',
  'natural language', 'nlp', 'vision', 'robot', 'hci', 'graphics', 'visualization',
  'information theory', 'automata', 'formal', 'complexity', 'theorem', 'proof'
];

function looksLikeCSTopic(title) {
  const t = title.toLowerCase();
  return CS_KEYWORDS.some(k => t.includes(k));
}

export async function enrichTopicFromWikipedia(topicName) {
  try {
    const res = await fetch(buildWikiUrl(topicName));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const pages = json?.query?.pages || {};
    const page = Object.values(pages)[0];
    if (!page || page.missing) return null;

    const description = page.extract?.split('\n')[0] || '';
    const url = page.fullurl || null;
    const links = (page.links || [])
      .map((l) => l.title)
      .filter((t) => !!t && /^[A-Za-z0-9 _()\-]+$/.test(t))
      .slice(0, 200);

    const filtered = links.filter(looksLikeCSTopic).slice(0, 100);

    return {
      name: page.title,
      description,
      url,
      suggestions: filtered
    };
  } catch (e) {
    console.error('Wikipedia enrichment failed:', e);
    return null;
  }
}

export async function batchEnrichTopics(topicNames) {
  const unique = Array.from(new Set(topicNames)).slice(0, 20);
  const results = await Promise.all(unique.map(enrichTopicFromWikipedia));
  return results.filter(Boolean);
}

export async function expandSeedsWithSuggestions(seeds, maxPerSeed = 20) {
  const enriched = await batchEnrichTopics(seeds);
  const out = [];
  for (const item of enriched) {
    const picks = item.suggestions.slice(0, maxPerSeed);
    picks.forEach((s) => out.push({ seed: item.name, suggestion: s }));
  }
  return out;
} 