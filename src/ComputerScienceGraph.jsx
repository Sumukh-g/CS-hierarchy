import { AnimatePresence, motion } from "framer-motion";
import React, { useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { decorateTopic } from './utils/topicUtils';

/**
 * Comprehensive hierarchical taxonomy of Computer Science.
 * Advanced structure covering all major disciplines and sub-disciplines.
 */
const hierarchy = {
  name: "Computer Science",
  children: [
    {
      name: "Theoretical Computer Science",
      children: [
        {
          name: "Algorithms & Data Structures",
          children: [
            { name: "Algorithm Design" },
            { name: "Data Structures" },
            { name: "Graph Algorithms" },
            { name: "String Algorithms" },
            { name: "Computational Geometry" },
            { name: "Sorting & Searching" }
          ]
        },
        {
          name: "Complexity Theory",
          children: [
            { name: "Computational Complexity" },
            { name: "Randomized Complexity" },
            { name: "Parameterized Complexity" }
          ]
        },
        {
          name: "Automata & Formal Languages",
          children: [
            { name: "Automata Theory" },
            { name: "Formal Language Theory" },
            { name: "Computability Theory" }
          ]
        },
        {
          name: "Cryptography & Security",
          children: [
            { name: "Cryptographic Primitives" },
            { name: "Cryptographic Protocols" },
            { name: "Applied Cryptography" }
          ]
        },
        {
          name: "Information Theory",
          children: [
            { name: "Entropy & Coding" },
            { name: "Communication Theory" }
          ]
        },
        {
          name: "Logic & Proof Systems",
          children: [
            { name: "Mathematical Logic" },
            { name: "Proof Theory" }
          ]
        }
      ]
    },
    {
      name: "Computer Systems & Architecture",
      children: [
        {
          name: "Computer Architecture",
          children: [
            { name: "Processor Design" },
            { name: "Memory Systems" },
            { name: "Parallel Architecture" }
          ]
        },
        {
          name: "Operating Systems",
          children: [
            { name: "Process Management" },
            { name: "Memory Management" },
            { name: "File Systems" },
            { name: "I/O Systems" }
          ]
        },
        {
          name: "Distributed Systems",
          children: [
            { name: "Distributed Algorithms" },
            { name: "Distributed Computing" },
            { name: "Cloud Computing" }
          ]
        },
        {
          name: "Computer Networks",
          children: [
            { name: "Network Protocols" },
            { name: "Network Architecture" },
            { name: "Network Performance" }
          ]
        },
        {
          name: "Embedded Systems",
          children: [
            { name: "Real-Time Systems" },
            { name: "IoT & Cyber-Physical Systems" }
          ]
        }
      ]
    },
    {
      name: "Software Engineering",
      children: [
        {
          name: "Programming Languages",
          children: [
            { name: "Language Design" },
            { name: "Compilers & Interpreters" },
            { name: "Language Features" }
          ]
        },
        {
          name: "Software Design & Architecture",
          children: [
            { name: "Design Patterns" },
            { name: "Software Architecture" },
            { name: "Model-Driven Development" }
          ]
        },
        {
          name: "Software Development Process",
          children: [
            { name: "Development Methodologies" },
            { name: "Requirements Engineering" },
            { name: "Software Testing" }
          ]
        },
        {
          name: "Software Quality & Maintenance",
          children: [
            { name: "Code Quality" },
            { name: "Software Maintenance" }
          ]
        }
      ]
    },
    {
      name: "Artificial Intelligence & Machine Learning",
      children: [
        {
          name: "Machine Learning",
          children: [
            { name: "Supervised Learning" },
            { name: "Unsupervised Learning" },
            { name: "Reinforcement Learning" },
            { name: "Deep Learning" }
          ]
        },
        {
          name: "Natural Language Processing",
          children: [
            { name: "Text Processing" },
            { name: "Language Understanding" },
            { name: "Language Generation" }
          ]
        },
        {
          name: "Computer Vision",
          children: [
            { name: "Image Processing" },
            { name: "Object Recognition" },
            { name: "3D Vision" }
          ]
        },
        {
          name: "Robotics & Control",
          children: [
            { name: "Robot Control" },
            { name: "Autonomous Systems" }
          ]
        },
        {
          name: "Knowledge Representation & Reasoning",
          children: [
            { name: "Knowledge Representation" },
            { name: "Automated Reasoning" }
          ]
        }
      ]
    },
    {
      name: "Data Science & Management",
      children: [
        {
          name: "Database Systems",
          children: [
            { name: "Relational Databases" },
            { name: "NoSQL Databases" },
            { name: "Distributed Databases" }
          ]
        },
        {
          name: "Data Mining & Analytics",
          children: [
            { name: "Data Mining" },
            { name: "Big Data Analytics" },
            { name: "Business Intelligence" }
          ]
        },
        {
          name: "Data Visualization",
          children: [
            { name: "Visualization Techniques" },
            { name: "Interactive Visualization" }
          ]
        }
      ]
    },
    {
      name: "Human-Computer Interaction",
      children: [
        {
          name: "User Interface Design",
          children: [
            { name: "UI/UX Design" },
            { name: "Accessibility" }
          ]
        },
        {
          name: "Interaction Technologies",
          children: [
            { name: "Input Devices" },
            { name: "Virtual & Augmented Reality" }
          ]
        }
      ]
    },
    {
      name: "Graphics & Visualization",
      children: [
        {
          name: "Computer Graphics",
          children: [
            { name: "Rendering" },
            { name: "Modeling & Animation" },
            { name: "Graphics Programming" }
          ]
        },
        {
          name: "Scientific Visualization",
          children: [
            { name: "Visualization Techniques" }
          ]
        }
      ]
    },
    {
      name: "Computational Science",
      children: [
        {
          name: "Numerical Methods",
          children: [
            { name: "Numerical Analysis" },
            { name: "High-Performance Computing" }
          ]
        },
        {
          name: "Computational Biology",
          children: [
            { name: "Bioinformatics" },
            { name: "Systems Biology" }
          ]
        }
      ]
    },
    {
      name: "Cybersecurity & Privacy",
      children: [
        {
          name: "Network Security",
          children: [
            { name: "Security Protocols" },
            { name: "Network Defense" }
          ]
        },
        {
          name: "Application Security",
          children: [
            { name: "Software Security" },
            { name: "Web Security" }
          ]
        },
        {
          name: "Privacy & Ethics",
          children: [
            { name: "Privacy Technologies" },
            { name: "AI Ethics" }
          ]
        }
      ]
    }
  ]
};

/**
 * Utility to flatten the tree into nodes + hierarchical links.
 * Also returns a map from name → id for quick look‑ups.
 */
function flattenHierarchy(root) {
  const nodes = [];
  const links = [];
  const nameToId = new Map();
  let id = 0;
  const traverse = (node, parentId = null, depth = 0, group = null) => {
    const thisId = id++;
    nodes.push({ id: thisId, name: node.name, depth, group: group ?? node.name });
    nameToId.set(node.name, thisId);

    if (parentId !== null) links.push({ source: parentId, target: thisId, isCross: false });
    if (node.children) {
      node.children.forEach((child) => traverse(child, thisId, depth + 1, group ?? node.name));
    }
  };
  traverse(root);
  return { nodes, links, nameToId };
}

/**
 * Manually declared cross‑disciplinary edges (not parent‑child) — demonstrate linkage.
 */
const crossEdges = [
  ["Cryptography & Security", "Cybersecurity & Privacy"],
  ["Data Visualization", "Graphics & Visualization"],
  ["Computer Networks", "Distributed Systems"],
  ["Operating Systems", "Computer Architecture"],
  ["Machine Learning", "AI Ethics"],
  ["Database Systems", "Data Mining & Analytics"],
  ["Computer Vision", "Graphics & Visualization"],
  ["Robotics & Control", "Embedded Systems"]
];

const { nodes: baseNodes, links: baseLinks, nameToId } = flattenHierarchy(hierarchy);
const extraLinks = crossEdges
  .filter(([a, b]) => nameToId.has(a) && nameToId.has(b))
  .map(([a, b]) => ({ source: nameToId.get(a), target: nameToId.get(b), isCross: true }));

const graphData = { nodes: baseNodes, links: [...baseLinks, ...extraLinks] };

/**
 * Utility colours by top‑level group (Theory, Systems, etc.)
 */
const palette = [
  "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd",
  "#8c564b", "#e377c2", "#7f7f7f", "#bcbd22", "#17becf"
];
const groupColor = (groupName) => {
  const idx = Array.from(new Set(baseNodes.map((n) => n.group))).indexOf(groupName);
  return palette[idx % palette.length];
};

export default function ComputerScienceGraph() {
  const fgRef = useRef();
  const [highlightNode, setHighlightNode] = useState(null);
  const [search, setSearch] = useState("");

  // Zoom to fit when mounted
  const handleEngineStop = () => {
    fgRef.current.zoomToFit(400, 50);
  };

  // Search match (partial)
  const matchedNode = useMemo(
    () => graphData.nodes.find((n) => n.name.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  // Scroll to search match
  const handleSearch = () => {
    if (matchedNode) {
      setHighlightNode(matchedNode);
      fgRef.current.centerAt(matchedNode.x, matchedNode.y, 1000);
      fgRef.current.zoom(4, 1000);
    }
  };

  // Node styling with better visibility
  const paintNode = (node, ctx, globalScale) => {
    const label = node.name;
    const fontSize = Math.max(10, 16 / globalScale);
    ctx.font = `bold ${fontSize}px sans-serif`;
    const textWidth = ctx.measureText(label).width;
    const padding = 8;
    const radius = textWidth / 2 + padding;

    // Draw node background
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
    ctx.fillStyle = groupColor(node.group);
    ctx.fill();

    // Draw border for better visibility
    ctx.lineWidth = 2 / globalScale;
    ctx.strokeStyle = "#333";
    ctx.stroke();

    // Highlight selected node
    if (node === highlightNode) {
      ctx.lineWidth = 4 / globalScale;
      ctx.strokeStyle = "#000";
      ctx.stroke();
    }

    // Draw text
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "white";
    ctx.fillText(label, node.x, node.y);
  };

  const decoration = highlightNode ? decorateTopic({ name: highlightNode.name }, highlightNode.depth) : null;

  return (
    <div className="relative w-full h-[90vh] bg-gray-50">
      {/* Search bar */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <input
          type="text"
          className="px-3 py-2 border rounded-lg w-64 shadow-sm"
          placeholder="Search a topic…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          onClick={handleSearch}
        >
          Search
        </button>
      </div>

      {/* Legend */}
      <div className="absolute top-4 right-4 z-10 bg-white p-4 rounded-lg shadow-lg">
        <h3 className="font-semibold mb-2">Legend</h3>
        <div className="text-sm space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-400 rounded"></div>
            <span>Hierarchical Links</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span>Cross-Disciplinary Links</span>
          </div>
        </div>
      </div>

      {/* ForceGraph with better spacing */}
      <ForceGraph2D
        ref={fgRef}
        graphData={graphData}
        nodeCanvasObject={paintNode}
        linkColor={(link) => (link.isCross ? "#ff0066" : "#999999")}
        linkWidth={(link) => (link.isCross ? 2 : 1)}
        onNodeClick={(node) => setHighlightNode(node)}
        onBackgroundClick={() => setHighlightNode(null)}
        cooldownTime={1000}
        onEngineStop={handleEngineStop}
        nodeRelSize={15}
        linkDistance={200}
        linkCurvature={0.3}
        d3Force="charge"
        d3ForceStrength={-800}
      />

      {/* Detail card */}
      <AnimatePresence>
        {highlightNode && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="absolute bottom-4 right-4 max-w-sm"
          >
            <div className="rounded-2xl shadow-lg bg-white p-6">
              <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <span>{highlightNode.name}</span>
                {decoration?.isAdvanced && (
                  <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded">Advanced</span>
                )}
              </h2>
              <div className="space-y-2 text-sm text-gray-700">
                <p><strong>Depth:</strong> {highlightNode.depth}</p>
                <p><strong>Group:</strong> {highlightNode.group}</p>
                <p><strong>Node ID:</strong> {highlightNode.id}</p>
              </div>
              {decoration?.url && (
                <a href={decoration.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-blue-600 underline text-sm">
                  Open reference ↗
                </a>
              )}
              <p className="mt-4 text-gray-600 text-sm">
                Click on other nodes to explore the Computer Science hierarchy. 
                Use the search bar to find specific topics quickly.
              </p>
              <button
                className="mt-4 text-blue-600 hover:underline text-sm"
                onClick={() => setHighlightNode(null)}
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 