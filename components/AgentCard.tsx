import React from 'react';
import { AgentConfig, AgentResponse } from '../types';
import { Sun, ShieldAlert, Scale, GitBranch, BookOpen, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface AgentCardProps {
  config: AgentConfig;
  response?: AgentResponse;
  isLoading: boolean;
}

const IconMap: Record<string, React.FC<any>> = {
  Sun,
  ShieldAlert,
  Scale,
  GitBranch,
  BookOpen
};

const AgentCard: React.FC<AgentCardProps> = ({ config, response, isLoading }) => {
  const Icon = IconMap[config.iconName] || Scale;

  // Simple formatter to bold text between ** ** since we don't use a heavy markdown lib
  const formatText = (text: string) => {
    return text.split(/(\*\*.*?\*\*)/g).map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className={`flex flex-col h-full rounded-xl border backdrop-blur-sm transition-all duration-500 overflow-hidden ${config.color} ${isLoading ? 'opacity-70' : 'opacity-100'}`}>
      {/* Header */}
      <div className={`px-4 py-3 border-b flex items-center gap-3 ${config.color.split(' ')[1]}`}>
        <div className="p-1.5 rounded-lg bg-white/10">
          <Icon size={18} />
        </div>
        <div>
          <h3 className="font-bold text-sm tracking-wide uppercase">{config.name}</h3>
          <p className="text-[10px] opacity-80 leading-tight">{config.description}</p>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 text-sm leading-relaxed overflow-y-auto min-h-[250px] max-h-[400px]">
        {isLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-current opacity-60">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 size={24} />
            </motion.div>
            <span className="text-xs font-mono animate-pulse">ANALYZING...</span>
          </div>
        ) : response ? (
          <div className="whitespace-pre-wrap font-light">
             {response.error ? (
               <span className="text-red-400">Error: {response.error}</span>
             ) : (
               formatText(response.content)
             )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center opacity-30 text-xs uppercase tracking-widest">
            Waiting for Input
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentCard;
