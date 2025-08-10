export function generateTopicUrl(topicName) {
  if (!topicName || typeof topicName !== 'string') return null;
  const slug = topicName.trim().replace(/\s+/g, '_');
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`;
}

export function inferIsAdvanced({ name, depth = 0, description = '' }) {
  const text = `${name} ${description}`.toLowerCase();
  const advancedKeywords = [
    'advanced',
    'quantum',
    'theorem',
    'complexity',
    'distributed',
    'topology',
    'optimization',
    'automata',
    'formal',
    'proof',
    'cryptography',
    'compiler',
    'kernel',
    'parallel',
    'concurrency',
    'differential',
    'stochastic',
    'bayesian',
    'reinforcement',
    'deep learning',
    'neural',
    'systems',
    'architecture',
    'algorithmic',
    'statistical',
    'graph theory',
    'computational geometry',
    'homomorphic',
    'zero-knowledge'
  ];

  const keywordHit = advancedKeywords.some((k) => text.includes(k));
  const deepInTree = depth >= 3; // heuristic by depth
  return keywordHit || deepInTree;
}

export function decorateTopic(nodeLike, depth = 0) {
  const { name, description } = nodeLike;
  const url = generateTopicUrl(name);
  const isAdvanced = inferIsAdvanced({ name, depth, description });
  return { url, isAdvanced };
} 