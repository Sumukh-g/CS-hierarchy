import { AnimatePresence, motion } from 'framer-motion';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { csHierarchy } from './data/csHierarchy';
import { decorateTopic } from './utils/topicUtils';

// Advanced treemap layout with zoom and hierarchy support
function createAdvancedTreemapLayout(data, width, height, depth = 0, path = [], expandedNodes = new Set()) {
  const layouts = [];
  
  if (!data.children || data.children.length === 0) {
    return layouts;
  }
  
  const isExpanded = expandedNodes.has(path.join('/'));
  const nodePath = [...path, data.name];
  
  // Calculate total weight for this level
  const totalWeight = data.children.reduce((sum, child) => {
    return sum + (child.children ? child.children.length : 1);
  }, 0);
  
  let currentX = 0;
  let currentY = 0;
  let rowHeight = 0;
  const maxRowHeight = height / Math.max(1, Math.ceil(Math.sqrt(data.children.length)));
  
  data.children.forEach((child, index) => {
    const childWeight = child.children ? child.children.length : 1;
    const childWidth = (childWeight / totalWeight) * width;
    const childHeight = Math.min(maxRowHeight, height / Math.ceil(data.children.length / 2));
    
    // Check if we need to wrap to next row
    if (currentX + childWidth > width) {
      currentX = 0;
      currentY += rowHeight;
      rowHeight = 0;
    }
    
    const decoration = decorateTopic({ name: child.name, description: child.description }, depth);
    const layout = {
      id: `${nodePath.join('/')}/${child.name}`,
      name: child.name,
      description: child.description,
      x: currentX,
      y: currentY,
      width: childWidth,
      height: childHeight,
      depth: depth,
      path: [...nodePath, child.name],
      weight: childWeight,
      hasChildren: child.children && child.children.length > 0,
      isExpanded: expandedNodes.has([...nodePath, child.name].join('/')),
      color: getNodeColor(depth, index),
      gradient: getGradient(depth, index),
      children: child.children || [],
      url: decoration.url,
      isAdvanced: decoration.isAdvanced
    };
    
    layouts.push(layout);
    
    // If expanded, recursively layout children
    if (layout.isExpanded && child.children) {
      const childLayouts = createAdvancedTreemapLayout(
        child,
        childWidth - 10,
        childHeight - 10,
        depth + 1,
        [...nodePath, child.name],
        expandedNodes
      );
      layouts.push(...childLayouts);
    }
    
    currentX += childWidth;
    rowHeight = Math.max(rowHeight, childHeight);
  });
  
  return layouts;
}

// Creative color generation
function getNodeColor(depth, index) {
  const colors = [
    ['#FF6B6B', '#FF8E8E', '#FFB1B1'], // Red shades
    ['#4ECDC4', '#6ED5CE', '#8EDDD8'], // Teal shades
    ['#45B7D1', '#6BC5D9', '#91D3E1'], // Blue shades
    ['#96CEB4', '#AAD8C2', '#BEE2D0'], // Green shades
    ['#FFEAA7', '#FFEDB8', '#FFF0C9'], // Yellow shades
    ['#DDA0DD', '#E5B3E5', '#EDC6ED'], // Purple shades
    ['#F8B195', '#FAC1A8', '#FCD1BB'], // Orange shades
    ['#A8E6CF', '#B8EBD9', '#C8F0E3']  // Mint shades
  ];
  
  return colors[depth % colors.length][index % 3];
}

// Gradient generation for visual appeal
function getGradient(depth, index) {
  const gradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'
  ];
  
  return gradients[(depth + index) % gradients.length];
}

export default function ComputerScienceTreemap() {
  const [expandedNodes, setExpandedNodes] = useState(new Set(['Computer Science']));
  const [breadcrumbs, setBreadcrumbs] = useState(['Computer Science']);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [autoZoom, setAutoZoom] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  
  // Generate treemap layout
  const treemapData = useMemo(() => {
    const containerWidth = 1200;
    const containerHeight = 800;
    
    return createAdvancedTreemapLayout(
      csHierarchy,
      containerWidth,
      containerHeight,
      0,
      [],
      expandedNodes
    );
  }, [expandedNodes]);
  
  // Auto-zoom optimization
  useEffect(() => {
    if (autoZoom && treemapData.length > 0) {
      const bounds = treemapData.reduce((acc, node) => {
        acc.minX = Math.min(acc.minX, node.x);
        acc.maxX = Math.max(acc.maxX, node.x + node.width);
        acc.minY = Math.min(acc.minY, node.y);
        acc.maxY = Math.max(acc.maxY, node.y + node.height);
        return acc;
      }, { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
      
      const contentWidth = bounds.maxX - bounds.minX;
      const contentHeight = bounds.maxY - bounds.minY;
      const containerWidth = containerRef.current?.clientWidth || 1200;
      const containerHeight = containerRef.current?.clientHeight || 800;
      
      const scaleX = containerWidth / contentWidth;
      const scaleY = containerHeight / contentHeight;
      const newZoom = Math.min(scaleX, scaleY, 2) * 0.9; // 90% of max zoom
      
      setZoom(newZoom);
      setPan({
        x: (containerWidth - contentWidth * newZoom) / 2 - bounds.minX * newZoom,
        y: (containerHeight - contentHeight * newZoom) / 2 - bounds.minY * newZoom
      });
    }
  }, [treemapData, autoZoom]);
  
  // Handle node expansion/collapse
  const handleNodeClick = (node) => {
    const nodePath = node.path.join('/');
    
    if (node.hasChildren) {
      const newExpandedNodes = new Set(expandedNodes);
      
      if (newExpandedNodes.has(nodePath)) {
        newExpandedNodes.delete(nodePath);
        // Remove all child nodes from expanded set
        treemapData.forEach(n => {
          if (n.path.join('/').startsWith(nodePath + '/')) {
            newExpandedNodes.delete(n.path.join('/'));
          }
        });
      } else {
        newExpandedNodes.add(nodePath);
      }
      
      setExpandedNodes(newExpandedNodes);
      setBreadcrumbs(node.path);
      setSelectedNode(node);
    } else {
      setSelectedNode(node);
    }
  };
  
  // Handle zoom controls
  const handleZoom = (delta) => {
    const newZoom = Math.max(0.1, Math.min(3, zoom + delta * 0.1));
    setZoom(newZoom);
    setAutoZoom(false);
  };
  
  // Handle pan controls
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  
  const handleMouseMove = (e) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
      setAutoZoom(false);
    }
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  // Reset view
  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setAutoZoom(true);
    setSearchTerm('');
  };
  
  // Navigate breadcrumbs
  const navigateBreadcrumb = (index) => {
    const newPath = breadcrumbs.slice(0, index + 1);
    setBreadcrumbs(newPath);
    
    // Update expanded nodes to show this level
    const newExpandedNodes = new Set();
    newPath.forEach((_, i) => {
      newExpandedNodes.add(newPath.slice(0, i + 1).join('/'));
    });
    setExpandedNodes(newExpandedNodes);
  };
  
  const matchesSearch = (node) => {
    return !searchTerm || node.name.toLowerCase().includes(searchTerm.toLowerCase()) || (node.description || '').toLowerCase().includes(searchTerm.toLowerCase());
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Advanced Computer Science Hierarchy
            </h1>
            <p className="text-gray-600 text-lg">
              Interactive multi-level treemap with zoom optimization and creative design
            </p>
          </div>
          
          {/* Breadcrumbs */}
          <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <span className="text-gray-500">Path:</span>
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={index}>
                  <button
                    onClick={() => navigateBreadcrumb(index)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                      index === breadcrumbs.length - 1
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {crumb}
                  </button>
                  {index < breadcrumbs.length - 1 && (
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
          
          {/* Controls */}
          <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 flex-1 min-w-64">
                <input
                  type="text"
                  placeholder="Search topics..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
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
              
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Auto-zoom:</label>
                <input
                  type="checkbox"
                  checked={autoZoom}
                  onChange={(e) => setAutoZoom(e.target.checked)}
                  className="rounded"
                />
              </div>
              
              <button
                onClick={resetView}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
              >
                Reset View
              </button>
              
              <div className="text-sm text-gray-600">
                {treemapData.length} nodes visible
              </div>
            </div>
          </div>
          
          {/* Treemap Container */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div
              ref={containerRef}
              className="relative overflow-hidden border border-gray-200 rounded-lg"
              style={{ height: '70vh' }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onWheel={(e) => {
                e.preventDefault();
                handleZoom(e.deltaY > 0 ? -1 : 1);
              }}
            >
              <div
                className="relative"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                  cursor: isDragging ? 'grabbing' : 'grab'
                }}
              >
                <AnimatePresence>
                  {treemapData.map((node) => (
                    <motion.div
                      key={node.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: matchesSearch(node) ? 1 : 0.25, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.3, delay: node.depth * 0.05 }}
                      className="absolute"
                      style={{
                        left: node.x,
                        top: node.y,
                        width: node.width,
                        height: node.height
                      }}
                      onMouseEnter={() => setHoveredNode(node)}
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={() => handleNodeClick(node)}
                    >
                      <div
                        className="w-full h-full rounded-lg shadow-lg border-2 border-white relative overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105"
                        style={{
                          background: node.gradient,
                          borderColor: hoveredNode?.id === node.id ? '#3B82F6' : 'white'
                        }}
                      >
                        {/* Node content */}
                        <div className="p-2 h-full flex flex-col justify-between">
                          <div className="text-white font-medium text-xs leading-tight flex items-center gap-1">
                            <span>{node.name}</span>
                            {node.isAdvanced && (
                              <span className="text-[10px] bg-black bg-opacity-70 text-white px-1.5 py-0.5 rounded">Adv</span>
                            )}
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-white text-xs opacity-80">
                              {node.weight} items
                            </span>
                            
                            {node.hasChildren && (
                              <div className="flex items-center space-x-1">
                                <span className="text-white text-xs opacity-80">
                                  {node.isExpanded ? 'Collapse' : 'Expand'}
                                </span>
                                <svg
                                  className={`w-3 h-3 text-white transition-transform ${
                                    node.isExpanded ? 'rotate-90' : ''
                                  }`}
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Depth indicator */}
                        <div
                          className="absolute top-0 left-0 w-1 h-full"
                          style={{ backgroundColor: node.color }}
                        />
                        
                        {/* External link chip */}
                        {node.url && (
                          <a
                            className="absolute bottom-1 right-1 text-[10px] text-white underline bg-black bg-opacity-40 px-1 rounded"
                            href={node.url}
                            onClick={(e) => e.stopPropagation()}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Link ↗
                          </a>
                        )}
                        
                        {/* Hover effect */}
                        {hoveredNode?.id === node.id && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 bg-white bg-opacity-10 rounded-lg"
                          />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
          
          {/* Enhanced Tooltip */}
          <AnimatePresence>
            {hoveredNode && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bg-gray-900 text-white p-4 rounded-lg shadow-lg text-sm max-w-xs z-10"
                style={{
                  left: hoveredNode.x + hoveredNode.width + 20,
                  top: hoveredNode.y
                }}
              >
                <div className="font-semibold mb-2 flex items-center gap-2">
                  <span>{hoveredNode.name}</span>
                  {hoveredNode.isAdvanced && (
                    <span className="text-xs bg-red-500 px-2 py-0.5 rounded">Advanced</span>
                  )}
                </div>
                <div className="text-gray-300 text-xs mb-2">
                  Depth: {hoveredNode.depth} | Weight: {hoveredNode.weight}
                </div>
                {hoveredNode.url && (
                  <a
                    href={hoveredNode.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-300 underline text-xs mb-2 inline-block"
                  >
                    Learn more ↗
                  </a>
                )}
                <div className="text-gray-300 text-xs mb-1">
                  {hoveredNode.hasChildren ? `${hoveredNode.children.length} children` : 'Leaf node'}
                </div>
                <div className="text-gray-300 text-xs">
                  {hoveredNode.description}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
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
                  <div className="text-sm text-gray-600 mb-1">Depth</div>
                  <div className="font-medium">{selectedNode.depth}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Weight</div>
                  <div className="font-medium">{selectedNode.weight}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Expanded</div>
                  <div className="font-medium">{selectedNode.isExpanded ? 'Yes' : 'No'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Path</div>
                  <div className="font-medium text-sm">{selectedNode.path.join(' → ')}</div>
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
        </div>
      </div>
    </div>
  );
} 