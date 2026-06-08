/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type NodeCategory = 'up' | 'down' | 'neutral';

export type NodeType = 
  | 'receptor' 
  | 'ligand' 
  | 'nucleus' 
  | 'protein' 
  | 'cell' 
  | 'organelle' 
  | 'data_point' 
  | 'pathway_step'
  | 'drug_delivery';

export interface VisualASTNode {
  id: string;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
  value?: number; // E.g., gene expression fold change or concentration
  category?: NodeCategory;
  significance?: string; // e.g., "p = 0.0031" or "p < 0.01"
  bioContext?: string; // e.g., "Oncology", "Omics", "Neuroscience", "Pharmacology", "Immunology", "Virology"
  description?: string;
  confidence?: number; // Percentage confidence from verification check
}

export interface VisualLink {
  id: string;
  source: string; // Node ID
  target: string; // Node ID
  relation: 'activates' | 'inhibits' | 'correlates' | 'transforms';
  label?: string;
  significance?: string; // "*", "**", "***", "ns"
  pVal?: number;
}

export interface DesignTokenPreset {
  id: string;
  name: string;
  description: string;
  colorPalette: {
    significantUp: string;
    significantDown: string;
    neutral: string;
    background: string;
    panelBg: string;
    text: string;
    textMuted: string;
    grid: string;
    accent: string;
  };
  typography: {
    mainFont: string;
    headingFont: string;
    sizeRatio: 'Golden_Ratio' | 'Linear' | 'Compact';
  };
  rendering: {
    strokeWeight: string; // e.g. "0.75pt"
    exportFormat: 'SVG_v1.1' | 'EPS_v3.2' | 'PDF_vector';
    labelAlignment: 'Smart_Avoidance' | 'Centered' | 'Offset';
  };
}

export interface GitBranch {
  id: string;
  name: string;
  description: string;
  timestamp: string;
  parentId?: string;
  nodes: VisualASTNode[];
  links: VisualLink[];
  reasoningTrace: { step: string; timestamp: string; type: 'info' | 'sandbox' | 'action' | 'success' }[];
  sandboxLog: string[];
  statsSummary?: {
    pValue?: number;
    tStat?: number;
    isSignificant: boolean;
    analysisType: string;
  };
}

export interface ReviewerComment {
  id: string;
  reviewer: string;
  comment: string;
  timestamp: string;
  status: 'pending' | 'resolved';
  targetBranchId?: string;
}

export interface AnalysisInput {
  text: string;
  data?: string; // CSV input from user
  context: 'Oncology' | 'Omics' | 'Cardiology' | 'Neuroscience' | 'Pharmacology' | 'Immunology' | 'Virology' | 'Endocrinology' | 'StemCell' | 'GeneEditing' | 'General_Biomedicine';
  journalPresetId: string;
}
