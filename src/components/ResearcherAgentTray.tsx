/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Play, Terminal, Database, ShieldAlert, Sparkles, BookOpen, Layers } from 'lucide-react';

interface ReasonStep {
  step: string;
  timestamp: string;
  type: 'info' | 'sandbox' | 'action' | 'success';
}

interface ResearcherAgentTrayProps {
  reasoningTrace: ReasonStep[];
  sandboxLog: string[];
  statsSummary?: {
    pValue?: number;
    tStat?: number;
    isSignificant: boolean;
    analysisType: string;
  };
  onRunSandbox: () => void;
  isRunningSandbox: boolean;
  scientificContext: string;
}

export default function ResearcherAgentTray({
  reasoningTrace,
  sandboxLog,
  statsSummary,
  onRunSandbox,
  isRunningSandbox,
  scientificContext,
}: ResearcherAgentTrayProps) {
  const [activeTab, setActiveTab] = useState<'reasoning' | 'sandbox'>('reasoning');

  return (
    <div className="bg-white/70 backdrop-blur-sm border border-[#1A1A1A]/10 rounded-lg p-5 space-y-5" id="research_agent_panel">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#1A1A1A]" />
          <h3 className="font-sans font-bold tracking-widest uppercase text-xs text-[#1A1A1A]">
            Autonomous Co-pilot
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <span className="font-mono text-[9px] text-[#1A1A1A]/60">
            Active: {scientificContext}
          </span>
        </div>
      </div>

      {/* Stats Summary Panel */}
      <div className="bg-[#1A1A1A]/5 rounded p-4 border border-[#1A1A1A]/5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#1A1A1A]/70" />
            <span className="text-[11px] font-bold text-[#1A1A1A]/80 uppercase tracking-wider">Calculated Significance</span>
          </div>
          {statsSummary?.isSignificant ? (
            <span className="text-[9px] bg-[#E63946] text-white px-2 py-0.5 rounded font-bold uppercase tracking-widest">
              Significant (p &lt; 0.05)
            </span>
          ) : (
            <span className="text-[9px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold uppercase tracking-widest">
              ns (p &gt; 0.05)
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-2.5 bg-white border border-[#1A1A1A]/10 rounded">
            <div className="text-[9px] font-bold text-[#1A1A1A]/50 uppercase tracking-widest mb-0.5">Statistical p-Value</div>
            <div className="font-bold text-[#1A1A1A] text-xs">
              {statsSummary?.pValue !== undefined ? statsSummary.pValue.toExponential(4) : 'N/A'}
            </div>
          </div>
          <div className="p-2.5 bg-white border border-[#1A1A1A]/10 rounded">
            <div className="text-[9px] font-bold text-[#1A1A1A]/50 uppercase tracking-widest mb-0.5">Computed T-Stat / R</div>
            <div className="font-bold text-[#1A1A1A] text-xs">
              {statsSummary?.tStat !== undefined ? statsSummary.tStat.toFixed(2) : 'N/A'}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#1A1A1A]/60 pt-1">
          <span>Test: {statsSummary?.analysisType || 'Biochemical Correlation'}</span>
          <button
            onClick={onRunSandbox}
            disabled={isRunningSandbox}
            className="flex items-center gap-1.5 text-[#E63946] hover:text-[#E63946]/80 font-bold uppercase tracking-wider text-[10px] cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3 h-3 fill-current" />
            {isRunningSandbox ? 'Running...' : 'Re-run Sandbox'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#1A1A1A]/10 text-[10px] tracking-widest uppercase font-bold">
        <button
          onClick={() => setActiveTab('reasoning')}
          className={`flex-1 pb-2 text-center border-b-2 transition cursor-pointer ${
            activeTab === 'reasoning'
              ? 'border-[#1A1A1A] text-[#1A1A1A]'
              : 'border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
          }`}
        >
          Reasoning Trace (Manus)
        </button>
        <button
          onClick={() => setActiveTab('sandbox')}
          className={`flex-1 pb-2 text-center border-b-2 transition cursor-pointer ${
            activeTab === 'sandbox'
              ? 'border-[#1A1A1A] text-[#1A1A1A]'
              : 'border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
          }`}
        >
          Python Sandbox Environment
        </button>
      </div>

      {/* Selected Tab Content */}
      <div className="min-h-[220px] max-h-[300px] overflow-y-auto pr-1">
        {activeTab === 'reasoning' ? (
          <div className="space-y-4">
            {reasoningTrace.map((event, idx) => {
              let typeBg = 'bg-[#1A1A1A]/5 text-[#1A1A1A]';
              if (event.type === 'success') typeBg = 'bg-[#E63946]/5 text-[#E63946] border border-[#E63946]/10';
              if (event.type === 'sandbox') typeBg = 'bg-blue-50 text-blue-700 border border-blue-100';
              if (event.type === 'action') typeBg = 'bg-indigo-50 text-indigo-700 border border-indigo-100';

              return (
                <div key={idx} className="flex gap-2.5 items-start text-xs leading-relaxed">
                  <div className="mt-1 flex flex-col items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    {idx < reasoningTrace.length - 1 && (
                      <span className="w-px h-12 bg-[#1A1A1A]/10 mt-1" />
                    )}
                  </div>
                  <div className={`flex-1 p-2.5 rounded ${typeBg}`}>
                    <div className="flex justify-between items-center mb-1 text-[9px] font-mono opacity-80">
                      <span className="capitalize font-bold">{event.type} Log</span>
                      <span>{event.timestamp}</span>
                    </div>
                    <p className="font-serif italic text-[#1A1A1A]/80">{event.step}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#1A1A1A] rounded p-3.5 border border-[#1A1A1A]/5 space-y-3 font-mono text-[11px] text-[#F4F2EF]">
            <div className="flex items-center justify-between border-b border-[#F4F2EF]/10 pb-2 mb-2 text-[#F4F2EF]/40">
              <span className="flex items-center gap-1.5 text-[9px]">
                <Terminal className="w-3.5 h-3.5 text-[#E63946]" />
                Python Virtual Sandbox (Python Execution)
              </span>
              <span className="text-[9px]">main.py</span>
            </div>
            <pre className="overflow-x-auto select-all leading-normal text-[#F4F2EF] bg-black/20 p-2 rounded">
              {sandboxLog.filter(line => !line.startsWith('>>>') && !line.includes('Log')).join('\n')}
            </pre>
            <div className="pt-2 border-t border-[#F4F2EF]/10 text-[9px] text-[#F4F2EF]/40 leading-normal space-y-1">
              <div className="text-[#E63946] font-bold">Terminal Stdout logs:</div>
              {sandboxLog.filter(line => line.startsWith('>>>') || line.includes('Log') || line.includes('Mean') || line.includes('p-value')).map((log, idx) => (
                <div key={idx} className="truncate">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Smart Prompts section representing Opal and self-healing layout loop */}
      <div className="p-3.5 bg-[#E63946]/5 rounded border border-[#E63946]/10 flex gap-2.5 items-start text-xs text-[#1A1A1A]">
        <Sparkles className="w-4 h-4 text-[#E63946] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-[#E63946]">Scientist Suggestion</span>
          <p className="leading-relaxed text-[11px] text-slate-600">
            Based on the calculated fold change index in {scientificContext}, I recommend checking activation cascades downstairs to apoptosis receptors. Or type "Add apoptotic receptor" to let me branch automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
