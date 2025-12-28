import React, { useState } from 'react';
import { AgentConfig, AgentResponse, AgentRole } from '../types';
import { AGENTS } from '../constants';
import { Sun, ShieldAlert, Scale, GitBranch, BookOpen, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AgentViewerProps {
  responses: Record<AgentRole, AgentResponse | undefined>;
  status: 'IDLE' | 'ANALYZING' | 'SYNTHESIZING' | 'COMPLETED';
}

const IconMap: Record<string, React.FC<any>> = {
  Sun,
  ShieldAlert,
  Scale,
  GitBranch,
  BookOpen
};

const AgentViewer: React.FC<AgentViewerProps> = ({ responses, status }) => {
  const [activeTab, setActiveTab] = useState<AgentRole>('REALIST');

  // Simple formatter
  const formatText = (text: string) => {
    return text.split(/(\*\*.*?\*\*)/g).map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const activeConfig = AGENTS[activeTab];
  const activeResponse = responses[activeTab];
  const isLoading = status === 'ANALYZING' && !activeResponse;

  return (
    <div className="w-full bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <h3 className="text-xs font-mono uppercase text-slate-500 tracking-widest">Agent Reasoning</h3>
        {status === 'ANALYZING' && <Loader2 className="animate-spin text-cyan-500" size={14} />}
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto no-scrollbar border-b border-slate-800">
        {(Object.keys(AGENTS) as AgentRole[]).map((role) => {
          const config = AGENTS[role];
          const Icon = IconMap[config.iconName];
          const isActive = activeTab === role;
          const hasResponse = !!responses[role];

          return (
            <button
              key={role}
              onClick={() => setActiveTab(role)}
              className={`
                flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative whitespace-nowrap
                ${isActive ? 'text-white bg-slate-800/50' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'}
                ${!hasResponse && status === 'ANALYZING' ? 'opacity-50' : 'opacity-100'}
              `}
            >
              <Icon size={16} className={isActive ? config.color.split(' ')[0] : 'text-current'} />
              <span>{config.name}</span>
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className={`absolute bottom-0 left-0 right-0 h-0.5 ${config.color.split(' ')[0].replace('text-', 'bg-')}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-6 min-h-[300px] bg-slate-900/30">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-start gap-4 mb-6">
               <div className={`p-3 rounded-lg bg-slate-800/50 border border-slate-700 ${activeConfig.color.split(' ')[0]}`}>
                  {React.createElement(IconMap[activeConfig.iconName], { size: 24 })}
               </div>
               <div>
                  <h4 className={`text-lg font-bold ${activeConfig.color.split(' ')[0]}`}>{activeConfig.name}</h4>
                  <p className="text-sm text-slate-400">{activeConfig.description}</p>
               </div>
            </div>

            <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed text-xs sm:text-sm">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3 opacity-50">
                  <Loader2 className="animate-spin" size={32} />
                  <p className="font-mono text-xs">ANALYZING PERSPECTIVE...</p>
                </div>
              ) : activeResponse ? (
                <div className="whitespace-pre-wrap font-light">
                  {formatText(activeResponse.content)}
                </div>
              ) : (
                <div className="text-center py-12 opacity-30 font-mono text-xs">
                  WAITING FOR INPUT...
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AgentViewer;