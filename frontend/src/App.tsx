import React, { useState, useEffect } from 'react';
import Sidebar from './components/Layout/Sidebar';
import AnalysisTab from './components/Analysis/AnalysisTab';
import DiagramViewer from './components/Analysis/DiagramViewer';
import PatternLibraryTab from './components/Library/PatternLibraryTab';
import TechCatalogTab from './components/Catalog/TechCatalogTab';
import ObservabilityTab from './components/Observability/ObservabilityTab';
import SchemaConfigTab from './components/Config/SchemaConfigTab';
import SystemConfigTab from './components/Config/SystemConfigTab';
import AboutTab from './components/About/AboutTab';

import type { ProviderConfig } from './api/client';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileSearch,
  Share2,
  Activity,
  Library,
  Box,
  Settings2,
  Cpu,
  Info,
  Sun,
  Moon
} from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>(
    (localStorage.getItem('aaa-theme') as 'dark' | 'light') || 'dark'
  );
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [config, setConfig] = useState<ProviderConfig>({
    provider: 'fake',
    model: 'fake-model',
  });

  const tabs = [
    { label: 'Analysis', icon: <FileSearch size={18} /> },
    { label: 'Diagrams', icon: <Share2 size={18} /> },
    { label: 'Observability', icon: <Activity size={18} /> },
    { label: 'Pattern Library', icon: <Library size={18} /> },
    { label: 'Technology Catalog', icon: <Box size={18} /> },
    { label: 'Schema Config', icon: <Settings2 size={18} /> },
    { label: 'System Config', icon: <Cpu size={18} /> },
    { label: 'About', icon: <Info size={18} /> },
  ];

  useEffect(() => {
    document.body.className = `${theme}-theme`;
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('aaa-theme', newTheme);
  };

  return (
    <div className="dashboard-layout">
      <Toaster position="top-right" toastOptions={{
        style: {
          background: theme === 'dark' ? '#161b22' : '#ffffff',
          color: theme === 'dark' ? '#e6edf3' : '#1f2328',
          border: '1px solid var(--border-color)',
        }
      }} />

      <Sidebar
        config={config}
        onConfigChange={setConfig}
        currentSessionId={sessionId}
        onSessionChange={setSessionId}
      />

      <main className="main-content">
        <header className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-2 p-1 bg-bg-card border border-border-color rounded-2xl overflow-x-auto no-scrollbar max-w-4xl">
            {tabs.map((tab, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all whitespace-nowrap font-bold text-xs uppercase tracking-widest ${activeTab === index
                  ? 'bg-accent-color text-white shadow-accent-glow scale-105'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-color'
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={toggleTheme}
              className="p-3 rounded-2xl bg-bg-card border border-border-color text-text-secondary hover:text-accent-color hover:border-accent-color transition-all"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {sessionId && (
              <div className="flex items-center gap-3 px-4 py-2 bg-bg-card border border-border-color rounded-2xl text-[10px] font-mono font-bold text-success-color uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-success-color animate-pulse" />
                Live: {sessionId.substring(0, 8)}
              </div>
            )}
          </div>
        </header>

        <section className="relative z-10 w-full h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === 0 && (
                <AnalysisTab
                  config={config}
                  sessionId={sessionId}
                  setSessionId={setSessionId}
                />
              )}
              {activeTab === 1 && (
                <div className="flex flex-col gap-6 h-[calc(100vh-14rem)]">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-text-primary to-accent-color bg-clip-text text-transparent">System Diagrams</h1>
                  {!sessionId ? (
                    <div className="text-center py-20 bg-bg-card border border-border-color rounded-3xl flex-1 flex flex-col items-center justify-center">
                      <Share2 size={64} className="text-text-secondary opacity-20 mb-6" />
                      <p className="text-text-secondary text-lg max-w-md mx-auto">Please start an analysis session first to generate real-time architecture diagrams.</p>
                    </div>
                  ) : (
                    <div className="flex-1">
                      <DiagramViewer sessionId={sessionId} providerConfig={config} />
                    </div>
                  )}
                </div>
              )}
              {activeTab === 2 && <ObservabilityTab />}
              {activeTab === 3 && <PatternLibraryTab />}
              {activeTab === 4 && <TechCatalogTab />}
              {activeTab === 5 && <SchemaConfigTab />}
              {activeTab === 6 && <SystemConfigTab />}
              {activeTab === 7 && <AboutTab />}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
};

export default App;
