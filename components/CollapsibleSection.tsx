import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, LucideIcon, Loader2 } from 'lucide-react';

interface CollapsibleSectionProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
  isLoading?: boolean;
  headerRight?: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  icon: Icon,
  children,
  defaultExpanded = false,
  className = "",
  isLoading = false,
  headerRight
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // If loading state changes to true, we might want to auto-expand, 
  // but strictly adhering to user defaults is usually better UX unless it's the primary feedback mechanism.
  // Here we just show the loading spinner in the header.

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition-all duration-300 ${isExpanded ? 'border-slate-700 shadow-md' : ''} ${className}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between bg-slate-900/50 hover:bg-slate-800/50 transition-colors"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isExpanded ? 'bg-cyan-950/30 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Icon size={18} />}
          </div>
          <div className="text-left">
            <h3 className={`font-semibold text-sm ${isExpanded ? 'text-slate-200' : 'text-slate-400'}`}>{title}</h3>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {headerRight}
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-slate-500"
          >
            <ChevronDown size={20} />
          </motion.div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
          >
            <div className="p-6 border-t border-slate-800 bg-slate-900/30">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CollapsibleSection;
