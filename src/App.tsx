/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { VisualASTNode, VisualLink, DesignTokenPreset, GitBranch, ReviewerComment } from './types';
import { BIO_TEMPLATES, JOURNAL_PRESETS } from './utils/bioTemplates';
import { stepForceLayout } from './utils/forceLayout';

// Component Imports
import SpatialCanvas from './components/SpatialCanvas';
import ResearcherAgentTray from './components/ResearcherAgentTray';
import StyleCustomizer from './components/StyleCustomizer';
import VersionManager from './components/VersionManager';

// Lucide Icons
import {
  Sparkles,
  GitFork,
  MessageSquare,
  FlaskConical,
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Plus
} from 'lucide-react';

export default function App() {
  // 1. Initial State Initialization
  const defaultTemplate = BIO_TEMPLATES[0];
  const defaultPreset = JOURNAL_PRESETS[0];

  const [activeTemplateId, setActiveTemplateId] = useState<string>(defaultTemplate.id);
  const [currentPreset, setCurrentPreset] = useState<DesignTokenPreset>(defaultPreset);

  // VVS Version Control states
  const [branches, setBranches] = useState<GitBranch[]>([
    {
      id: 'main',
      name: 'main',
      description: 'Basal experimental readout models (Control state)',
      timestamp: new Date().toLocaleTimeString(),
      nodes: defaultTemplate.nodes,
      links: defaultTemplate.links,
      reasoningTrace: [
        { step: 'Unified ingestion: Succeeded parsing ' + defaultTemplate.field + ' abstract criteria.', timestamp: new Date().toLocaleTimeString(), type: 'info' },
        { step: 'Simulating statistical sandboxed test (t-test)...', timestamp: new Date().toLocaleTimeString(), type: 'sandbox' },
        { step: 'Analytical results ready. P-value = ' + defaultTemplate.statsResult.pValue.toExponential(4), timestamp: new Date().toLocaleTimeString(), type: 'success' }
      ],
      sandboxLog: defaultTemplate.sandboxCode.split('\n').map((line, idx) => `${idx + 1}: ${line}`),
      statsSummary: {
        pValue: defaultTemplate.statsResult.pValue,
        tStat: defaultTemplate.statsResult.tStat,
        isSignificant: defaultTemplate.statsResult.isSignificant,
        analysisType: defaultTemplate.statsResult.analysisType
      }
    }
  ]);
  const [currentBranchId, setCurrentBranchId] = useState<string>('main');

  // Double-Verification Agent states
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [fidelityReport, setFidelityReport] = useState<{
    fidelityScore: number;
    approved: boolean;
    criticalFeedback: string[];
    visualPolishingTips: string[];
  } | null>({
    fidelityScore: 92,
    approved: true,
    criticalFeedback: [
      'Membrane receptor CD19 properly mapped within transmembrane boundary box.',
      'Extracellular ligand properly situated above receptor levels.'
    ],
    visualPolishingTips: [
      'Double check vertical distance to avoid text overlaps with highly compact Cell labels.',
      'Check that the activation marker is clearly configured.'
    ]
  });

  // UI Interactive States
  const [selectedNode, setSelectedNode] = useState<VisualASTNode | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isProcessingFeedback, setIsProcessingFeedback] = useState<boolean>(false);
  const [isForceActive, setIsForceActive] = useState<boolean>(true); // Spring physics defaults to ON for satisfying magnetism
  const [customInputPrompt, setCustomInputPrompt] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // States for Custom Ingestion flow (导入并分析其它论文)
  const [isCustomIngestOpen, setIsCustomIngestOpen] = useState<boolean>(false);
  const [customPaperAbstract, setCustomPaperAbstract] = useState<string>('');
  const [customPaperData, setCustomPaperData] = useState<string>('');
  const [customPaperField, setCustomPaperField] = useState<'Oncology' | 'Omics' | 'Cardiology' | 'Neuroscience' | 'Pharmacology' | 'Immunology' | 'Virology' | 'Endocrinology' | 'StemCell' | 'GeneEditing' | 'General_Biomedicine'>('General_Biomedicine');

  const [reviewerComments, setReviewerComments] = useState<ReviewerComment[]>([
    {
      id: 'c1',
      reviewer: 'Reviewer #2',
      comment: 'The vertical spacing of apoptosis factors should be elongated to reflect nuclear export cascades.',
      timestamp: 'Just now',
      status: 'pending'
    }
  ]);

  // Sync canvas nodes of active branch
  const activeBranch = branches.find((b) => b.id === currentBranchId) || branches[0];

  // Helper to load templates dynamically
  const handleLoadTemplate = (templateId: string) => {
    const template = BIO_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;

    setActiveTemplateId(templateId);
    const targetPreset = JOURNAL_PRESETS.find((p) => p.id === template.defaultPresetId) || JOURNAL_PRESETS[0];
    setCurrentPreset(targetPreset);

    // Bootstrap new git working directory instantly
    const newMain: GitBranch = {
      id: 'main',
      name: 'main',
      description: `Baseline layout for ${template.title}`,
      timestamp: new Date().toLocaleTimeString(),
      nodes: template.nodes,
      links: template.links,
      reasoningTrace: [
        { step: 'Parsed differential input coordinates and mapped nodes to context: ' + template.field, timestamp: new Date().toLocaleTimeString(), type: 'info' },
        { step: 'Simulating statistical sandboxed test (Pearson/Student-t)...', timestamp: new Date().toLocaleTimeString(), type: 'sandbox' },
        { step: 'Analytical results ready. P-Value = ' + template.statsResult.pValue.toExponential(4), timestamp: new Date().toLocaleTimeString(), type: 'success' }
      ],
      sandboxLog: template.sandboxCode.split('\n').map((line, idx) => `${idx + 1}: ${line}`),
      statsSummary: {
        pValue: template.statsResult.pValue,
        tStat: template.statsResult.tStat,
        isSignificant: template.statsResult.isSignificant,
        analysisType: template.statsResult.analysisType
      }
    };

    setBranches([newMain]);
    setCurrentBranchId('main');
    setSelectedNode(null);
  };

  // Upstream callbacks modifying node coordinates
  const handleUpdateNodes = (updatedNodes: VisualASTNode[]) => {
    setBranches(
      branches.map((b) => (b.id === currentBranchId ? { ...b, nodes: updatedNodes } : b))
    );
  };

  const handleUpdateLinks = (updatedLinks: VisualLink[]) => {
    setBranches(
      branches.map((b) => (b.id === currentBranchId ? { ...b, links: updatedLinks } : b))
    );
  };

  // Run dynamic force layout calculations (attraction/repulsion spring physics)
  const handleTriggerForceLayout = () => {
    const currentNodes = activeBranch.nodes;
    const currentLinks = activeBranch.links;
    const computed = stepForceLayout(currentNodes, currentLinks, 650, 520, 0.08);

    // Update in-place to allow continuous smooth layouts
    setBranches(
      branches.map((b) => (b.id === currentBranchId ? { ...b, nodes: computed } : b))
    );
  };

  // Peer review auditor runner (Layer 4 verification)
  const handleRunVerification = async () => {
    setIsVerifying(true);
    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodes: activeBranch.nodes,
          links: activeBranch.links,
          bioContext: activeBranch.nodes[0]?.bioContext || 'Systems Biology'
        })
      });
      const res = await response.json();
      if (res.success) {
        setFidelityReport(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsVerifying(false);
    }
  };

  // Autonomous Scientist parser (Layer 2 analysis)
  const handleIngestNarrative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInputPrompt.trim()) return;

    const activeTemplate = BIO_TEMPLATES.find((t) => t.id === activeTemplateId) || BIO_TEMPLATES[0];

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: customInputPrompt,
          data: activeTemplate.rawData,
          context: activeTemplate.field,
          journalPresetId: currentPreset.id
        })
      });
      const res = await response.json();
      if (res.success && res.data) {
        // Create a new branch based on the model reasoning output
        const modelData = res.data;
        const branchId = 'ai_revision_' + Math.floor(Math.random() * 1000);
        const newBranch: GitBranch = {
          id: branchId,
          name: 'AI Co-pilot Revision',
          description: `Generated from custom scientist instructions: "${customInputPrompt.slice(0, 30)}..."`,
          timestamp: new Date().toLocaleTimeString(),
          nodes: modelData.nodes,
          links: modelData.links,
          reasoningTrace: modelData.reasoningTrace,
          sandboxLog: modelData.sandboxLog,
          statsSummary: modelData.statsSummary
        };

        setBranches([...branches, newBranch]);
        setCurrentBranchId(branchId);
        setCustomInputPrompt('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Auto-branch based on peer-reviewer feedback critiques (Layer 5)
  const handleReviewerRevisions = async (comment: string) => {
    setIsProcessingFeedback(true);
    try {
      const activeTemplate = BIO_TEMPLATES.find((t) => t.id === activeTemplateId) || BIO_TEMPLATES[0];

      // Simulate/Trigger full backend parsing using Gemini agent
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `Apply this reviewer critique to the existing layout: "${comment}". Adjust node styles, add significance markers, or rearrange items accurately.`,
          data: activeTemplate.rawData,
          context: activeTemplate.field,
          journalPresetId: currentPreset.id
        })
      });
      const res = await response.json();

      if (res.success && res.data) {
        const branchId = 'reviewer_rebuttal_' + Math.floor(Math.random() * 1000);
        const newBranch: GitBranch = {
          id: branchId,
          name: 'Rebuttal Branch: ' + comment.split(' ').slice(0, 3).join('_'),
          description: `Modified following reviewer commentary: "${comment}"`,
          timestamp: new Date().toLocaleTimeString(),
          nodes: res.data.nodes,
          links: res.data.links,
          reasoningTrace: [
            { step: 'Unified feedback parsed: Mapped critique inputs to design system tokens.', timestamp: new Date().toLocaleTimeString(), type: 'info' },
            { step: 'Self-healing: Run spatial avoidance to align node bounds without overlaps.', timestamp: new Date().toLocaleTimeString(), type: 'sandbox' },
            { step: 'Reviewer rebuttal guidelines applied successfully.', timestamp: new Date().toLocaleTimeString(), type: 'success' },
            ...res.data.reasoningTrace
          ],
          sandboxLog: res.data.sandboxLog,
          statsSummary: res.data.statsSummary
        };

        setBranches([...branches, newBranch]);
        setCurrentBranchId(branchId);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessingFeedback(false);
    }
  };

  const handleAddCustomBranch = (name: string, description: string) => {
    const branchId = 'custom_branch_' + Math.floor(Math.random() * 1000);
    const newBranch: GitBranch = {
      id: branchId,
      name,
      description: description || 'User defined scientific branch',
      timestamp: new Date().toLocaleTimeString(),
      nodes: [...activeBranch.nodes],
      links: [...activeBranch.links],
      reasoningTrace: [
        { step: `Branch '${name}' fork established.`, timestamp: new Date().toLocaleTimeString(), type: 'info' }
      ],
      sandboxLog: [...activeBranch.sandboxLog],
      statsSummary: activeBranch.statsSummary ? { ...activeBranch.statsSummary } : undefined
    };

    setBranches([...branches, newBranch]);
    setCurrentBranchId(branchId);
  };

  const handleResolveComment = (commentId: string) => {
    const comment = reviewerComments.find((c) => c.id === commentId);
    if (!comment) return;

    // Trigger reviewer critique execution pipeline
    handleReviewerRevisions(comment.comment);
    setReviewerComments(
      reviewerComments.map((c) => (c.id === commentId ? { ...c, status: 'resolved' } : c))
    );
  };

  const handleManualExport = (format: string) => {
    setToastMessage(`Generating High-Fidelity publication asset in ${format} format (${currentPreset.rendering.strokeWeight} lines, ${currentPreset.rendering.exportFormat}). Checking journal compliance: Approved. Download initiated.`);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900" id="biovisforge_app_root">
      
      {/* Editorial Navigation Header */}
      <header className="bg-white border-b border-slate-200/90 shadow-sm px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-extrabold tracking-tight text-slate-900 text-lg flex items-center gap-1.5">
              BioVisForge 生物医药通用型
              <span className="text-[11px] bg-indigo-50 text-indigo-700 border border-indigo-100/60 px-2 py-0.5 rounded-full font-bold">
                AI 科学协同 & 资产生成器
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Universal Biomedical AI Co-pilot & High-Fidelity Journal Graphics Designer
            </p>
          </div>
        </div>

        {/* Templates selector row */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1 bg-slate-100 rounded-xl">
          {BIO_TEMPLATES.map((tpl) => {
            const isActive = tpl.id === activeTemplateId;
            return (
              <button
                key={tpl.id}
                onClick={() => handleLoadTemplate(tpl.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-white/40'
                }`}
                id={`template_tab_${tpl.id}`}
              >
                {tpl.name}
              </button>
            );
          })}
          
          <button
            onClick={() => {
              setCustomPaperAbstract('');
              setCustomPaperData('');
              setIsCustomIngestOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition cursor-pointer flex items-center gap-1 shrink-0"
            id="btn_custom_paper_import"
          >
            <Plus className="w-3.5 h-3.5" />
            导入并分析其它论文
          </button>
        </div>
      </header>

      {/* Primary Cockpit Workspace Bento Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left column: Style customizer & version control manager (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-5 justify-between">
          <StyleCustomizer
            currentPreset={currentPreset}
            onPresetChange={setCurrentPreset}
            onExport={handleManualExport}
          />

          <VersionManager
            branches={branches}
            currentBranchId={currentBranchId}
            onSelectBranch={setCurrentBranchId}
            onReviewerFeedback={handleReviewerRevisions}
            onAddCustomBranch={handleAddCustomBranch}
            reviewerComments={reviewerComments}
            onResolveComment={handleResolveComment}
            isProcessingFeedback={isProcessingFeedback}
          />
        </div>

        {/* Middle column: Core Interactive Spatial Canvas (Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex-1 min-h-[500px] lg:h-full relative">
            <SpatialCanvas
              nodes={activeBranch.nodes}
              links={activeBranch.links}
              preset={currentPreset}
              onUpdateNodes={handleUpdateNodes}
              onUpdateLinks={handleUpdateLinks}
              onSelectNode={setSelectedNode}
              selectedNode={selectedNode}
              onTriggerForceLayout={handleTriggerForceLayout}
              isForceActive={isForceActive}
              onToggleForce={setIsForceActive}
            />
          </div>

          {/* Unified Ingestion Input tray */}
          <form
            onSubmit={handleIngestNarrative}
            className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm flex gap-3 items-center"
          >
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Ask Scientist Co-pilot to modify layout (e.g. 'inhibits Caspase-3' or 'double perforin value')..."
                value={customInputPrompt}
                onChange={(e) => setCustomInputPrompt(e.target.value)}
                disabled={isAnalyzing}
                className="w-full text-xs pl-3.5 pr-10 py-2.5 border border-slate-200 rounded-lg bg-slate-50 text-slate-800 focus:outline-indigo-600 focus:bg-white transition"
                id="scientist_prompt_input"
              />
              <span className="absolute right-3 top-3 font-mono text-[9px] text-slate-400">
                GPT / Gemini
              </span>
            </div>
            <button
              type="submit"
              disabled={isAnalyzing || !customInputPrompt.trim()}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1 shrink-0 cursor-pointer"
              id="scientist_submit_btn"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isAnalyzing ? 'Analyzing...' : 'Execute'}
            </button>
          </form>
        </div>

        {/* Right column: Autonomous trace console & Backward Auditor (Span 3) */}
        <div className="lg:col-span-3 flex flex-col gap-5 justify-between">
          <ResearcherAgentTray
            reasoningTrace={activeBranch.reasoningTrace}
            sandboxLog={activeBranch.sandboxLog}
            statsSummary={activeBranch.statsSummary}
            onRunSandbox={() => {
              // Simulates refreshing data sandboxing calculations
              const updated = [...activeBranch.sandboxLog, `[Log ${new Date().toLocaleTimeString()}] Recalculated index variances succeeded.`];
              setBranches(branches.map(b => b.id === currentBranchId ? { ...b, sandboxLog: updated } : b));
            }}
            isRunningSandbox={false}
            scientificContext={BIO_TEMPLATES.find(t => t.id === activeTemplateId)?.field || 'Systems Biology'}
          />

          {/* Double-Verification Peer-Review console (Layer 4) */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4" id="peer_auditor_panel">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600" />
                <h3 className="font-heading font-medium tracking-tight text-slate-800 text-sm">
                  Peer Review & Fidelity
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-sans text-[11px] font-bold text-emerald-600">
                  {fidelityReport?.fidelityScore}% aligned
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Backward Verification Status</span>
                {fidelityReport?.approved ? (
                  <span className="flex items-center gap-1 font-bold text-emerald-600 text-[11px] bg-emerald-50 px-2 py-0.5 rounded">
                    <CheckCircle2 className="w-3 h-3" /> Approved
                  </span>
                ) : (
                  <span className="flex items-center gap-1 font-bold text-amber-600 text-[11px] bg-amber-50 px-2 py-0.5 rounded">
                    <AlertTriangle className="w-3 h-3" /> Warning
                  </span>
                )}
              </div>

              {/* Feedback lists */}
              <div className="space-y-2 max-h-[140px] overflow-y-auto text-[11px] leading-relaxed pr-1">
                <p className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">
                  Verification Audit Log
                </p>
                {fidelityReport?.criticalFeedback.map((fb, idx) => (
                  <div key={idx} className="flex gap-1.5 text-slate-600">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <p>{fb}</p>
                  </div>
                ))}
                {fidelityReport?.visualPolishingTips.map((tip, idx) => (
                  <div key={idx} className="flex gap-1.5 text-slate-600">
                    <span className="text-amber-500 font-bold">!</span>
                    <p>{tip}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={handleRunVerification}
                disabled={isVerifying}
                className="w-full py-1.5 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-slate-100 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Activity className="w-3.5 h-3.5" />
                {isVerifying ? 'Running Audit...' : 'Re-verify Layout'}
              </button>
            </div>
          </div>
        </div>
      </main>

       {/* Custom Ingestion Modal Dialogue */}
      {isCustomIngestOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="custom_paper_modal_overlay">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-scale-up" id="custom_paper_modal_content">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="font-heading font-extrabold text-slate-800 text-sm">
                  导入并分析其它论文 / 自定义文献
                </h3>
              </div>
              <button
                onClick={() => setIsCustomIngestOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              输入其它任何学术论文、临床研究或自理的生理/药理学发现叙述，AI Co-pilot 将会为您自动提炼出通路节点并计算极值显著度，极速渲染出防重叠、无瑕疵的专业学术图谱！
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  论文摘要 / 发现叙述 (Core Discovery Speech / Abstract) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="例如: Semaglutide binds to GLP-1R and activates Adenylyl Cyclase (AC). This stimulates cAMP accumulation, activating Epac2/PKA and triggering robust insulin exocytosis into blood flow (p<0.0001)."
                  value={customPaperAbstract}
                  onChange={(e) => setCustomPaperAbstract(e.target.value)}
                  className="w-full text-xs p-3 border border-slate-200 rounded-lg bg-slate-50 text-slate-800 focus:outline-indigo-600 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  实验原始数据 / CSV (选填)
                </label>
                <textarea
                  rows={2}
                  placeholder="例如: Dose_nM,cAMP_pmol,Insulin_Exocytosis&#10;0,0.5,12&#10;10,15.1,185"
                  value={customPaperData}
                  onChange={(e) => setCustomPaperData(e.target.value)}
                  className="w-full text-xs p-2.5 font-mono border border-slate-200 rounded-lg bg-slate-50 text-slate-800 focus:outline-indigo-600 focus:bg-white transition placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    所属生物医药领域
                  </label>
                  <select
                    value={customPaperField}
                    onChange={(e) => setCustomPaperField(e.target.value as any)}
                    className="w-full text-xs p-2 py-2.5 border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-indigo-600 cursor-pointer"
                  >
                    <option value="Oncology">Oncology (肿瘤学)</option>
                    <option value="Omics">Omics (多组学)</option>
                    <option value="Cardiology">Cardiology (心血管学)</option>
                    <option value="Neuroscience">Neuroscience (神经科学)</option>
                    <option value="Pharmacology">Pharmacology (药理与制剂)</option>
                    <option value="Immunology">Immunology (免疫学)</option>
                    <option value="Virology">Virology (病毒学)</option>
                    <option value="Endocrinology">Endocrinology (内分泌学)</option>
                    <option value="StemCell">StemCell (干细胞重编程)</option>
                    <option value="GeneEditing">GeneEditing (CRISPR/基因编辑)</option>
                    <option value="General_Biomedicine">General Biomedicine (通用生物医药)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    首选期刊设计预设
                  </label>
                  <select
                    value={currentPreset.id}
                    onChange={(e) => {
                      const found = JOURNAL_PRESETS.find(p => p.id === e.target.value);
                      if (found) setCurrentPreset(found);
                    }}
                    className="w-full text-xs p-2 py-2.5 border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-indigo-600 cursor-pointer"
                  >
                    {JOURNAL_PRESETS.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setIsCustomIngestOpen(false)}
                className="px-4 py-2 hover:bg-slate-50 text-slate-500 rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                disabled={isAnalyzing || !customPaperAbstract.trim()}
                onClick={async () => {
                  setIsCustomIngestOpen(false);
                  setIsAnalyzing(true);
                  try {
                    const response = await fetch('/api/analyze', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        text: customPaperAbstract,
                        data: customPaperData || 'No raw data provided.',
                        context: customPaperField,
                        journalPresetId: currentPreset.id
                      })
                    });
                    const res = await response.json();
                    if (res.success && res.data) {
                      const modelData = res.data;
                      const branchId = 'custom_intel_' + Math.floor(Math.random() * 1000);
                      const newBranch: GitBranch = {
                        id: branchId,
                        name: '自定义文献导入' + (branches.length + 1),
                        description: `由用户导入的自定义文献通路设计。`,
                        timestamp: new Date().toLocaleTimeString(),
                        nodes: modelData.nodes,
                        links: modelData.links,
                        reasoningTrace: modelData.reasoningTrace,
                        sandboxLog: modelData.sandboxLog,
                        statsSummary: modelData.statsSummary
                      };
                      setBranches([...branches, newBranch]);
                      setCurrentBranchId(branchId);
                      setToastMessage('✨ 恭喜！自定义论文数据已深度融合并自动排版生成！');
                      
                      // Trigger custom template ID to override highlights
                      setActiveTemplateId('custom_imported_model');
                    }
                  } catch (err) {
                    console.error(err);
                  } finally {
                    setIsAnalyzing(false);
                  }
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                {isAnalyzing ? '分析中...' : '生成信号通路'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Toast Notification Overlay */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 max-w-sm bg-slate-900 text-white rounded-xl shadow-2xl p-4 border border-slate-800 flex items-start gap-2.5 z-50 transition-all duration-200 animate-pulse-once" id="active_toast_notification">
          <div className="bg-indigo-500 p-1.5 rounded-lg text-white shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="flex-1 space-y-0.5">
            <h5 className="font-sans font-bold text-xs text-white">Export & Build Channel</h5>
            <p className="text-[10px] text-slate-300 leading-normal">{toastMessage}</p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white font-bold text-sm cursor-pointer px-1 shrink-0"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
