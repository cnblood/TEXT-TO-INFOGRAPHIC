/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GitBranch, ReviewerComment } from '../types';
import { GitCommit, GitFork, ArrowLeftRight, Check, Sparkles, MessageSquare, Plus } from 'lucide-react';

interface VersionManagerProps {
  branches: GitBranch[];
  currentBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onReviewerFeedback: (comment: string) => void;
  onAddCustomBranch: (name: string, description: string) => void;
  reviewerComments: ReviewerComment[];
  onResolveComment: (commentId: string) => void;
  isProcessingFeedback: boolean;
}

export default function VersionManager({
  branches,
  currentBranchId,
  onSelectBranch,
  onReviewerFeedback,
  onAddCustomBranch,
  reviewerComments,
  onResolveComment,
  isProcessingFeedback
}: VersionManagerProps) {
  const [feedbackInput, setFeedbackInput] = useState('');
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchDesc, setNewBranchDesc] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isDiffMode, setIsDiffMode] = useState(false);
  const [diffTargetBranchId, setDiffTargetBranchId] = useState('');

  const activeBranch = branches.find((b) => b.id === currentBranchId) || branches[0];
  const targetDiffBranch = branches.find((b) => b.id === diffTargetBranchId);

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackInput.trim()) return;
    onReviewerFeedback(feedbackInput);
    setFeedbackInput('');
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    onAddCustomBranch(newBranchName, newBranchDesc);
    setNewBranchName('');
    setNewBranchDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm border border-[#1A1A1A]/10 rounded-lg p-5 space-y-5" id="git_vvs_panel">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
        <div className="flex items-center gap-2">
          <GitFork className="w-4 h-4 text-[#1A1A1A]" />
          <h3 className="font-sans font-bold tracking-widest uppercase text-xs text-[#1A1A1A]">
            Git for Figures (VVS)
          </h3>
        </div>
        <span className="font-mono text-[9px] bg-[#1A1A1A] text-[#F4F2EF] px-1.5 py-0.5 rounded font-bold">
          Branches: {branches.length}
        </span>
      </div>

      {/* Git Tree Diagram */}
      <div className="bg-[#1A1A1A] rounded p-3 text-[11px] font-mono text-[#F4F2EF] space-y-1">
        <div className="text-[#F4F2EF]/40 mb-1">// Structural Figure Diff</div>
        {branches.map((b, idx) => {
          const isCurrent = b.id === currentBranchId;
          return (
            <div key={b.id} className="flex items-center gap-1.5">
              <span className={isCurrent ? 'text-[#E63946]' : 'text-[#F4F2EF]/20'}>{idx === 0 ? '●' : ' └── ●'}</span>
              <span
                onClick={() => onSelectBranch(b.id)}
                className={`cursor-pointer hover:underline transition ${isCurrent ? 'text-white font-bold underline' : 'text-[#F4F2EF]/70'}`}
              >
                {b.name}
              </span>
              <span className="text-[#F4F2EF]/30 text-[9px]">({b.id.slice(0, 5)})</span>
            </div>
          );
        })}
      </div>

      {/* Version Branches Selector list */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-widest">
            Select Active Branch
          </label>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1 text-[11px] font-bold text-[#E63946] hover:text-[#E63946]/80 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Branch
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleCreateBranch} className="bg-[#1A1A1A]/5 p-3 rounded border border-[#1A1A1A]/10 space-y-2 mt-1">
            <input
              type="text"
              placeholder="Branch Name (e.g. reviewer_edits)"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#1A1A1A]/20 rounded text-xs bg-white text-[#1A1A1A] focus:outline-[#1A1A1A]"
              required
            />
            <input
              type="text"
              placeholder="Brief rationale"
              value={newBranchDesc}
              onChange={(e) => setNewBranchDesc(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#1A1A1A]/20 rounded text-xs bg-white text-[#1A1A1A] focus:outline-[#1A1A1A]"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-2 py-1 text-[10px] text-[#1A1A1A]/60 hover:text-[#1A1A1A]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-2.5 py-1 bg-[#1A1A1A] text-white rounded text-[10px] font-semibold"
              >
                Create
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
          {branches.map((b) => {
            const isCurrent = b.id === currentBranchId;
            return (
              <button
                key={b.id}
                onClick={() => onSelectBranch(b.id)}
                className={`w-full text-left p-2.5 rounded border text-xs flex justify-between items-start transition ${
                  isCurrent
                    ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white font-medium'
                    : 'border-[#1A1A1A]/5 bg-white/40 hover:bg-black/5 text-[#1A1A1A]'
                }`}
              >
                <div className="truncate pr-2">
                  <div className="flex items-center gap-1.5">
                    <GitCommit className={`w-3.5 h-3.5 ${isCurrent ? 'text-[#E63946]' : 'text-slate-400'}`} />
                    <span className="font-serif italic text-sm">{b.name}</span>
                  </div>
                  <p className={`text-[10px] truncate mt-0.5 ${isCurrent ? 'text-white/70' : 'text-slate-400'}`}>{b.description}</p>
                </div>
                <span className={`text-[9px] shrink-0 font-mono ${isCurrent ? 'text-white/55' : 'text-slate-400'}`}>{b.timestamp}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Difference Mode / comparative slider */}
      <div className="border border-[#1A1A1A]/10 rounded p-3 bg-white/40 space-y-2">
        <button
          onClick={() => {
            setIsDiffMode(!isDiffMode);
            if (!diffTargetBranchId && branches.length > 1) {
              const other = branches.find((b) => b.id !== currentBranchId);
              if (other) setDiffTargetBranchId(other.id);
            }
          }}
          className={`w-full py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-2 border transition cursor-pointer ${
            isDiffMode
              ? 'bg-[#E63946] border-[#E63946] text-white'
              : 'bg-white border-[#1A1A1A]/15 text-[#1A1A1A] hover:bg-black/5'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          {isDiffMode ? 'Close Comparative View' : 'Compare Side-by-Side'}
        </button>

        {isDiffMode && (
          <div className="space-y-1 mt-1 text-xs">
            <label className="text-[9px] font-bold text-[#1A1A1A]/40 uppercase tracking-widest">
              Compare with Branch
            </label>
            <select
              value={diffTargetBranchId}
              onChange={(e) => setDiffTargetBranchId(e.target.value)}
              className="w-full p-1.5 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded text-xs focus:outline-none"
            >
              {branches
                .filter((b) => b.id !== currentBranchId)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>

      {/* Reviewer Critiques & Feedback Module (Layer 5) */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-widest flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-[#1A1A1A]" />
          Reviewer Critiques & Branching
        </label>

        {/* Rebuttal Comment Form */}
        <form onSubmit={handleSubmitFeedback} className="space-y-2">
          <textarea
            placeholder='Type reviewer feedback (e.g., "Add cell apoptosis step at the bottom of oncology model and set CaMKII to deep red").'
            value={feedbackInput}
            onChange={(e) => setFeedbackInput(e.target.value)}
            disabled={isProcessingFeedback}
            className="w-full text-xs p-2.5 border border-[#1A1A1A]/15 rounded bg-white text-[#1A1A1A] min-h-[75px] max-h-[140px] focus:outline-[#1A1A1A] disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isProcessingFeedback || !feedbackInput.trim()}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 disabled:bg-slate-300 text-white rounded text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isProcessingFeedback ? 'Branching & Resolving...' : 'Auto-Branch on Critique'}
          </button>
        </form>

        {/* Comments Queue */}
        <div className="space-y-2 max-h-[130px] overflow-y-auto pr-1 text-xs">
          {reviewerComments.length === 0 ? (
            <p className="text-[11px] text-[#1A1A1A]/45 italic text-center py-2">
              No pending reviewer feedback comments.
            </p>
          ) : (
            reviewerComments.map((comment) => (
              <div
                key={comment.id}
                className="p-2.5 rounded border border-[#E63946]/20 bg-white/50 space-y-1.5 relative text-[#1A1A1A]"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#1A1A1A]/70 text-[10px] uppercase tracking-widest">
                    {comment.reviewer}
                  </span>
                  <span className="text-[9px] text-[#1A1A1A]/40 font-mono">{comment.timestamp}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#1A1A1A] italic font-serif">
                  "{comment.comment}"
                </p>
                {comment.status === 'pending' ? (
                  <button
                    onClick={() => onResolveComment(comment.id)}
                    className="flex items-center gap-1 px-1.5 py-0.5 border border-[#E63946]/30 text-[#E63946] hover:bg-[#E63946]/5 rounded text-[10px] font-bold transition ml-auto cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    Resolve automatically
                  </button>
                ) : (
                  <div className="flex items-center gap-1 text-[10px] text-emerald-700 ml-auto justify-end font-bold">
                    <Check className="w-3 h-3" /> Resolved in Branch
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
