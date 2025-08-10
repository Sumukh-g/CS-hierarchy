import { motion } from 'framer-motion';
import React, { useMemo, useState } from 'react';
import { csHierarchy } from './data/csHierarchy';
import { decorateTopic } from './utils/topicUtils';

// Color palette for different levels
const colors = [
  "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd",
  "#8c564b", "#e377c2", "#7f7f7f", "#bcbd22", "#17becf"
];

function TreeNode({ node, depth = 0, isExpanded = true, onToggle, onHover }) {
  const hasChildren = node.children && node.children.length > 0;
  const [isOpen, setIsOpen] = useState(depth < 2); // Auto-expand first 2 levels

  const handleToggle = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
      if (onToggle) onToggle(node);
    }
  };

  return (
    <div className="tree-node">
      <motion.div
        className={`flex items-center p-2 rounded cursor-pointer hover:bg-gray-100 transition-colors ${
          hasChildren ? 'font-semibold' : 'font-normal'
        }`}
        style={{ 
          marginLeft: `${depth * 24}px`,
          borderLeft: `3px solid ${colors[depth % colors.length]}`
        }}
        onClick={handleToggle}
        onMouseEnter={() => onHover && onHover(node)}
        onMouseLeave={() => onHover && onHover(null)}
        whileHover={{ x: 4 }}
      >
        {hasChildren && (
          <motion.div
            className="mr-2 w-4 h-4 flex items-center justify-center"
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
            </svg>
          </motion.div>
        )}
        {!hasChildren && <div className="mr-6 w-4 h-4"></div>}
        
        <div className="flex-1">
          <div className="text-gray-900 flex items-center gap-2">
            <span>{node.name}</span>
            {node.isAdvanced && (
              <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded">Advanced</span>
            )}
            {node.url && (
              <a href={node.url} target="_blank" rel="noreferrer" className="text-[10px] underline">Link ↗</a>
            )}
          </div>
          {node.description && (
            <div className="text-xs text-gray-500 mt-1">{node.description}</div>
          )}
        </div>
        
        {hasChildren && (
          <div className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
            {node.children.length} subcategories
          </div>
        )}
      </motion.div>
      
      {/* AnimatePresence is removed as per the new_code, as the tree structure is now imported directly. */}
      {hasChildren && isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          {node.children.map((child, index) => (
            <TreeNode
              key={child.name}
              node={child}
              depth={depth + 1}
              onToggle={onToggle}
              onHover={onHover}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default function ComputerScienceTree() {
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [search, setSearch] = useState('');

  // decorate the entire hierarchy lazily during render via helper
  const decoratedHierarchy = useMemo(() => {
    const decorate = (node, depth = 0) => {
      const { url, isAdvanced } = decorateTopic({ name: node.name, description: node.description }, depth);
      return {
        ...node,
        url,
        isAdvanced,
        children: node.children ? node.children.map((c) => decorate(c, depth + 1)) : []
      };
    };
    return decorate(csHierarchy);
  }, []);

  // flatten for search
  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const results = [];
    const walk = (node, path = []) => {
      const currentPath = [...path, node.name];
      if (
        node.name.toLowerCase().includes(search.toLowerCase()) ||
        (node.description || '').toLowerCase().includes(search.toLowerCase())
      ) {
        results.push({ node, path: currentPath });
      }
      node.children?.forEach((c) => walk(c, currentPath));
    };
    walk(decoratedHierarchy);
    return results;
  }, [decoratedHierarchy, search]);

  const handleNodeToggle = (node) => {
    setSelectedNode(node);
  };

  const handleNodeHover = (node) => {
    setHoveredNode(node);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Computer Science Hierarchy - Tree View
        </h1>
        <p className="text-gray-600">
          Click on any category to expand/collapse. Hover for descriptions.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tree View */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex gap-3 mb-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topics..."
                className="border rounded px-3 py-2 w-full"
              />
            </div>
            <h2 className="text-xl font-semibold mb-4">Hierarchical Tree Structure</h2>
            <div className="tree-container max-h-[600px] overflow-y-auto">
              <TreeNode
                node={decoratedHierarchy}
                onToggle={handleNodeToggle}
                onHover={handleNodeHover}
              />
            </div>
          </div>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Category Details</h2>
            
            {hoveredNode ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-lg text-gray-900">{hoveredNode.name}</h3>
                  {hoveredNode.isAdvanced && (
                    <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded">Advanced</span>
                  )}
                  {hoveredNode.url && (
                    <a href={hoveredNode.url} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline">Open ↗</a>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-1">{hoveredNode.description}</p>
                
                {hoveredNode.children && (
                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">Subcategories ({hoveredNode.children.length})</h4>
                    <div className="space-y-1">
                      {hoveredNode.children.map((child, index) => (
                        <div key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                          {child.name}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500 text-center py-8">
                <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>Hover over any category to see details</p>
              </div>
            )}
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
              <h3 className="font-semibold mb-2">Search Results</h3>
              <div className="space-y-2">
                {searchResults.slice(0, 10).map(({ node, path }, i) => (
                  <div key={i} className="p-2 rounded bg-gray-50">
                    <div className="flex items-center gap-2 text-sm">
                      <span>{node.name}</span>
                      {node.isAdvanced && (
                        <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded">Advanced</span>
                      )}
                      {node.url && (
                        <a href={node.url} target="_blank" rel="noreferrer" className="text-[10px] underline">Link ↗</a>
                      )}
                    </div>
                    <div className="text-xs text-gray-600">{path.join(' → ')}</div>
                  </div>
                ))}
                {searchResults.length > 10 && (
                  <div className="text-xs text-gray-500">... and {searchResults.length - 10} more</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 