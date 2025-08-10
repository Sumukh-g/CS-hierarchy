import { motion } from 'framer-motion';
import React, { useMemo, useState } from 'react';
import { csHierarchy } from './data/csHierarchy';
import { expandSeedsWithSuggestions } from './services/topicEnrichment';
import { decorateTopic } from './utils/topicUtils';

// Generate network data from hierarchy
function generateNetworkData(hierarchy) {
  const nodes = [];
  const links = [];
  let nodeId = 0;
  
  // Helper function to flatten hierarchy
  function flattenHierarchy(data, parentId = null, depth = 0) {
    const currentId = nodeId++;
    const decoration = decorateTopic({ name: data.name, description: data.description }, depth);
    nodes.push({
      id: currentId,
      name: data.name,
      description: data.description,
      depth,
      category: parentId === null ? 'Root' : nodes.find(n => n.id === parentId)?.name,
      url: decoration.url,
      isAdvanced: decoration.isAdvanced
    });
    
    if (parentId !== null) {
      links.push({
        source: parentId,
        target: currentId,
        type: 'hierarchy'
      });
    }
    
    if (data.children) {
      data.children.forEach(child => {
        flattenHierarchy(child, currentId, depth + 1);
      });
    }
    
    return currentId;
  }
  
  flattenHierarchy(hierarchy);
  
  // Add some cross-disciplinary links
  const crossLinks = [
    ['Algorithms', 'Machine Learning'],
    ['Cryptography', 'Security & Privacy'],
    ['Computer Networks', 'Distributed Systems'],
    ['Operating Systems', 'Computer Architecture'],
    ['Data Visualization', 'Graphics & Visualization'],
    ['Front-End Development', 'User Interface Design'],
    ['Back-End Development', 'Database Management'],
    ['Machine Learning', 'Data Mining'],
    ['Computer Vision', 'Graphics & Visualization'],
    ['Natural Language Processing', 'Machine Learning']
  ];
  
  crossLinks.forEach(([sourceName, targetName]) => {
    const sourceNode = nodes.find(n => n.name === sourceName);
    const targetNode = nodes.find(n => n.name === targetName);
    
    if (sourceNode && targetNode) {
      links.push({
        source: sourceNode.id,
        target: targetNode.id,
        type: 'cross'
      });
    }
  });
  
  return { nodes, links };
}

// Color palette for different categories
const colors = {
  'Root': '#1f77b4',
  'Theory': '#ff7f0e',
  'Systems': '#2ca02c',
  'Software Engineering': '#d62728',
  'Artificial Intelligence': '#9467bd',
  'Data Management': '#8c564b',
  'Security & Privacy': '#e377c2',
  'Human-Computer Interaction': '#7f7f7f',
  'Graphics & Visualization': '#bcbd22',
  'Computational Science': '#17becf',
  'Quantum Computing': '#ff9896',
  'Bioinformatics': '#98df8a',
  'Ethics & Society': '#dbb6d8',
  'External': '#404040'
};

export default function ComputerScienceNetwork() {
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEnriching, setIsEnriching] = useState(false);
  const [dynamicNodes, setDynamicNodes] = useState([]);
  const [dynamicLinks, setDynamicLinks] = useState([]);
  const [depth, setDepth] = useState(2);
  const [maxPerSeed, setMaxPerSeed] = useState(20);
  
  const networkData = useMemo(() => generateNetworkData(csHierarchy), []);

  // Calculate circular layout
  const centerX = 0;
  const centerY = 0;
  const totalNodes = networkData.nodes.length + dynamicNodes.length;
  const radius = Math.max(200, Math.min(450, 120 + Math.sqrt(totalNodes) * 12));
  
  const allNodes = [...networkData.nodes, ...dynamicNodes];
  const allLinks = [...networkData.links, ...dynamicLinks];

  allNodes.forEach((node, index) => {
    const angle = (index / allNodes.length) * 2 * Math.PI;
    node.x = centerX + radius * Math.cos(angle);
    node.y = centerY + radius * Math.sin(angle);
    node.radius = 12 + (node.depth * 3);
  });

  // Compute bounds and use viewBox so the whole layout is visible
  const padding = 60;
  const minX = Math.min(...allNodes.map(n => n.x - n.radius)) - padding;
  const maxX = Math.max(...allNodes.map(n => n.x + n.radius)) + padding;
  const minY = Math.min(...allNodes.map(n => n.y - n.radius)) - padding;
  const maxY = Math.max(...allNodes.map(n => n.y + n.radius)) + padding;
  const viewBox = `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;

  const dedupeByName = new Set(allNodes.map(n => n.name));
  const nameToId = new Map(allNodes.map(n => [n.name, n.id]));

  const handleEnrich = async (recursive = false) => {
    if (isEnriching) return;
    setIsEnriching(true);
    try {
      let seedNames = searchTerm.trim()
        ? [searchTerm.trim()]
        : csHierarchy.children?.map(c => c.name).slice(0, 8) || [];

      const newNodes = [];
      const newLinks = [];

      const addSuggestion = (seed, suggestion) => {
        if (dedupeByName.has(suggestion)) return;
        const dec = decorateTopic({ name: suggestion }, 2);
        const id = networkData.nodes.length + dynamicNodes.length + newNodes.length + 1;
        newNodes.push({
          id,
          name: suggestion,
          description: '',
          depth: 2,
          category: 'External',
          url: dec.url,
          isAdvanced: dec.isAdvanced
        });
        const sourceId = nameToId.get(seed);
        if (sourceId) {
          newLinks.push({ source: sourceId, target: id, type: 'cross' });
        }
        dedupeByName.add(suggestion);
        nameToId.set(suggestion, id);
      };

      if (!recursive) {
        // one-hop enrichment
        const expanded = await expandSeedsWithSuggestions(seedNames, maxPerSeed);
        expanded.forEach(({ seed, suggestion }) => addSuggestion(seed, suggestion));
      } else {
        // recursive enrichment up to selected depth
        let frontier = seedNames;
        for (let d = 0; d < depth; d++) {
          const expanded = await expandSeedsWithSuggestions(frontier, maxPerSeed);
          const nextFrontier = [];
          expanded.forEach(({ seed, suggestion }) => {
            const beforeCount = dedupeByName.size;
            addSuggestion(seed, suggestion);
            if (dedupeByName.size > beforeCount) {
              nextFrontier.push(suggestion);
            }
          });
          frontier = nextFrontier.slice(0, 50); // cap frontier size to avoid explosion
        }
      }

      setDynamicNodes(prev => [...prev, ...newNodes]);
      setDynamicLinks(prev => [...prev, ...newLinks]);
    } finally {
      setIsEnriching(false);
    }
  };

  const filteredNodeIds = new Set(
    allNodes
      .filter(n => !searchTerm || n.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .map(n => n.id)
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Computer Science Hierarchy - Network Graph
          </h1>
          <p className="text-gray-600">
            Interactive network visualization with cross-disciplinary connections
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Controls */}
          <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search or enter a topic to enrich (e.g., Transformer, Homomorphic Encryption)"
              className="border rounded px-3 py-2 w-full md:w-1/2"
            />
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-700">Depth</label>
              <select value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="border rounded px-2 py-1">
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
              <label className="text-sm text-gray-700">Max/seed</label>
              <input type="number" min={5} max={100} value={maxPerSeed} onChange={(e) => setMaxPerSeed(Number(e.target.value))} className="w-20 border rounded px-2 py-1" />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEnrich(false)}
                disabled={isEnriching}
                className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
              >
                {isEnriching ? 'Enriching…' : 'Enrich (1-hop)'}
              </button>
              <button
                onClick={() => handleEnrich(true)}
                disabled={isEnriching}
                className="bg-purple-600 text-white px-4 py-2 rounded disabled:opacity-50"
              >
                {isEnriching ? 'Enriching…' : `Recursive (${depth})`}
              </button>
            </div>
          </div>

          <div className="relative overflow-auto" style={{ height: '70vh' }}>
            <svg className="w-full h-full" viewBox={viewBox} preserveAspectRatio="xMidYMid meet">
              {/* Links */}
              {allLinks
                .filter(l => filteredNodeIds.has(l.source) && filteredNodeIds.has(l.target))
                .map((link, index) => {
                  const source = allNodes.find(n => n.id === link.source);
                  const target = allNodes.find(n => n.id === link.target);
                  
                  if (!source || !target) return null;
                  
                  return (
                    <motion.line
                      key={`link-${index}`}
                      x1={source.x}
                      y1={source.y}
                      x2={target.x}
                      y2={target.y}
                      stroke={link.type === 'cross' ? '#ff6b6b' : '#ddd'}
                      strokeWidth={link.type === 'cross' ? 2 : 1}
                      strokeDasharray={link.type === 'cross' ? '5,5' : 'none'}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1, delay: index * 0.005 }}
                    />
                  );
              })}
              
              {/* Nodes */}
              {allNodes
                .filter(n => filteredNodeIds.has(n.id))
                .map((node) => (
                <motion.g
                  key={node.id}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: node.depth * 0.05 }}
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => setSelectedNode(node)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.radius}
                    fill={colors[node.category] || (node.isAdvanced ? '#222' : '#999')}
                    stroke={hoveredNode?.id === node.id ? '#000' : '#fff'}
                    strokeWidth={hoveredNode?.id === node.id ? 3 : 2}
                  />
                  
                  {/* Node label */}
                  <text
                    x={node.x}
                    y={node.y + node.radius + 12}
                    textAnchor="middle"
                    fill="#333"
                    fontSize="9"
                    fontWeight="500"
                  >
                    {node.name}
                    {node.isAdvanced ? ' • Advanced' : ''}
                  </text>
                </motion.g>
              ))}
            </svg>
          </div>
          
          {/* Tooltip */}
          {hoveredNode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bg-gray-900 text-white p-3 rounded-lg shadow-lg text-sm max-w-xs"
              style={{
                left: (hoveredNode.x - minX) / (maxX - minX) * 100 + '%',
                top: (hoveredNode.y - minY) / (maxY - minY) * 100 + '%',
                transform: 'translate(20px, -20px)'
              }}
            >
              <div className="font-semibold mb-1 flex items-center gap-2">
                <span>{hoveredNode.name}</span>
                {hoveredNode.isAdvanced && (
                  <span className="text-xs bg-red-500 px-2 py-0.5 rounded">Advanced</span>
                )}
              </div>
              <div className="text-gray-300 text-xs mb-1">
                Category: {hoveredNode.category}
              </div>
              <div className="text-gray-300 text-xs mb-1">
                Depth: {hoveredNode.depth}
              </div>
              {hoveredNode.url && (
                <a
                  href={hoveredNode.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-300 underline text-xs mb-1 inline-block"
                >
                  Learn more ↗
                </a>
              )}
              <div className="text-gray-300 text-xs">
                {hoveredNode.description}
              </div>
            </motion.div>
          )}
        </div>
        
        {/* Selected Node Details */}
        {selectedNode && (
          <div className="mt-6 bg-white p-4 rounded-lg shadow">
            <h3 className="font-semibold text-gray-900 mb-2">Selected Node</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Name</div>
                <div className="font-medium flex items-center gap-2">
                  <span>{selectedNode.name}</span>
                  {selectedNode.isAdvanced && (
                    <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded">Advanced</span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Category</div>
                <div className="font-medium">{selectedNode.category}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Depth</div>
                <div className="font-medium">{selectedNode.depth}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Description</div>
                <div className="font-medium">{selectedNode.description}</div>
              </div>
              {selectedNode.url && (
                <div className="md:col-span-2">
                  <a
                    href={selectedNode.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline text-sm"
                  >
                    Open reference ↗
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-semibold text-gray-900 mb-2">Statistics</h3>
            <div className="text-sm text-gray-600">
              <div>Total Nodes: {allNodes.length}</div>
              <div>Total Links: {allLinks.length}</div>
              <div>Hierarchy Links: {allLinks.filter(l => l.type === 'hierarchy').length}</div>
              <div>Cross Links: {allLinks.filter(l => l.type === 'cross').length}</div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-semibold text-gray-900 mb-2">Legend</h3>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <div className="w-4 h-4 rounded mr-2 bg-gray-300"></div>
                <span>Hierarchy Links</span>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-4 h-4 rounded mr-2 bg-red-400"></div>
                <span>Cross-disciplinary Links</span>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-4 h-4 rounded mr-2 bg-black"></div>
                <span>Advanced Topic Node</span>
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Node size indicates hierarchy depth
              </div>
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-semibold text-gray-900 mb-2">Instructions</h3>
            <div className="text-sm text-gray-600">
              <div>• Hover over nodes to see details</div>
              <div>• Click nodes to select them</div>
              <div>• Use search to filter or to enrich with new topics</div>
              <div>• Enrichment pulls related CS/AI topics and can run recursively</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 