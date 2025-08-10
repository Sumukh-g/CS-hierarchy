import React, { useMemo, useState } from 'react';
import Chatbot from './components/Chatbot';
import { csHierarchy } from './data/csHierarchy';
import { decorateTopic } from './utils/topicUtils';

// Build vertical layered nodes from the hierarchy (root → L1 → L2)
function buildVerticalLayers(h, maxPerParent = 12) {
  const layers = [];
  // root
  layers[0] = [{ name: h.name, description: h.description }];
  // level 1
  layers[1] = (h.children || []).map((c) => ({ name: c.name, description: c.description }));
  // level 2 (collect children from each L1 up to cap per parent)
  layers[2] = [];
  (h.children || []).forEach((c) => {
    (c.children || []).slice(0, maxPerParent).forEach((g) => {
      layers[2].push({ name: g.name, description: g.description, parent: c.name });
    });
  });
  return layers;
}

export default function ComputerScienceSankey() {
  const [showChatbot, setShowChatbot] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [search, setSearch] = useState('');

  // Build nodes/links for a vertical Sankey-like diagram
  const { nodes, links, height, width } = useMemo(() => {
    const colWidth = 280; // width per column
    const colGap = 180;   // gap between columns
    const rowGap = 18;    // vertical spacing between nodes
    const nodeH = 26;     // node rect height

    const layers = buildVerticalLayers(csHierarchy, 18); // deeper sampling

    const nodes = [];
    const links = [];

    // Compute x positions for columns
    const xOf = (col) => 40 + col * (colWidth + colGap);

    // Place nodes column by column with vertical stacking
    layers.forEach((layer, col) => {
      let y = 40;
      layer.forEach((item, idx) => {
        const deco = decorateTopic({ name: item.name, description: item.description }, col);
        const id = nodes.length;
        nodes.push({
          id,
          name: item.name,
          description: item.description || '',
          x: xOf(col),
          y,
          width: colWidth,
          height: nodeH,
          url: deco.url,
          isAdvanced: deco.isAdvanced,
          parent: item.parent
        });
        y += nodeH + rowGap;
      });
    });

    // Link root → L1
    const rootId = 0;
    nodes.forEach((n) => {
      if (n.x === xOf(1)) links.push({ source: rootId, target: n.id });
    });

    // Link L1 → L2 based on parent match
    nodes.forEach((n) => {
      if (n.x === xOf(2) && n.parent) {
        const parent = nodes.find((p) => p.name === n.parent && p.x === xOf(1));
        if (parent) links.push({ source: parent.id, target: n.id });
      }
    });

    // Compute canvas size
    const height = Math.max(
      ...[0, 1, 2].map((col) => {
        const colNodes = nodes.filter((n) => n.x === xOf(col));
        if (colNodes.length === 0) return 0;
        const last = colNodes[colNodes.length - 1];
        return last.y + nodeH + 40;
      })
    );
    const width = xOf(2) + colWidth + 40;

    return { nodes, links, height, width };
  }, []);

  const matches = (n) => !search || n.name.toLowerCase().includes(search.toLowerCase());

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Chatbot */}
      <Chatbot isVisible={showChatbot} onClose={() => setShowChatbot(false)} />
      
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Computer Science Hierarchy - Vertical Sankey
          </h1>
          <p className="text-gray-600">
            Top-to-bottom layered flow: Root → Major Areas → Subareas
          </p>
        </div>
        
        {/* Controls */}
        <div className="flex gap-3 mb-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics..."
            className="border rounded px-3 py-2"
          />
          <button
            onClick={() => setShowChatbot(!showChatbot)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {showChatbot ? 'Hide' : 'Show'} Chatbot
          </button>
        </div>
        
        {/* Vertical Sankey SVG */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="border border-gray-200 rounded-lg relative overflow-auto" style={{ maxHeight: '75vh' }}>
            <svg width={width} height={height} style={{ minWidth: width, minHeight: height }}>
              {/* Links as curved paths */}
              {links.map((link, i) => {
                const s = nodes.find((n) => n.id === link.source);
                const t = nodes.find((n) => n.id === link.target);
                if (!s || !t) return null;
                const x1 = s.x + s.width;
                const y1 = s.y + s.height / 2;
                const x2 = t.x;
                const y2 = t.y + t.height / 2;
                const mx = (x1 + x2) / 2;
                const path = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
                const strong = matches(s) && matches(t);
                return (
                  <path key={i} d={path} stroke={strong ? '#bbb' : '#e5e7eb'} strokeWidth={strong ? 3 : 1} fill="none" />
                );
              })}

              {/* Nodes */}
              {nodes.map((node) => (
                <g key={node.id}
                   onMouseEnter={() => setHovered(node)}
                   onMouseLeave={() => setHovered(null)}
                   opacity={matches(node) ? 1 : 0.25}
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.width}
                    height={node.height}
                    rx={6}
                    fill={node.isAdvanced ? '#111827' : '#1f77b4'}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                  <text
                    x={node.x + 10}
                    y={node.y + node.height / 2 + 4}
                    textAnchor="start"
                    fill="white"
                    fontSize="12"
                    fontWeight="500"
                  >
                    {node.name}
                  </text>
                </g>
              ))}
            </svg>

            {/* Tooltip */}
            {hovered && (
              <div
                className="absolute bg-gray-900 text-white p-3 rounded-lg shadow-lg text-sm"
                style={{ left: hovered.x + hovered.width + 10, top: hovered.y - 10 }}
              >
                <div className="font-semibold mb-1 flex items-center gap-2">
                  <span>{hovered.name}</span>
                  {hovered.isAdvanced && (
                    <span className="text-xs bg-red-500 px-2 py-0.5 rounded">Advanced</span>
                  )}
                </div>
                {hovered.url && (
                  <a href={hovered.url} target="_blank" rel="noreferrer" className="text-blue-300 underline text-xs mb-1 inline-block">Learn more ↗</a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-6 bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-gray-900 mb-2">Diagram Statistics</h3>
          <div className="text-sm text-gray-600">
            <div>Total Nodes: {nodes.length}</div>
            <div>Total Links: {links.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
} 