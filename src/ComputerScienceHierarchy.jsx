import { AnimatePresence, motion } from 'framer-motion';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { csHierarchy } from './data/csHierarchy';
import { decorateTopic } from './utils/topicUtils';

// Multi-level hierarchy node component
function HierarchyNode({ node, depth = 0, expandedNodes, onToggle, onSelect, selectedNode }) {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes.has(node.id);
  const isSelected = selectedNode?.id === node.id;
  
  const nodeColors = [
    'bg-gradient-to-r from-blue-500 to-blue-600',
    'bg-gradient-to-r from-green-500 to-green-600',
    'bg-gradient-to-r from-purple-500 to-purple-600',
    'bg-gradient-to-r from-orange-500 to-orange-600',
    'bg-gradient-to-r from-red-500 to-red-600',
    'bg-gradient-to-r from-teal-500 to-teal-600',
    'bg-gradient-to-r from-pink-500 to-pink-600',
    'bg-gradient-to-r from-indigo-500 to-indigo-600'
  ];
  
  const colorClass = nodeColors[depth % nodeColors.length];
  
  return (
    <div className="mb-2">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: depth * 0.1 }}
        className={`relative ${depth > 0 ? 'ml-6' : ''}`}
      >
        {/* Connection line */}
        {depth > 0 && (
          <div className="absolute left-3 top-6 w-px h-full bg-gray-300" />
        )}
        
        <div
          className={`flex items-center p-3 rounded-lg shadow-md cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 ${
            isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
          } ${colorClass} text-white`}
          onClick={() => onSelect(node)}
        >
          {/* Expand/collapse button */}
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggle(node.id);
              }}
              className="mr-3 w-6 h-6 rounded-full bg-white bg-opacity-20 flex items-center justify-center hover:bg-opacity-30 transition-all"
            >
              <motion.svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                animate={{ rotate: isExpanded ? 90 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </motion.svg>
            </button>
          )}
          
          {/* Node content */}
          <div className="flex-1">
            <div className="font-semibold text-sm flex items-center gap-2">
              <span>{node.name}</span>
              {node.isAdvanced && (
                <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded">Advanced</span>
              )}
              {node.url && (
                <a
                  href={node.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] underline opacity-90 hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  Link ↗
                </a>
              )}
            </div>
            <div className="text-xs opacity-80 mt-1">{node.description}</div>
            {hasChildren && (
              <div className="text-xs opacity-60 mt-1">
                {node.children.length} subcategories
              </div>
            )}
          </div>
          
          {/* Depth indicator */}
          <div className="ml-2 text-xs opacity-60">
            Level {depth}
          </div>
        </div>
        
        {/* Children */}
        <AnimatePresence>
          {hasChildren && isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-2"
            >
              {node.children.map((child) => (
                <HierarchyNode
                  key={child.id}
                  node={child}
                  depth={depth + 1}
                  expandedNodes={expandedNodes}
                  onToggle={onToggle}
                  onSelect={onSelect}
                  selectedNode={selectedNode}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function ComputerScienceHierarchy() {
  const [expandedNodes, setExpandedNodes] = useState(new Set(['root']));
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [autoZoom, setAutoZoom] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredNodes, setFilteredNodes] = useState([]);
  const containerRef = useRef(null);
  
  // Add IDs and decoration to the hierarchy
  const hierarchyWithIds = useMemo(() => {
    const addIds = (node, parentId = null, depth = 0) => {
      const id = parentId ? `${parentId}/${node.name}` : 'root';
      const decoration = decorateTopic({ name: node.name, description: node.description }, depth);
      return {
        ...node,
        id,
        depth,
        url: decoration.url,
        isAdvanced: decoration.isAdvanced,
        children: node.children ? node.children.map(child => addIds(child, id, depth + 1)) : []
      };
    };
    return addIds(csHierarchy);
  }, []);
  
  // Search functionality
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredNodes([]);
      return;
    }
    
    const searchNodes = (node, path = []) => {
      const currentPath = [...path, node.name];
      let matches = [];
      
      if (node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          node.description?.toLowerCase().includes(searchTerm.toLowerCase())) {
        matches.push({ node, path: currentPath });
      }
      
      if (node.children) {
        node.children.forEach(child => {
          matches.push(...searchNodes(child, currentPath));
        });
      }
      
      return matches;
    };
    
    const results = searchNodes(hierarchyWithIds);
    setFilteredNodes(results);
    
    // Auto-expand nodes that contain search results
    if (results.length > 0) {
      const newExpandedNodes = new Set(expandedNodes);
      results.forEach(({ path }) => {
        for (let i = 1; i <= path.length; i++) {
          newExpandedNodes.add(path.slice(0, i).join('/'));
        }
      });
      setExpandedNodes(newExpandedNodes);
    }
  }, [searchTerm, hierarchyWithIds, expandedNodes]);
  
  // Auto-zoom optimization
  useEffect(() => {
    if (autoZoom && containerRef.current) {
      const container = containerRef.current;
      const content = container.scrollHeight;
      const viewport = container.clientHeight;
      
      if (content > viewport) {
        const newZoom = Math.min(1, viewport / content * 0.9);
        setZoom(newZoom);
      } else {
        setZoom(1);
      }
    }
  }, [expandedNodes, autoZoom]);
  
  // Handle node toggle
  const handleToggle = (nodeId) => {
    const newExpandedNodes = new Set(expandedNodes);
    if (newExpandedNodes.has(nodeId)) {
      newExpandedNodes.delete(nodeId);
      // Remove all child nodes from expanded set
      const removeChildren = (id) => {
        const recurse = (node) => {
          if (node.id.startsWith(id + '/')) {
            newExpandedNodes.delete(node.id);
          }
          node.children?.forEach(recurse);
        };
        recurse(hierarchyWithIds);
      };
      removeChildren(nodeId);
    } else {
      newExpandedNodes.add(nodeId);
    }
    setExpandedNodes(newExpandedNodes);
  };
  
  // Handle zoom controls
  const handleZoom = (delta) => {
    const newZoom = Math.max(0.3, Math.min(2, zoom + delta * 0.1));
    setZoom(newZoom);
    setAutoZoom(false);
  };
  
  // Reset view
  const resetView = () => {
    setZoom(1);
    setAutoZoom(true);
    setExpandedNodes(new Set(['root']));
    setSelectedNode(null);
    setSearchTerm('');
  };
  
  // Expand all
  const expandAll = () => {
    const newExpanded = new Set();
    const traverse = (node) => {
      newExpanded.add(node.id);
      node.children?.forEach(traverse);
    };
    traverse(hierarchyWithIds);
    setExpandedNodes(newExpanded);
  };
  
  // Collapse all
  const collapseAll = () => {
    setExpandedNodes(new Set(['root']));
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Multi-Level Computer Science Hierarchy
            </h1>
            <p className="text-gray-600 text-lg">
              Interactive collapsible hierarchy with search and zoom optimization
            </p>
          </div>
          
          {/* Controls */}
          <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
            <div className="flex flex-wrap items-center gap-4">
              {/* Search */}
              <div className="flex-1 min-w-64">
                <input
                  type="text"
                  placeholder="Search nodes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {filteredNodes.length > 0 && (
                  <div className="text-sm text-gray-600 mt-1">
                    Found {filteredNodes.length} matches
                  </div>
                )}
              </div>
              
              {/* Zoom Controls */}
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Zoom:</label>
                <button
                  onClick={() => handleZoom(-1)}
                  className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <span className="text-sm text-gray-600 w-16 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => handleZoom(1)}
                  className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
              
              {/* Auto-zoom */}
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Auto-zoom:</label>
                <input
                  type="checkbox"
                  checked={autoZoom}
                  onChange={(e) => setAutoZoom(e.target.checked)}
                  className="rounded"
                />
              </div>
              
              {/* Action buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={expandAll}
                  className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                >
                  Expand All
                </button>
                <button
                  onClick={collapseAll}
                  className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                >
                  Collapse All
                </button>
                <button
                  onClick={resetView}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
          
          {/* Hierarchy Container */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div
              ref={containerRef}
              className="overflow-auto border border-gray-200 rounded-lg"
              style={{ height: '70vh' }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                  padding: '20px'
                }}
              >
                <HierarchyNode
                  node={hierarchyWithIds}
                  expandedNodes={expandedNodes}
                  onToggle={handleToggle}
                  onSelect={setSelectedNode}
                  selectedNode={selectedNode}
                />
              </div>
            </div>
          </div>
          
          {/* Selected Node Details */}
          {selectedNode && (
            <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Selected Node Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                  <div className="text-sm text-gray-600 mb-1">ID</div>
                  <div className="font-medium text-sm">{selectedNode.id}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Has Children</div>
                  <div className="font-medium">
                    {selectedNode.children && selectedNode.children.length > 0 ? 'Yes' : 'No'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Children Count</div>
                  <div className="font-medium">
                    {selectedNode.children ? selectedNode.children.length : 0}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Expanded</div>
                  <div className="font-medium">
                    {expandedNodes.has(selectedNode.id) ? 'Yes' : 'No'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Link</div>
                  <div className="font-medium">
                    {selectedNode.url ? (
                      <a href={selectedNode.url} target="_blank" rel="noreferrer" className="text-blue-600 underline text-sm">Open ↗</a>
                    ) : (
                      <span className="text-gray-400">N/A</span>
                    )}
                  </div>
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                  <div className="text-sm text-gray-600 mb-1">Description</div>
                  <div className="font-medium">{selectedNode.description}</div>
                </div>
              </div>
            </div>
          )}
          
          {/* Search Results */}
          {filteredNodes.length > 0 && (
            <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Search Results</h3>
              <div className="space-y-2">
                {filteredNodes.slice(0, 10).map(({ node, path }, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                    onClick={() => {
                      setSelectedNode(node);
                      // Expand to show this node
                      const newExpandedNodes = new Set(expandedNodes);
                      path.forEach((_, i) => {
                        newExpandedNodes.add(path.slice(0, i + 1).join('/'));
                      });
                      setExpandedNodes(newExpandedNodes);
                    }}
                  >
                    <div className="font-medium text-sm flex items-center gap-2">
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
                {filteredNodes.length > 10 && (
                  <div className="text-sm text-gray-500">
                    ... and {filteredNodes.length - 10} more results
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 