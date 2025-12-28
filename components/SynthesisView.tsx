import React, { useState } from 'react';
import { SynthesisResponse, AgentResponse } from '../types';
import { BrainCircuit, AlertTriangle, GitBranch, Puzzle, Search, Brain, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import CollapsibleSection from './CollapsibleSection';
import WhatIfAnalysis from './WhatIfAnalysis';

interface SynthesisViewProps {
  synthesis: SynthesisResponse;
  isLoading: boolean;
  query: string;
  agentResponses?: Record<string, AgentResponse | undefined>; 
}

const SynthesisView: React.FC<SynthesisViewProps> = ({ synthesis, isLoading, query, agentResponses }) => {
  const [copied, setCopied] = useState(false);

  // If we are fully idle (no synthesis obj and not loading), render nothing
  if (!synthesis && !isLoading) return null;

  // Extract sections
  const content = synthesis?.content || "";
  
  const extractSection = (header: string, nextHeader?: string) => {
    const regex = new RegExp(`## ${header}([\\s\\S]*?)(?=## ${nextHeader}|$)`);
    const match = content.match(regex);
    return match ? match[1].trim() : null;
  };

  const minoritySection = extractSection("Minority / Outlier Opinions", "Assumptions");
  const evidenceSection = extractSection("Strongest Supporting Evidence", "Critical");
  const risksSection = extractSection("Critical Counterarguments & Risks", "Minority");
  const assumptionsSection = extractSection("Assumptions & Sensitivity");
  const decompositionSection = extractSection("Confidence Assessment", "Strongest");

  const formatList = (text: string) => {
    return text.split('\n').map((line, i) => {
      const cleanLine = line.replace(/^-\s*/, '').replace(/^\*\s*/, '');
      if (!cleanLine.trim()) return null;
      return (
        <li key={i} className="mb-2 text-slate-300 flex items-start gap-2 text-sm leading-relaxed">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-500/50 flex-shrink-0" />
          <span>{cleanLine}</span>
        </li>
      );
    });
  };

  const handleCopyCitation = () => {
    const year = new Date().getFullYear();
    const timestamp = new Date().toISOString();
    const citation = `Pramāṇa (${year}). Multi-agent reasoning analysis on ‘${query}’. Generated using Gemini 3 Pro Preview. Timestamp: ${timestamp}.`;
    
    navigator.clipboard.writeText(citation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Loading State - Render just the Meta-Reasoning section in loading state
  if (isLoading) {
     return (
        <CollapsibleSection 
          title="Meta-Reasoning Analysis" 
          icon={BrainCircuit} 
          defaultExpanded={true}
          isLoading={true}
        >
          <div className="flex flex-col items-center justify-center py-12 text-center opacity-70">
            <motion.div
              animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="mb-4 text-cyan-400"
            >
              <Brain size={40} />
            </motion.div>
            <h3 className="text-slate-200 font-medium mb-1">Synthesizing Perspectives</h3>
            <p className="text-sm text-slate-500">Weighing evidence, conflicts, and risks...</p>
          </div>
        </CollapsibleSection>
     );
  }

  // Flatten agent responses for the What-If component
  const agentResponseArray = agentResponses ? Object.values(agentResponses).filter((r): r is AgentResponse => !!r) : [];

  return (
    <div className="space-y-4">
      
      {/* 1. Meta-Reasoning Analysis (Expanded by default) */}
      <CollapsibleSection 
        title="Meta-Reasoning Analysis" 
        icon={BrainCircuit} 
        defaultExpanded={true}
        className="border-cyan-500/20"
      >
        <div className="space-y-6">
           {decompositionSection && (
             <div className="bg-slate-950/50 rounded-lg p-4 border border-slate-800">
                <h4 className="text-xs font-mono uppercase text-slate-500 mb-2">Confidence Decomposition</h4>
                <div className="text-sm text-slate-400 grid gap-2 sm:grid-cols-3">
                  {decompositionSection.split('\n').filter(l => l.includes('*')).map((line, i) => (
                    <div key={i} className="flex items-center gap-2">
                       <span className="w-1 h-1 bg-cyan-500 rounded-full"></span>
                       <span>{line.replace(/\*/g, '').replace(/^-/, '').trim()}</span>
                    </div>
                  ))}
                </div>
             </div>
           )}

           <div>
              <h4 className="flex items-center gap-2 text-sm font-bold text-emerald-400 uppercase tracking-wider mb-3">
                 <Search size={16} /> Strongest Supporting Evidence
              </h4>
              <ul className="pl-1">
                 {evidenceSection ? formatList(evidenceSection) : <p className="text-slate-500 italic text-sm">None highlighted.</p>}
              </ul>
           </div>
        </div>
      </CollapsibleSection>

      {/* 2. Critical Risks */}
      <CollapsibleSection 
        title="Critical Risks" 
        icon={AlertTriangle} 
        defaultExpanded={false}
      >
        <div>
          <h4 className="text-sm font-bold text-rose-400 uppercase tracking-wider mb-3">Critical Counterarguments & Risks</h4>
          <ul className="pl-1">
              {risksSection ? formatList(risksSection) : <p className="text-slate-500 italic text-sm">None highlighted.</p>}
          </ul>
        </div>
      </CollapsibleSection>

      {/* 3. Minority Opinions */}
      <CollapsibleSection 
        title="Minority / Outlier Opinions" 
        icon={GitBranch} 
        defaultExpanded={false}
      >
         <div className="relative">
           <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 to-transparent" />
           <div className="pl-4">
             <p className="text-xs text-purple-400/80 mb-4 bg-purple-950/20 inline-block px-2 py-1 rounded">
                Views not selected for final verdict but preserved for transparency.
             </p>
             <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                <div className="whitespace-pre-wrap font-light">{minoritySection || "No significant outlier opinions detected."}</div>
             </div>
           </div>
         </div>
      </CollapsibleSection>

      {/* 4. Assumptions */}
      <CollapsibleSection 
        title="Assumptions & Sensitivity Analysis" 
        icon={Puzzle} 
        defaultExpanded={false}
      >
         <div className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
            {assumptionsSection || "No specific sensitivity analysis provided."}
         </div>
      </CollapsibleSection>
      
      {/* 5. What-If Interaction Layer */}
      {synthesis && agentResponseArray.length > 0 && (
         <WhatIfAnalysis 
           originalSynthesis={synthesis} 
           agentResponses={agentResponseArray}
           query={query}
         />
      )}

      {/* Cite This Analysis */}
      <div className="mt-6 pt-6 border-t border-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
         <div className="flex-1">
            <h4 className="text-[10px] font-mono uppercase text-slate-500 mb-2">Cite This Analysis</h4>
            <div className="text-xs text-slate-400 bg-slate-900/50 p-3 rounded border border-slate-800 font-mono break-all selection:bg-cyan-900 selection:text-cyan-200">
               Pramāṇa ({new Date().getFullYear()}). Multi-agent reasoning analysis on ‘{query}’. Generated using Gemini 3 Pro Preview. Timestamp: {new Date().toISOString()}.
            </div>
         </div>
         <button 
           onClick={handleCopyCitation}
           className="self-end sm:self-center p-2 hover:bg-slate-800 rounded-md transition-colors text-slate-500 hover:text-cyan-400 border border-transparent hover:border-slate-700"
           title="Copy citation to clipboard"
         >
           {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
         </button>
      </div>

    </div>
  );
};

export default SynthesisView;