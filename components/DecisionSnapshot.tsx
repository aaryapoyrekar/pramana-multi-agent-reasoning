import React from 'react';
import { SynthesisResponse } from '../types';
import { Info, AlertTriangle, CheckCircle2, Scale } from 'lucide-react';

interface DecisionSnapshotProps {
  synthesis: SynthesisResponse;
  isLoading: boolean;
}

const DecisionSnapshot: React.FC<DecisionSnapshotProps> = ({ synthesis, isLoading }) => {
  if (isLoading) return (
     <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6 animate-pulse">
        <div className="h-4 bg-slate-800 rounded w-1/3 mb-4"></div>
        <div className="h-20 bg-slate-800/50 rounded mb-4"></div>
        <div className="flex gap-4">
           <div className="h-8 w-24 bg-slate-800 rounded"></div>
           <div className="h-8 w-24 bg-slate-800 rounded"></div>
        </div>
     </div>
  );

  if (!synthesis || !synthesis.content) return null;

  // Parsing Logic
  const content = synthesis.content;
  
  // 1. Verdict
  const verdictMatch = content.match(/## Executive Verdict\s+([\s\S]*?)(?=##|$)/);
  const verdict = verdictMatch ? verdictMatch[1].trim() : "Analysis Complete";

  // 2. Scores
  const scoreMatch = content.match(/Score:\*\*\s*([\d\.]+)/);
  const score = scoreMatch ? parseFloat(scoreMatch[1]) : 0;
  
  const disagreementMatch = content.match(/Disagreement Index:\*\*\s*(\w+)/);
  const disagreement = disagreementMatch ? disagreementMatch[1] : "Unknown";

  // 3. "Why This Decision Is Hard" (Extracted from Critical Risks/Counterarguments)
  const riskSectionMatch = content.match(/## Critical Counterarguments & Risks([\s\S]*?)(?=##|$)/);
  const riskText = riskSectionMatch ? riskSectionMatch[1].trim() : "";
  // Extract bullet points, clean them, and take top 3
  const difficultyPoints = riskText
    .split('\n')
    .map(line => line.replace(/^[-*]\s*/, '').trim())
    .filter(line => line.length > 0)
    .slice(0, 3);

  const getDisagreementColor = (level: string) => {
     if (level.includes('High')) return 'text-red-400 bg-red-950/30 border-red-500/30';
     if (level.includes('Medium')) return 'text-amber-400 bg-amber-950/30 border-amber-500/30';
     return 'text-emerald-400 bg-emerald-950/30 border-emerald-500/30';
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700 rounded-xl p-6 shadow-xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
        <CheckCircle2 size={100} />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <h3 className="text-[10px] font-mono uppercase text-slate-500 mb-3 tracking-widest flex items-center gap-2">
           Decision Snapshot
        </h3>
        
        {/* Verdict - High Contrast Box */}
        <div className="bg-slate-950/80 p-5 rounded-lg border border-slate-700/50 shadow-inner mb-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
            <div className="flex items-start gap-4 relative z-10">
                <div className="mt-1 p-2 bg-slate-900 rounded-full border border-slate-800 text-cyan-400">
                    <Scale size={20} />
                </div>
                <div>
                    <h4 className="text-xs font-bold text-cyan-500 uppercase tracking-wider mb-1">Final Verdict</h4>
                    <div className="text-lg md:text-xl font-bold text-white leading-relaxed">
                        {verdict}
                    </div>
                </div>
            </div>
        </div>

        {/* Metrics Row */}
        <div className="flex flex-wrap items-center gap-4 mb-8">
           {/* Confidence Meter */}
           <div className="flex-1 min-w-[200px] bg-slate-800/50 rounded-lg p-3 border border-slate-700">
              <div className="flex justify-between text-xs mb-1">
                 <div className="flex items-center gap-1.5 text-slate-400 group/conf">
                   <span>Confidence Score</span>
                   <Info size={12} className="cursor-help hover:text-cyan-400 transition-colors" />
                   <div className="absolute left-6 mb-2 bottom-full w-56 bg-slate-900 text-xs p-2 rounded shadow-xl border border-slate-700 opacity-0 group-hover/conf:opacity-100 transition pointer-events-none z-50 text-slate-300">
                      Confidence reflects evidence quality and agent disagreement — not certainty.
                   </div>
                 </div>
                 <span className="font-mono text-cyan-400">{(score * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                 <div 
                    className="bg-cyan-400 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${score * 100}%` }}
                 />
              </div>
           </div>

           {/* Disagreement Badge */}
           <div className={`px-4 py-2 rounded-lg border flex flex-col items-start ${getDisagreementColor(disagreement)}`}>
              <span className="text-[10px] uppercase opacity-70">Disagreement</span>
              <span className="font-bold text-sm">{disagreement}</span>
           </div>
        </div>

        {/* Why This Decision Is Hard Section */}
        <div className="border-t border-slate-800 pt-6">
           <h4 className="text-xs font-mono uppercase text-slate-400 mb-3 flex items-center gap-2">
              <AlertTriangle size={14} className="text-amber-400"/>
              Why This Decision Is Hard
           </h4>
           <ul className="space-y-2.5">
              {difficultyPoints.length > 0 ? (
                 difficultyPoints.map((point, i) => (
                    <li key={i} className="text-sm text-slate-300 flex items-start gap-2.5 leading-relaxed">
                       <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-500/50 flex-shrink-0" />
                       <span className="opacity-90">{point}</span>
                    </li>
                 ))
              ) : (
                 <li className="text-sm text-slate-500 italic">
                    No significant trade-offs or risks detected in the analysis.
                 </li>
              )}
           </ul>
        </div>

      </div>
    </div>
  );
};

export default DecisionSnapshot;