import React, { useEffect, useState } from 'react';
import { X, Trash2, Clock, ArrowRight, Search } from 'lucide-react';
import { SavedDecision } from '../types';
import { getHistory, deleteDecision, clearHistory } from '../services/historyService';
import { motion, AnimatePresence } from 'framer-motion';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDecision: (decision: SavedDecision) => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, onLoadDecision }) => {
  const [history, setHistory] = useState<SavedDecision[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      setHistory(getHistory());
    }
  }, [isOpen]);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory(deleteDecision(id));
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all history?')) {
      clearHistory();
      setHistory([]);
    }
  };

  const filteredHistory = history.filter(item => 
    item.query.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.verdict.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="text-cyan-400" size={20} />
            <h2 className="text-lg font-bold text-white">Decision History</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        {/* Search & Actions */}
        <div className="p-4 border-b border-slate-800 flex gap-4">
           <div className="relative flex-1">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
             <input 
               type="text" 
               placeholder="Search past decisions..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
             />
           </div>
           {history.length > 0 && (
             <button 
               onClick={handleClear}
               className="px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/30 border border-transparent hover:border-rose-900 rounded-lg transition-colors"
             >
               Clear All
             </button>
           )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Clock size={40} className="mx-auto mb-4 opacity-20" />
              <p>No decision history found.</p>
              <p className="text-xs mt-2">Analyses you save will appear here.</p>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No matching results.
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div 
                key={item.id}
                onClick={() => onLoadDecision(item)}
                className="group p-4 bg-slate-800/30 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/30 rounded-xl transition-all cursor-pointer relative"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-slate-200 pr-8 line-clamp-1">{item.query}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                    <button 
                      onClick={(e) => handleDelete(e, item.id)}
                      className="text-slate-600 hover:text-rose-400 p-1 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                
                <p className="text-sm text-slate-400 line-clamp-2 mb-3 leading-relaxed">
                  {item.verdict.replace(/\*\*/g, '')}
                </p>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                     <span className="text-slate-500">Confidence:</span>
                     <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-cyan-400" 
                          style={{ width: `${item.confidenceScore * 100}%` }}
                        />
                     </div>
                     <span className="font-mono text-cyan-400">{(item.confidenceScore * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex items-center gap-1 text-cyan-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    View Analysis <ArrowRight size={12} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default HistoryModal;