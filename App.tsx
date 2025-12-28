import React, { useState, useRef } from 'react';
import { Send, Sparkles, AlertCircle, Users, BrainCircuit, Scale, History, Save, Check, AlertTriangle } from 'lucide-react';
import { AgentRole, AgentResponse, SynthesisResponse, ProcessingStatus, SavedDecision } from './types';
import { AGENTS } from './constants';
import { runAgent, runSynthesis } from './services/geminiService';
import { saveDecision } from './services/historyService';
import AgentViewer from './components/AgentViewer';
import SynthesisView from './components/SynthesisView';
import DecisionSnapshot from './components/DecisionSnapshot';
import CollapsibleSection from './components/CollapsibleSection';
import ExportMenu from './components/ExportMenu';
import HistoryModal from './components/HistoryModal';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<ProcessingStatus>('IDLE');
  const [agentResponses, setAgentResponses] = useState<Record<AgentRole, AgentResponse | undefined>>({
    OPTIMIST: undefined,
    SKEPTIC: undefined,
    REALIST: undefined,
    CONTRARIAN: undefined,
    EXPERT: undefined
  });
  const [synthesis, setSynthesis] = useState<SynthesisResponse | null>(null);
  
  // History State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);

  const isSynthesizingRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || status !== 'IDLE' && status !== 'COMPLETED') return;

    setStatus('ANALYZING');
    setLastSavedId(null);
    setAgentResponses({
      OPTIMIST: undefined,
      SKEPTIC: undefined,
      REALIST: undefined,
      CONTRARIAN: undefined,
      EXPERT: undefined
    });
    setSynthesis(null);
    isSynthesizingRef.current = false;

    const roles = Object.keys(AGENTS) as AgentRole[];
    const promises = roles.map(role => runAgent(role, query));

    const results = await Promise.all(promises);
    
    const newResponses = {} as Record<AgentRole, AgentResponse>;
    results.forEach(r => {
      newResponses[r.role] = r;
    });
    setAgentResponses(newResponses);

    setStatus('SYNTHESIZING');
    isSynthesizingRef.current = true;
    
    const synthesisResult = await runSynthesis(query, results);
    setSynthesis(synthesisResult);
    setStatus('COMPLETED');
    isSynthesizingRef.current = false;
  };

  const handleSave = () => {
    if (synthesis && status === 'COMPLETED') {
      const saved = saveDecision(query, synthesis, agentResponses);
      setLastSavedId(saved.id);
    }
  };

  const handleLoadHistory = (decision: SavedDecision) => {
    setQuery(decision.query);
    setAgentResponses(decision.agentResponses);
    setSynthesis(decision.synthesis);
    setStatus('COMPLETED');
    setLastSavedId(decision.id); // Assume loaded means "saved" state matches
    setIsHistoryOpen(false);
  };

  const isProcessing = status === 'ANALYZING' || status === 'SYNTHESIZING';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-cyan-500/30 font-sans">
      
      <HistoryModal 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)} 
        onLoadDecision={handleLoadHistory}
      />

      {/* Navbar / Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <Sparkles className="text-cyan-400" size={20} />
             <h1 className="text-xl font-bold tracking-tight text-slate-100">Pramāṇa</h1>
             <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">AI Decision Judge</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              <History size={16} />
              <span className="hidden sm:inline">History</span>
            </button>
            <div className="text-xs text-slate-500 font-mono hidden sm:block border-l border-slate-800 pl-4">
              MULTI-AGENT REASONING ENGINE
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Explainer Section (Static) */}
        <section className="mb-16">
           <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-4">The AI Decision Judge</h2>
              <p className="text-slate-400 max-w-2xl mx-auto">
                 Pramāṇa is not a chatbot. It simulates a tribunal of 5 expert agents to debate your problem, identify risks, and deliver an adjudicated verdict.
              </p>
           </div>
           
           <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { icon: Users, title: 'Tribunal Debate', desc: '5 distinct personas independently argue the case from conflicting angles.' },
                { icon: Scale, title: 'Adjudicated Verdict', desc: 'A Meta-Reasoning Judge weighs the evidence to issue a final ruling.' },
                { icon: AlertTriangle, title: 'Risk Stress-Testing', desc: 'Explicitly identifies assumptions that could cause the plan to fail.' }
              ].map((item, i) => (
                <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex flex-col items-center text-center">
                   <div className="p-3 bg-slate-800 rounded-lg mb-4 text-cyan-400">
                      <item.icon size={24} />
                   </div>
                   <h3 className="font-semibold text-slate-200 mb-2">{item.title}</h3>
                   <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
           </div>
        </section>

        {/* Input & Comparison Section */}
        <section className="max-w-5xl mx-auto mb-16 grid lg:grid-cols-3 gap-8 items-start">
           {/* Input Area */}
           <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                <div className="relative bg-slate-900 rounded-lg border border-slate-700 shadow-2xl p-1">
                  <div className="bg-slate-950 rounded-md p-4">
                     <label className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-wider">
                        Enter a strategic dilemma
                     </label>
                     <div className="flex gap-2">
                        <input
                          type="text"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="e.g. 'Should we delay the launch to add feature X?'"
                          className="flex-1 bg-transparent border-none text-white text-lg focus:ring-0 focus:outline-none placeholder-slate-700"
                          disabled={isProcessing}
                        />
                        <button
                          type="submit"
                          disabled={isProcessing || !query.trim()}
                          className={`
                            px-6 rounded-md font-semibold flex items-center gap-2 transition-all duration-300
                            ${isProcessing || !query.trim() 
                              ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                              : 'bg-cyan-600 text-white hover:bg-cyan-500'}
                          `}
                        >
                          {isProcessing ? <span className="animate-pulse">Reasoning...</span> : <Send size={18} />}
                        </button>
                     </div>
                  </div>
                </div>
              </form>
              <p className="mt-3 text-center text-xs text-slate-500">
                 Best for: Strategic trade-offs, investment decisions, and complex dilemmas.
              </p>

              {/* Status Indicator */}
              {(status === 'ANALYZING' || status === 'SYNTHESIZING') && (
                <div className="mt-8 p-4 bg-slate-900/50 border border-slate-800 rounded-lg flex items-center justify-center gap-3">
                   <div className="relative">
                      <div className="w-3 h-3 bg-cyan-400 rounded-full animate-ping absolute"></div>
                      <div className="w-3 h-3 bg-cyan-500 rounded-full relative"></div>
                   </div>
                   <span className="text-sm font-mono text-cyan-400">
                      {status === 'ANALYZING' ? 'TRIBUNAL IN SESSION...' : 'JUDGE IS DELIBERATING...'}
                   </span>
                </div>
              )}
           </div>

           {/* Comparison Card */}
           <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-sm">
              <h4 className="font-bold text-slate-200 mb-4 pb-2 border-b border-slate-800">System Capabilities</h4>
              <div className="space-y-4">
                 <div>
                    <span className="text-emerald-400 font-bold block mb-1">Pramāṇa Is:</span>
                    <ul className="space-y-1 text-slate-400">
                       <li className="flex gap-2"><span className="text-emerald-500">✓</span> A Multi-Agent Tribunal</li>
                       <li className="flex gap-2"><span className="text-emerald-500">✓</span> Evidence-Based Judge</li>
                       <li className="flex gap-2"><span className="text-emerald-500">✓</span> Risk Analyzer</li>
                    </ul>
                 </div>
                 <div>
                    <span className="text-rose-400 font-bold block mb-1">Pramāṇa Is NOT:</span>
                    <ul className="space-y-1 text-slate-400">
                       <li className="flex gap-2"><span className="text-rose-500">✕</span> A Chatbot</li>
                       <li className="flex gap-2"><span className="text-rose-500">✕</span> A Search Engine</li>
                       <li className="flex gap-2"><span className="text-rose-500">✕</span> A Content Generator</li>
                    </ul>
                 </div>
              </div>
           </div>
        </section>

        {/* Results Area */}
        {status !== 'IDLE' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* Results Header with Export & Save */}
            {status === 'COMPLETED' && (
               <div className="flex justify-end items-center gap-2 mb-2">
                 <button
                    onClick={handleSave}
                    disabled={!!lastSavedId}
                    className={`
                      flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-medium transition-colors
                      ${lastSavedId 
                        ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400 cursor-default' 
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'}
                    `}
                 >
                    {lastSavedId ? <Check size={14} /> : <Save size={14} />}
                    {lastSavedId ? 'Saved' : 'Save Decision'}
                 </button>
                 <ExportMenu 
                    query={query} 
                    synthesis={synthesis!} 
                    agentResponses={agentResponses} 
                 />
               </div>
            )}

            <div className="grid lg:grid-cols-3 gap-8">
               {/* Sticky Snapshot (Always Visible) */}
               <div className="lg:col-span-1">
                  <div className="sticky top-24">
                     <DecisionSnapshot 
                        synthesis={synthesis || { content: '', loading: true }}
                        isLoading={status === 'SYNTHESIZING' || status === 'ANALYZING'}
                     />
                  </div>
               </div>

               {/* Collapsible Sections Column */}
               <div className="lg:col-span-2 space-y-4">
                  
                  {/* 1. Agent Reasoning (Collapsed by default, but shows spinner when loading) */}
                  <CollapsibleSection 
                    title="Tribunal Reasoning (Agents)" 
                    icon={Users} 
                    defaultExpanded={false}
                    isLoading={status === 'ANALYZING'}
                    headerRight={
                      status === 'ANALYZING' ? <span className="text-xs text-cyan-500 font-mono animate-pulse">AGENTS DEBATING...</span> : null
                    }
                  >
                     <AgentViewer responses={agentResponses} status={status} />
                  </CollapsibleSection>

                  {/* 2. Meta-Reasoning & Others (Handled by SynthesisView) */}
                  <SynthesisView 
                    synthesis={synthesis || { content: '', loading: true }} 
                    isLoading={status === 'SYNTHESIZING'} 
                    query={query}
                    agentResponses={agentResponses}
                  />
                  
               </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
};

export default App;