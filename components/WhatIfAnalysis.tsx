import React, { useState, useEffect } from 'react';
import { FlaskConical, Play, RefreshCw, ArrowRight } from 'lucide-react';
import { SynthesisResponse, AgentResponse } from '../types';
import { runCounterfactualSynthesis } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';

interface WhatIfAnalysisProps {
  originalSynthesis: SynthesisResponse;
  agentResponses: AgentResponse[];
  query: string;
}

const WhatIfAnalysis: React.FC<WhatIfAnalysisProps> = ({ originalSynthesis, agentResponses, query }) => {
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [selectedAssumptions, setSelectedAssumptions] = useState<Set<string>>(new Set());
  const [simulationResult, setSimulationResult] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Extract assumptions on mount or when synthesis changes
  useEffect(() => {
    if (!originalSynthesis.content) return;

    // Look for the Assumptions section
    const assumptionsMatch = originalSynthesis.content.match(/## Assumptions & Sensitivity([\s\S]*?)(?=##|$)/);
    
    if (assumptionsMatch) {
      const text = assumptionsMatch[1];
      // Split by bullets (*, -) and clean up
      const extracted = text
        .split(/\n[-*]\s+/)
        .map(line => line.trim())
        .filter(line => line.length > 10 && !line.startsWith('Key Assumptions') && !line.startsWith('Sensitivity')); // Basic filtering
      
      // Clean up markdown bold/italic if present
      const cleaned = extracted.map(line => line.replace(/\*\*/g, '').replace(/\*/g, ''));
      setAssumptions(cleaned.slice(0, 5)); // Limit to top 5 for UI clarity
    }
  }, [originalSynthesis]);

  const toggleAssumption = (assumption: string) => {
    const newSet = new Set(selectedAssumptions);
    if (newSet.has(assumption)) {
      newSet.delete(assumption);
    } else {
      newSet.add(assumption);
    }
    setSelectedAssumptions(newSet);
    // Clear previous result when selection changes to encourage re-run
    if (simulationResult) setSimulationResult(null);
  };

  const runSimulation = async () => {
    if (selectedAssumptions.size === 0) return;
    
    setIsSimulating(true);
    setSimulationResult(null);
    
    // Filter out undefined agents just in case
    const validAgents = agentResponses.filter(a => !!a);
    
    const result = await runCounterfactualSynthesis(
      query,
      validAgents,
      Array.from(selectedAssumptions)
    );
    
    setSimulationResult(result);
    setIsSimulating(false);
  };

  if (assumptions.length === 0) return null;

  return (
    <div className="mt-8 border border-indigo-500/20 bg-indigo-950/10 rounded-xl overflow-hidden">
      <div className="bg-indigo-950/30 px-6 py-4 border-b border-indigo-500/20 flex items-center gap-3">
        <FlaskConical className="text-indigo-400" size={20} />
        <div>
          <h3 className="text-sm font-bold text-indigo-100 uppercase tracking-wide">What-If Simulation</h3>
          <p className="text-xs text-indigo-300">Test how the verdict changes if assumptions are broken.</p>
        </div>
      </div>

      <div className="p-6">
        <h4 className="text-xs font-mono uppercase text-slate-500 mb-4">Select Assumptions to Invert:</h4>
        
        <div className="space-y-3 mb-6">
          {assumptions.map((assumption, idx) => {
            const isSelected = selectedAssumptions.has(assumption);
            return (
              <div 
                key={idx}
                onClick={() => toggleAssumption(assumption)}
                className={`
                  p-3 rounded-lg border text-sm cursor-pointer transition-all duration-200 flex items-start gap-3
                  ${isSelected 
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-100' 
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'}
                `}
              >
                <div className={`
                  mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors
                  ${isSelected ? 'bg-indigo-500 border-indigo-500' : 'border-slate-600'}
                `}>
                  {isSelected && <div className="w-2 h-2 bg-white rounded-sm" />}
                </div>
                <span>{assumption}</span>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            onClick={runSimulation}
            disabled={selectedAssumptions.size === 0 || isSimulating}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs uppercase tracking-wider transition-all
              ${selectedAssumptions.size === 0 
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : isSimulating 
                  ? 'bg-indigo-800 text-indigo-200 cursor-wait'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-900/20'}
            `}
          >
            {isSimulating ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
            {isSimulating ? 'Simulating...' : 'Run Simulation'}
          </button>
        </div>

        <AnimatePresence>
          {simulationResult && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 pt-6 border-t border-indigo-500/20"
            >
              <h4 className="text-xs font-mono uppercase text-indigo-400 mb-3 flex items-center gap-2">
                <ArrowRight size={14} /> Counterfactual Result
              </h4>
              <div className="prose prose-invert prose-sm max-w-none bg-slate-900/50 p-4 rounded-lg border border-indigo-500/10">
                <div className="whitespace-pre-wrap text-slate-200">
                  {simulationResult.replace(/##/g, '').trim()}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WhatIfAnalysis;