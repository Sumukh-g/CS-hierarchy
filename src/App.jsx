import React, { useState } from 'react';
import ComputerScienceDashboard from './ComputerScienceDashboard';
import ComputerScienceHierarchy from './ComputerScienceHierarchy';
import ComputerScienceNetwork from './ComputerScienceNetwork';
import ComputerScienceSankey from './ComputerScienceSankey';
import ComputerScienceTree from './ComputerScienceTree';
import ComputerScienceTreemap from './ComputerScienceTreemap';

function App() {
  const [currentView, setCurrentView] = useState('treemap');

  const views = [
    { id: 'treemap', name: 'Treemap View', component: ComputerScienceTreemap },
    { id: 'tree', name: 'Tree View', component: ComputerScienceTree },
    { id: 'hierarchy', name: 'Multi-Level Hierarchy', component: ComputerScienceHierarchy },
    { id: 'sankey', name: 'Sankey Diagram', component: ComputerScienceSankey },
    { id: 'network', name: 'Network Graph', component: ComputerScienceNetwork },
    { id: 'dashboard', name: 'Analytics Dashboard', component: ComputerScienceDashboard }
  ];

  const CurrentComponent = views.find(view => view.id === currentView)?.component || ComputerScienceTreemap;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Computer Science Hierarchy
              </h1>
              <p className="text-sm text-gray-500">
                Interactive visualization of CS disciplines
              </p>
            </div>
            <div className="flex flex-wrap gap-1 bg-gray-100 p-1 rounded-lg">
              {views.map((view) => (
                <button
                  key={view.id}
                  onClick={() => setCurrentView(view.id)}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    currentView === view.id
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {view.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
      <main>
        <CurrentComponent />
      </main>
    </div>
  );
}

export default App; 