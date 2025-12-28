import React, { useState } from 'react';
import { Download, FileJson, FileText, File } from 'lucide-react';
import { SynthesisResponse, AgentResponse } from '../types';
import { generateJSON, generateMarkdown, generatePDF } from '../services/exportService';

interface ExportMenuProps {
  query: string;
  synthesis: SynthesisResponse;
  agentResponses: Record<string, AgentResponse | undefined>;
}

const ExportMenu: React.FC<ExportMenuProps> = ({ query, synthesis, agentResponses }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleExport = (type: 'json' | 'md' | 'pdf') => {
    switch (type) {
      case 'json':
        generateJSON(query, synthesis, agentResponses);
        break;
      case 'md':
        generateMarkdown(query, synthesis);
        break;
      case 'pdf':
        generatePDF(query, synthesis);
        break;
    }
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-300 transition-colors"
      >
        <Download size={14} />
        Export
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-slate-900 ring-1 ring-black ring-opacity-5 focus:outline-none border border-slate-700 z-20">
            <div className="py-1">
              <button
                onClick={() => handleExport('pdf')}
                className="group flex w-full items-center px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <File className="mr-3 h-4 w-4 text-rose-400" />
                Download PDF
              </button>
              <button
                onClick={() => handleExport('md')}
                className="group flex w-full items-center px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <FileText className="mr-3 h-4 w-4 text-cyan-400" />
                Download Markdown
              </button>
              <button
                onClick={() => handleExport('json')}
                className="group flex w-full items-center px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <FileJson className="mr-3 h-4 w-4 text-amber-400" />
                Export JSON
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ExportMenu;