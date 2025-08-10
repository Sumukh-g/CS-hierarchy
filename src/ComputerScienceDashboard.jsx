import { motion } from 'framer-motion';
import React, { useMemo, useState } from 'react';
import { csHierarchy } from './data/csHierarchy';
import { decorateTopic } from './utils/topicUtils';

// Analytics functions
function calculateHierarchyStats(hierarchy) {
  let totalCategories = 0;
  let totalSubcategories = 0;
  let totalTopics = 0;
  let maxDepth = 0;
  const categoryDistribution = {};
  
  function traverse(data, depth = 0) {
    maxDepth = Math.max(maxDepth, depth);
    
    if (data.children) {
      totalCategories++;
      categoryDistribution[data.name] = data.children.length;
      
      data.children.forEach(child => {
        if (child.children) {
          totalSubcategories++;
          traverse(child, depth + 1);
        } else {
          totalTopics++;
        }
      });
    }
  }
  
  traverse(hierarchy);
  
  return {
    totalCategories,
    totalSubcategories,
    totalTopics,
    maxDepth,
    categoryDistribution
  };
}

function getTopCategories(stats) {
  return Object.entries(stats.categoryDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));
}

function getPopularTechnologies(hierarchy) {
  const technologies = [];
  
  function extractTechnologies(data) {
    if (data.children) {
      data.children.forEach(child => {
        if (child.name.includes('Development') || 
            child.name.includes('Framework') || 
            child.name.includes('Language') ||
            child.name.includes('Database') ||
            child.name.includes('Tool')) {
          technologies.push(child.name);
        }
        extractTechnologies(child);
      });
    }
  }
  
  extractTechnologies(hierarchy);
  return technologies.slice(0, 10);
}

function flattenHierarchyWithDecoration(h) {
  const out = [];
  const walk = (node, depth = 0, path = []) => {
    const decoration = decorateTopic({ name: node.name, description: node.description }, depth);
    const current = { name: node.name, description: node.description, depth, path: [...path, node.name], url: decoration.url, isAdvanced: decoration.isAdvanced };
    out.push(current);
    node.children?.forEach((c) => walk(c, depth + 1, current.path));
  };
  walk(h, 0, []);
  return out;
}

export default function ComputerScienceDashboard() {
  const [selectedMetric, setSelectedMetric] = useState('overview');
  const [search, setSearch] = useState('');
  
  const stats = useMemo(() => calculateHierarchyStats(csHierarchy), []);
  const topCategories = useMemo(() => getTopCategories(stats), [stats]);
  const popularTechnologies = useMemo(() => getPopularTechnologies(csHierarchy), []);
  const flat = useMemo(() => flattenHierarchyWithDecoration(csHierarchy), []);
  const results = useMemo(() => {
    if (!search.trim()) return [];
    const s = search.toLowerCase();
    return flat.filter(f => f.name.toLowerCase().includes(s) || (f.description || '').toLowerCase().includes(s)).slice(0, 12);
  }, [flat, search]);
  
  const metrics = [
    {
      id: 'overview',
      name: 'Overview',
      value: stats.totalCategories + stats.totalSubcategories + stats.totalTopics,
      label: 'Total Items',
      color: 'bg-blue-500'
    },
    {
      id: 'categories',
      name: 'Categories',
      value: stats.totalCategories,
      label: 'Main Categories',
      color: 'bg-green-500'
    },
    {
      id: 'subcategories',
      name: 'Subcategories',
      value: stats.totalSubcategories,
      label: 'Subcategories',
      color: 'bg-yellow-500'
    },
    {
      id: 'topics',
      name: 'Topics',
      value: stats.totalTopics,
      label: 'Individual Topics',
      color: 'bg-red-500'
    },
    {
      id: 'depth',
      name: 'Depth',
      value: stats.maxDepth,
      label: 'Max Hierarchy Depth',
      color: 'bg-purple-500'
    }
  ];
  
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Computer Science Hierarchy - Analytics Dashboard
          </h1>
          <p className="text-gray-600">
            Comprehensive statistics and insights about the CS hierarchy
          </p>
        </div>
        
        {/* Global Search */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-8">
          <div className="flex gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search any topic..."
              className="border rounded px-3 py-2 w-full md:w-2/3"
            />
          </div>
          {results.length > 0 && (
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {results.map((r, i) => (
                <div key={i} className="p-3 rounded bg-gray-50 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{r.name}</span>
                    {r.isAdvanced && (
                      <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded">Advanced</span>
                    )}
                    {r.url && (
                      <a href={r.url} target="_blank" rel="noreferrer" className="text-[10px] underline">Link ↗</a>
                    )}
                  </div>
                  <div className="text-gray-600 text-xs">{r.path.join(' → ')}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {metrics.map((metric) => (
            <motion.div
              key={metric.id}
              className="bg-white rounded-lg shadow-lg p-6 cursor-pointer"
              whileHover={{ scale: 1.05 }}
              onClick={() => setSelectedMetric(metric.id)}
            >
              <div className="flex items-center">
                <div className={`w-12 h-12 rounded-lg ${metric.color} flex items-center justify-center`}>
                  <span className="text-white font-bold text-lg">{metric.value}</span>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">{metric.name}</h3>
                  <p className="text-sm text-gray-600">{metric.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Categories Chart */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Categories by Subcategories</h2>
            <div className="space-y-4">
              {topCategories.map((category, index) => (
                <motion.div
                  key={category.name}
                  className="flex items-center"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-gray-900">{category.name}</span>
                      <span className="text-sm text-gray-600">{category.count} subcategories</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        className="bg-blue-500 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(category.count / Math.max(...topCategories.map(c => c.count))) * 100}%` }}
                        transition={{ duration: 1, delay: index * 0.1 }}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Popular Technologies */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Popular Technologies & Tools</h2>
            <div className="grid grid-cols-2 gap-3">
              {popularTechnologies.map((tech, index) => (
                <motion.div
                  key={tech}
                  className="bg-gray-100 rounded-lg p-3 text-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <span className="text-sm font-medium text-gray-700">{tech}</span>
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Hierarchy Distribution */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Hierarchy Distribution</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Categories</span>
                <span className="text-sm text-gray-600">{stats.totalCategories}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="bg-green-500 h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.totalCategories / (stats.totalCategories + stats.totalSubcategories + stats.totalTopics)) * 100}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Subcategories</span>
                <span className="text-sm text-gray-600">{stats.totalSubcategories}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="bg-yellow-500 h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.totalSubcategories / (stats.totalCategories + stats.totalSubcategories + stats.totalTopics)) * 100}%` }}
                  transition={{ duration: 1, delay: 0.2 }}
                />
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Topics</span>
                <span className="text-sm text-gray-600">{stats.totalTopics}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="bg-red-500 h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.totalTopics / (stats.totalCategories + stats.totalSubcategories + stats.totalTopics)) * 100}%` }}
                  transition={{ duration: 1, delay: 0.4 }}
                />
              </div>
            </div>
          </div>
          
          {/* Quick Facts */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Facts</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Total Items</span>
                <span className="text-lg font-bold text-blue-600">
                  {stats.totalCategories + stats.totalSubcategories + stats.totalTopics}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Max Depth</span>
                <span className="text-lg font-bold text-green-600">{stats.maxDepth}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Main Categories</span>
                <span className="text-lg font-bold text-yellow-600">{stats.totalCategories}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Individual Topics</span>
                <span className="text-lg font-bold text-red-600">{stats.totalTopics}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Category Breakdown */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Category Breakdown</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(stats.categoryDistribution).map(([name, count], index) => (
              <motion.div
                key={name}
                className="bg-gray-50 rounded-lg p-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <h3 className="font-medium text-gray-900 mb-2">{name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{count} subcategories</span>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(count / Math.max(...Object.values(stats.categoryDistribution))) * 100}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 