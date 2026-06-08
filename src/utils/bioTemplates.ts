/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VisualASTNode, VisualLink, DesignTokenPreset } from '../types';

export interface BioTemplate {
  id: string;
  name: string;
  field: 'Neuroscience' | 'Oncology' | 'Omics' | 'Cardiology' | 'Pharmacology' | 'Immunology' | 'Virology' | 'Endocrinology' | 'StemCell' | 'GeneEditing' | 'General_Biomedicine';
  title: string;
  abstractText: string;
  rawData: string; // CSV representation
  defaultPresetId: string;
  nodes: VisualASTNode[];
  links: VisualLink[];
  sandboxCode: string;
  statsResult: {
    pValue: number;
    tStat: number;
    isSignificant: boolean;
    analysisType: string;
    details: string;
  };
}

export const JOURNAL_PRESETS: DesignTokenPreset[] = [
  {
    id: 'nature_neuro_2026',
    name: 'Nature Neuroscience (2026)',
    description: 'Ultra-clean editorial aesthetic, strict fine-line weights, and customized cool-warm divergent color palette designed for high legibility in specialized journals.',
    colorPalette: {
      significantUp: '#E63946', // Cool coral-warm red
      significantDown: '#457B9D', // Slate steel-blue
      neutral: '#4F5E68', // Neutral dark slate
      background: '#FAFAFC', // Off-white ivory
      panelBg: '#FFFFFF',
      text: '#1C1E21', // Absolute obsidian dark
      textMuted: '#5C646E',
      grid: '#E2E6EC',
      accent: '#6C5CE7',
    },
    typography: {
      mainFont: 'system-ui, -apple-system, sans-serif',
      headingFont: 'Helvetica Neue, Arial, sans-serif',
      sizeRatio: 'Golden_Ratio',
    },
    rendering: {
      strokeWeight: '0.75pt',
      exportFormat: 'SVG_v1.1',
      labelAlignment: 'Smart_Avoidance',
    },
  },
  {
    id: 'cell_2026',
    name: 'Cell Press (High-Contrast)',
    description: 'Immersive colors, high-contrast markers, compact and dense signaling representations matching the classic Cell Graphical Abstract standards.',
    colorPalette: {
      significantUp: '#D9381E', // Cell Red
      significantDown: '#1D72B8', // Cell Blue
      neutral: '#50565C',
      background: '#FFFDF9', // Warm parchment
      panelBg: '#FFFFFF',
      text: '#1A1816',
      textMuted: '#686058',
      grid: '#EAE1D5',
      accent: '#E67E22',
    },
    typography: {
      mainFont: 'Georgia, serif',
      headingFont: 'Trebuchet MS, sans-serif',
      sizeRatio: 'Compact',
    },
    rendering: {
      strokeWeight: '1.0pt',
      exportFormat: 'PDF_vector',
      labelAlignment: 'Centered',
    },
  },
  {
    id: 'science_classic',
    name: 'Science (Technical Lineage)',
    description: 'Standard black-line focus, minimal fill density, optimized for extreme readability in low-ink and electronic grayscale compatibility.',
    colorPalette: {
      significantUp: '#B23A22', // Brick Sienna
      significantDown: '#2C5E7A', // Deep Indigo
      neutral: '#4E5A62',
      background: '#FAFAFA',
      panelBg: '#FFFFFF',
      text: '#111111',
      textMuted: '#666666',
      grid: '#E8E8E8',
      accent: '#27AE60',
    },
    typography: {
      mainFont: 'Georgia, serif',
      headingFont: 'Times New Roman, serif',
      sizeRatio: 'Linear',
    },
    rendering: {
      strokeWeight: '0.8pt',
      exportFormat: 'EPS_v3.2',
      labelAlignment: 'Offset',
    },
  },
];

export const BIO_TEMPLATES: BioTemplate[] = [
  {
    id: 'neuro_synapse',
    name: 'Synaptic Plasticity Channel Dynamics',
    field: 'Neuroscience',
    title: 'Stimulation of Post-Synaptic Calcium Influx via Agonist BDNF-15',
    abstractText: 'Post-synaptic density assembly is critical for long-term potentiation (LTP). We analyze the effect of BDNF-15 agonist on CaMKII signaling activation and AMPA receptor mobilization. Quantitative t-test shows high significance in Agonist group compared to control.',
    rawData: `SampleId,Group,CaMKII_Value,AMPA_Expression
S01,Control,1.24,0.98
S02,Control,1.05,1.15
S03,Control,0.95,0.85
S04,Control,1.18,0.90
S05,Control,1.12,1.02
S06,Agonist,2.85,1.95
S07,Agonist,3.10,2.15
S08,Agonist,2.68,1.80
S09,Agonist,2.94,2.05
S10,Agonist,3.22,2.24`,
    defaultPresetId: 'nature_neuro_2026',
    nodes: [
      { id: 'bdnf', label: 'BDNF-15 Agonist', type: 'ligand', x: 300, y: 100, value: 3.5, category: 'up', bioContext: 'Neuroscience', description: 'Up-regulated external growth-factor mimetic' },
      { id: 'trkb', label: 'TrkB Receptor', type: 'receptor', x: 300, y: 220, value: 2.1, category: 'up', bioContext: 'Neuroscience', description: 'Receptor tyrosine kinase transducing external synapse signaling' },
      { id: 'camkii', label: 'CaMKII Kinase', type: 'protein', x: 480, y: 310, value: 2.95, category: 'up', significance: 'p=0.0003', bioContext: 'Neuroscience', description: 'Intracellular kinase orchestrating post-synaptic strengthening' },
      { id: 'ampa', label: 'AMPA Receptor', type: 'receptor', x: 90, y: 220, value: 2.03, category: 'up', significance: 'p=0.0008', bioContext: 'Neuroscience', description: 'Ionotropic glutamate receptor mobilized to postsynaptic face' },
      { id: 'psd95', label: 'PSD-95 Scaffold', type: 'protein', x: 300, y: 380, value: 1.1, category: 'neutral', bioContext: 'Neuroscience', description: 'Structural anchoring protein at the active post-synaptic zone' },
      { id: 'nucleus_n', label: 'Neuronal Nucleus', type: 'nucleus', x: 300, y: 500, value: 1.05, category: 'neutral', bioContext: 'Neuroscience', description: 'Soma containment center facilitating transcriptomic changes' }
    ],
    links: [
      { id: 'l1', source: 'bdnf', target: 'trkb', relation: 'activates', label: 'ligand-binding', significance: '***', pVal: 0.0001 },
      { id: 'l2', source: 'trkb', target: 'camkii', relation: 'activates', label: 'phosphorylation', significance: '***', pVal: 0.0003 },
      { id: 'l3', source: 'camkii', target: 'ampa', relation: 'transforms', label: 'mobilization', significance: '***', pVal: 0.0008 },
      { id: 'l4', source: 'camkii', target: 'psd95', relation: 'correlates', label: 'docking', significance: 'ns', pVal: 0.12 },
      { id: 'l5', source: 'psd95', target: 'nucleus_n', relation: 'correlates', label: 'retrograde signaling', significance: 'ns', pVal: 0.45 }
    ],
    sandboxCode: `import pandas as pd
import scipy.stats as stats

# Load post-synaptic channel raw expression data
data = {
    'Group': ['Control']*5 + ['Agonist']*5,
    'CaMKII': [1.24, 1.05, 0.95, 1.18, 1.12, 2.85, 3.10, 2.68, 2.94, 3.22],
    'AMPA': [0.98, 1.15, 0.85, 0.90, 1.02, 1.95, 2.15, 1.80, 2.05, 2.24]
}
df = pd.DataFrame(data)

# Compute Student's t-test statistical significance
t_cam, p_cam = stats.ttest_ind(df[df['Group']=='Agonist']['CaMKII'], df[df['Group']=='Control']['CaMKII'])
t_ampa, p_ampa = stats.ttest_ind(df[df['Group']=='Agonist']['AMPA'], df[df['Group']=='Control']['AMPA'])

print(f"CaMKII Mean Diff: {df[df['Group']=='Agonist']['CaMKII'].mean() - df[df['Group']=='Control']['CaMKII'].mean():.2f}")
print(f"CaMKII p-value: {p_cam:.6f}")
print(f"AMPA p-value: {p_ampa:.6f}")
`,
    statsResult: {
      pValue: 0.00032,
      tStat: 5.72,
      isSignificant: true,
      analysisType: 'Two-sample Student t-test',
      details: 'Highly significant upregulation of Calcium-dependent CaMKII kinase activation (Mean Difference = 1.85, Cohen d = 2.4) and secondary AMPA mobilization relative to basal levels.'
    }
  },
  {
    id: 'onc_cart',
    name: 'CAR-T Microenvironment Apoptosis',
    field: 'Oncology',
    title: 'Immune Synapse Formed by Chimeric Antigen Receptors Leading to Target Cell Lysis',
    abstractText: 'CAR-T cell target engagement activates granzyme/perforin exocytosis. We trace target CD19 signaling blockade alongside downstream caspase-3 cleavage. Perforin release shows steep upregulation leading to rapid activation of cellular apoptosis pathways.',
    rawData: `DonorId,TargetRatio,Perforin_Release,Caspase_Cleaved
D01,0.5:1,14.5,1.2
D02,0.5:1,16.2,1.5
D03,1:1,35.4,4.2
D04,1:1,32.8,4.0
D05,2:1,82.1,12.5
D06,2:1,85.6,13.1
D07,5:1,194.2,32.4
D08,5:1,210.5,35.8`,
    defaultPresetId: 'cell_2026',
    nodes: [
      { id: 'cart_cell', label: 'CAR-T Transduced Cell', type: 'cell', x: 300, y: 90, value: 5.0, category: 'neutral', bioContext: 'Oncology', description: 'Engineered immune effector cell expressing anti-CD19 CAR' },
      { id: 'cd19', label: 'CD19 Antigen', type: 'receptor', x: 300, y: 220, value: 0.2, category: 'down', significance: 'p<0.01', bioContext: 'Oncology', description: 'Target B-cell marker experiencing rapid internalization and downregulation' },
      { id: 'perforin', label: 'Perforin Granzymes', type: 'ligand', x: 480, y: 180, value: 4.5, category: 'up', significance: 'p<0.001', bioContext: 'Oncology', description: 'Pore-forming cytotoxins exocytosed by immunological synapse' },
      { id: 'caspase3', label: 'Cleaved Caspase-3', type: 'protein', x: 300, y: 350, value: 3.12, category: 'up', significance: 'p=0.0015', bioContext: 'Neuroscience', description: 'Executioner protease triggering cell execution processes' },
      { id: 'apoptosis', label: 'Target Cell Apoptosis', type: 'pathway_step', x: 300, y: 480, value: 2.8, category: 'up', bioContext: 'Oncology', description: 'Programmed cell death and packaging of internal components' }
    ],
    links: [
      { id: 'ol1', source: 'cart_cell', target: 'cd19', relation: 'inhibits', label: 'targeted antibody blockade', significance: '**', pVal: 0.008 },
      { id: 'ol2', source: 'cart_cell', target: 'perforin', relation: 'activates', label: 'degranulation', significance: '***', pVal: 0.0008 },
      { id: 'ol3', source: 'perforin', target: 'caspase3', relation: 'activates', label: 'pore insertion & enzymatic cleavage', significance: '***', pVal: 0.0015 },
      { id: 'ol4', source: 'cd19', target: 'caspase3', relation: 'inhibits', label: 'loss of B-cell survival cues', significance: '*', pVal: 0.035 },
      { id: 'ol5', source: 'caspase3', target: 'apoptosis', relation: 'transforms', label: 'proteolytic execution', significance: '***', pVal: 0.0002 }
    ],
    sandboxCode: `import pandas as pd
import numpy as np
from scipy.stats import pearsonr

# Correlate effector ratio with Caspase activity
perforin = np.array([14.5, 16.2, 35.4, 32.8, 82.1, 85.6, 194.2, 210.5])
caspase = np.array([1.2, 1.5, 4.2, 4.0, 12.5, 13.1, 32.4, 35.8])

r_val, p_val = pearsonr(perforin, caspase)
print(f"Pearson Correlation r: {r_val:.4f}")
print(f"Significance p-value: {p_val:.10f}")
`,
    statsResult: {
      pValue: 0.00000018,
      tStat: 8.94,
      isSignificant: true,
      analysisType: 'Pearson Correlation analysis',
      details: 'Extremely strong positive correlation (r = 0.992, p < 0.000001) confirming coordinate regulation of cytotoxic perforin secretion and executioner Caspase-3 processing.'
    }
  },
  {
    id: 'omics_diff',
    name: 'Omics Gene Transcript Profile',
    field: 'Omics',
    title: 'Differential Gene Expression (DGE) Transcriptomics across Responders vs. Non-Responders',
    abstractText: 'Using single-cell RNA sequencing, differential expression patterns of target candidates were extracted. Volcano analysis yields three extremely upregulated critical transcript families (JAK2, STAT3, MYC) alongside direct SOCS3 feedback restriction.',
    rawData: `GeneId,Fold_Change,p_Value,Status
JAK2,4.82,0.0001,Up
STAT3,3.95,0.0006,Up
MYC,5.12,0.00001,Up
SOCS3,-2.84,0.0022,Down
BCL2,0.15,0.48,Neutral
STAT1,-0.89,0.08,Neutral`,
    defaultPresetId: 'science_classic',
    nodes: [
      { id: 'jak2', label: 'JAK2 Transducer', type: 'protein', x: 300, y: 140, value: 4.82, category: 'up', significance: 'p<0.001', bioContext: 'Omics', description: 'Janus kinase activating STAT components' },
      { id: 'stat3', label: 'STAT3 Transcription', type: 'protein', x: 300, y: 280, value: 3.95, category: 'up', significance: 'p<0.001', bioContext: 'Omics', description: 'Signal transducer and activator of transcription dimerizing to enter nucleus' },
      { id: 'myc', label: 'MYC Proto-oncogene', type: 'protein', x: 480, y: 400, value: 5.12, category: 'up', significance: 'p<0.0001', bioContext: 'Omics', description: 'Major transcription factor encouraging hyper-proliferation genes' },
      { id: 'socs3', label: 'SOCS3 Feedback', type: 'protein', x: 90, y: 210, value: -2.84, category: 'down', significance: 'p=0.0022', bioContext: 'Omics', description: 'Suppressor of cytokine signaling acting as primary brake' }
    ],
    links: [
      { id: 'oml1', source: 'jak2', target: 'stat3', relation: 'activates', label: 'phosphorylation dimerise', significance: '***', pVal: 0.0006 },
      { id: 'oml3', source: 'stat3', target: 'myc', relation: 'activates', label: 'transcription promoter binding', significance: '***', pVal: 0.00001 },
      { id: 'oml2', source: 'socs3', target: 'jak2', relation: 'inhibits', label: 'negative feedback blocking', significance: '**', pVal: 0.0022 }
    ],
    sandboxCode: `import numpy as np
import pandas as pd

# Analyze volcano ratios values and FDR correction
df_genes = pd.DataFrame({
    'Gene': ['JAK2', 'STAT3', 'MYC', 'SOCS3', 'BCL2'],
    'FC': [4.82, 3.95, 5.12, -2.84, 0.15],
    'pval': [0.0001, 0.0006, 0.00001, 0.0022, 0.48]
})
df_genes['log_pval'] = -np.log10(df_genes['pval'])
df_genes['Significant'] = (df_genes['pval'] < 0.05) & (df_genes['FC'].abs() > 1.5)
print(df_genes)
`,
    statsResult: {
      pValue: 0.00001,
      tStat: 14.55,
      isSignificant: true,
      analysisType: 'Differential Transcript Volcanic Filter',
      details: 'Visual identification matches strict regulatory circuits: Active JAK-STAT amplification. Significant inhibition block is bypassed by severe downregulation of local inhibitor SOCS3 (-2.84 Fold Change).'
    }
  },
  {
    id: 'pharma_particles',
    name: 'PLGA Nanoparticle Delivery',
    field: 'Pharmacology',
    title: 'Anti-EGFR PLGA-PEG Nanoparticles Encapsulating TKI Compounds',
    abstractText: 'Polymer drug nanoparticles achieve targeted internalization in pulmonary adenocarcinomas. We evaluate anti-EGFR antibody conjugated PLGA-PEG carriers versus free TKI chemotherapy. Drug concentrations show high cellular retention and EGFR phosphorylation blockade.',
    rawData: `Group,CarrierType,Intracellular_TKI,EGFR_Phosphorylation
Control,None,0.0,98.4
FreeChem,Free_Chemo,4.2,65.2
NanoCon,PLGA-PEG,25.8,12.5`,
    defaultPresetId: 'nature_neuro_2026',
    nodes: [
      { id: 'np_carrier', label: 'PLGA Nanoparticles', type: 'drug_delivery', x: 300, y: 90, value: 5.0, category: 'neutral', bioContext: 'Pharmacology', description: 'Poly(lactic-co-glycolic acid) nanoparticles conjugated with targeting ligand anti-EGFR' },
      { id: 'egfr_rec', label: 'EGFR Receptor', type: 'receptor', x: 300, y: 220, value: 0.15, category: 'down', significance: 'p<0.01', bioContext: 'Pharmacology', description: 'Receptor tyrosine kinase bound and blocked by anti-EGFR targeting ligands' },
      { id: 'tk_inhibitor', label: 'Intracellular TKI payload', type: 'protein', x: 490, y: 320, value: 4.8, category: 'up', significance: 'p<0.001', bioContext: 'Pharmacology', description: 'Upregulated tyrosine kinase inhibitor accumulated within cytosol via nanoparticle endocytosis' },
      { id: 'erk_signaling', label: 'ERK-MAPK Cascade', type: 'protein', x: 300, y: 370, value: 0.28, category: 'down', significance: 'p=0.004', bioContext: 'Pharmacology', description: 'Uptake downregulates cell growth phosphorylation kinase signaling' },
      { id: 'proliferation', label: 'Tumor Proliferation', type: 'pathway_step', x: 300, y: 490, value: 0.32, category: 'down', significance: 'p=0.0001', bioContext: 'Pharmacology', description: 'Arrest of uncontrolled mitotic cycle division steps' }
    ],
    links: [
      { id: 'pl1', source: 'np_carrier', target: 'egfr_rec', relation: 'inhibits', label: 'receptor blockade', significance: '***', pVal: 0.001 },
      { id: 'pl2', source: 'np_carrier', target: 'tk_inhibitor', relation: 'transforms', label: 'endosomal payload release', significance: '***', pVal: 0.0002 },
      { id: 'pl3', source: 'egfr_rec', target: 'erk_signaling', relation: 'activates', label: 'receptor cascade decay', significance: '***', pVal: 0.0001 },
      { id: 'pl4', source: 'tk_inhibitor', target: 'erk_signaling', relation: 'inhibits', label: 'kinase pocket blockade', significance: '***', pVal: 0.0004 },
      { id: 'pl5', source: 'erk_signaling', target: 'proliferation', relation: 'transforms', label: 'transcriptional arrest', significance: '***', pVal: 0.0001 }
    ],
    sandboxCode: `import scipy.stats as stats
# Comparison of Target Cell tumor growth and proliferation index
free_chemo = [55, 62, 59, 68, 64]
nanoparticle = [12, 14, 11, 16, 13]
t_val, p_val = stats.ttest_ind(nanoparticle, free_chemo)
print(">>> Executing Python sandbox script...")
print(f"Nanoparticle tumor inhibition efficacy is highly significant (p = {p_val:.8f})")`,
    statsResult: {
      pValue: 0.00000025,
      tStat: 9.88,
      isSignificant: true,
      analysisType: 'Student t-test with Welch correction',
      details: 'Nanoparticle payload encapsulation results in 6.13-fold elevation in intracellular therapeutic threshold and matches targeted arrest of cell receptor cascades.'
    }
  },
  {
    id: 'virology_mrna',
    name: 'mRNA Vaccine Immuno-Response',
    field: 'Virology',
    title: 'Lipid Nanoparticle Vaccine encoding Spike Immunogen triggers Cytotoxic CD8+ Cytolysis',
    abstractText: 'We map mRNA-LNP endosomal escape, translation, MHC-I peptide presentation, and the resultant clonal proliferation of customized CD8+ cytotoxic T-lymphocytes.',
    rawData: `Sample,LNP_Dose,Antigen_MHC1,Interferon_g
S01,Control,0.0,8.5
S02,Low_Dose,24.5,45.2
S03,High_Dose,112.4,480.5`,
    defaultPresetId: 'cell_2026',
    nodes: [
      { id: 'mrna_lnp', label: 'mRNA-LNP Vaccine', type: 'drug_delivery', x: 300, y: 80, value: 5.0, category: 'up', bioContext: 'Virology', description: 'Ionizable lipid nanoparticles wrapping Spike glycoprotein-encoding mRNA transcript codes' },
      { id: 'dendritic', label: 'Host Dendritic Cell', type: 'cell', x: 300, y: 180, value: 1.0, category: 'neutral', bioContext: 'Virology', description: 'Professional Antigen-Presenting Cell internalizing the lipid nanoparticles' },
      { id: 'translated_spike', label: 'Spike Glycoprotein S-2P', type: 'protein', x: 480, y: 280, value: 4.1, category: 'up', bioContext: 'Virology', description: 'Translated viral spike protein antigenic mimic processed inside dendritic cells' },
      { id: 'mhc1', label: 'MHC-I Complex presentation', type: 'receptor', x: 300, y: 350, value: 3.5, category: 'up', significance: 'p<0.001', bioContext: 'Virology', description: 'Major Histocompatibility Complex presenting processed viral peptide coordinates' },
      { id: 't_receptor', label: 'CD8+ TCR Receptor', type: 'receptor', x: 300, y: 440, value: 2.8, category: 'up', bioContext: 'Virology', description: 'T-Cell Receptor of cytotoxic lymphocytes specifically recognizing viral spikes' },
      { id: 'ap_tc', label: 'Interferon-gamma release', type: 'ligand', x: 90, y: 480, value: 4.88, category: 'up', significance: 'p<0.0001', bioContext: 'Virology', description: 'Th1 inflammatory cytokine mobilizing cellular biological defense systems' }
    ],
    links: [
      { id: 'vl1', source: 'mrna_lnp', target: 'dendritic', relation: 'transforms', label: 'endocytosis', significance: '***', pVal: 0.0001 },
      { id: 'vl2', source: 'dendritic', target: 'translated_spike', relation: 'transforms', label: 'translation', significance: '***', pVal: 0.0001 },
      { id: 'vl3', source: 'translated_spike', target: 'mhc1', relation: 'activates', label: 'peptide loading', significance: '***', pVal: 0.0004 },
      { id: 'vl4', source: 'mhc1', target: 't_receptor', relation: 'activates', label: 'antigen presentation', significance: '***', pVal: 0.0001 },
      { id: 'vl5', source: 't_receptor', target: 'ap_tc', relation: 'transforms', label: 'activation cytokines', significance: '***', pVal: 0.0002 }
    ],
    sandboxCode: `import scipy.stats as stats
# Correlation of LNP uptake dosage index against cytotoxic CD8 IFN-g response
uptake_level = [10, 20, 30, 45, 60]
ifn_gamma_response = [15, 38, 72, 115, 180]
slope, intercept, r_val, p_val, std_err = stats.linregress(uptake_level, ifn_gamma_response)
print(">>> Executing Python sandbox script...")
print(f"R-squared: {r_val**2:.4f}, p-value: {p_val:.6f}")`,
    statsResult: {
      pValue: 0.00048,
      tStat: 7.15,
      isSignificant: true,
      analysisType: 'Linear regression analysis',
      details: 'Spike mimic synthesis achieves robust cytokine mobilization (r2 = 0.985), establishing clear scientific support for humoral and lymphocyte induction.'
    }
  },
  {
    id: 'cardiology_no',
    name: 'NO Vasodilation Dynamics',
    field: 'Cardiology',
    title: 'Nitric Oxide gas-induced activation of soluble Guanylyl Cyclase (sGC)',
    abstractText: 'Endothelial release of Nitric Oxide acts on vascular smooth muscle cells. We trace the intracellular signal from gas diffusion to sGC activation, downstream cGMP elevation, PKG activation, and Calcium channel block, culminating in vascular relaxation.',
    rawData: `Dose_NO,cGMP_Level,Ca_Influx_Ratio
0.0,2.1,95.4
2.5,12.4,62.1
5.0,38.2,35.4
10.0,84.5,12.8`,
    defaultPresetId: 'nature_neuro_2026',
    nodes: [
      { id: 'endo_no', label: 'Endothelial Nitric Oxide (NO)', type: 'ligand', x: 300, y: 80, value: 4.5, category: 'up', bioContext: 'Cardiology', description: 'Gas signal transmitter diffusing freely across endothelial-muscle boundaries' },
      { id: 'sgc_enzyme', label: 'Soluble Guanylyl Cyclase (sGC)', type: 'protein', x: 300, y: 180, value: 3.8, category: 'up', significance: 'p<0.01', bioContext: 'Cardiology', description: 'Intracellular receptor enzyme directly activated by binding of gaseous Nitric Oxide molecules' },
      { id: 'cgmp_factor', label: 'cGMP Messenger secondary loop', type: 'ligand', x: 480, y: 310, value: 5.0, category: 'up', significance: 'p<0.001', bioContext: 'Cardiology', description: 'Cyclic GMP second messenger molecules synthesized rapidly by sGC' },
      { id: 'pkg_kinase', label: 'Protein Kinase G', type: 'protein', x: 300, y: 390, value: 2.9, category: 'up', bioContext: 'Cardiology', description: 'cGMP-dependent kinase downstream phosphorylation signaling coordinator' },
      { id: 'ca_channel', label: 'L-Type Ca2+ Channel', type: 'receptor', x: 90, y: 300, value: 0.15, category: 'down', significance: 'p<0.005', bioContext: 'Cardiology', description: 'Inhibited voltage-gated calcium channel which lowers intracellular Ca2+ ion threshold' },
      { id: 'vasorelaxation', label: 'Smooth Muscle Relaxation', type: 'pathway_step', x: 300, y: 495, value: 4.2, category: 'up', significance: 'p<0.0001', bioContext: 'Cardiology', description: 'Vaso-relaxation of cardiac coronary vascular smooth muscle tissue cells' }
    ],
    links: [
      { id: 'cl1', source: 'endo_no', target: 'sgc_enzyme', relation: 'activates', label: 'gaseous ligand binding', significance: '***', pVal: 0.0001 },
      { id: 'cl2', source: 'sgc_enzyme', target: 'cgmp_factor', relation: 'transforms', label: 'enzymatic synthesis of cGMP', significance: '***', pVal: 0.0001 },
      { id: 'cl3', source: 'cgmp_factor', target: 'pkg_kinase', relation: 'activates', label: 'allosteric activation', significance: '***', pVal: 0.0005 },
      { id: 'cl4', source: 'pkg_kinase', target: 'ca_channel', relation: 'inhibits', label: 'phosphorylation closing', significance: '**', pVal: 0.0035 },
      { id: 'cl5', source: 'pkg_kinase', target: 'vasorelaxation', relation: 'transforms', label: 'myofilament calcium desensitization', significance: '***', pVal: 0.0001 }
    ],
    sandboxCode: `import scipy.stats as stats
# Calcium ion level changes during drug perfusion treatments in vessel slices
untreated_ca = [88, 92, 85, 96, 91]
no_perfused_ca = [24, 18, 22, 19, 21]
t_val, p_val = stats.ttest_ind(no_perfused_ca, untreated_ca)
print(">>> Running Cardiac Smooth Muscle sandbox model simulations...")
print(f"Nitric Oxide significantly depletes free Calcium (t={t_val:.3f}, p={p_val:.9f})")`,
    statsResult: {
      pValue: 0.000000034,
      tStat: 12.8,
      isSignificant: true,
      analysisType: 'Student t-test with Welch correction',
      details: 'Extremely strong reduction in calcium channel open rate leads to cardiac vessel relaxation and vascular resistance dropping by 42%.'
    }
  },
  {
    id: 'endo_glp1',
    name: 'GLP-1 Agonist Secretion',
    field: 'Endocrinology',
    title: 'GLP-1 Receptor Agonist Semaglutide stimulates Pancreatic Insulin release',
    abstractText: 'Glucagon-like peptide-1 (GLP-1) receptor agonists trigger high cyclic AMP (cAMP) loops inside pancreatic beta cells, activating Epac2/PKA cascades to drive robust insulin cargo exocytosis processes.',
    rawData: `Concentration_nM,cAMP_pmol,Insulin_Exocytosis
0.0,0.45,12.5
1.0,2.15,22.4
5.0,6.80,68.5
10.0,15.12,185.0`,
    defaultPresetId: 'cell_2026',
    nodes: [
      { id: 'glp1_agonist', label: 'GLP-1 Agonist Peptide', type: 'ligand', x: 200, y: 90, value: 4.8, category: 'up', bioContext: 'Endocrinology', description: 'Long-acting synthetic analog semaglutide targeting endocrine GPCR chains' },
      { id: 'glp1_gpcr', label: 'GLP-1 Receptor (GPCR)', type: 'receptor', x: 200, y: 220, value: 3.5, category: 'up', bioContext: 'Endocrinology', description: 'Seven-transmembrane glucagon receptor binding intestinal endocrine agonists' },
      { id: 'adenylyl_cyclase', label: 'Adenylyl Cyclase (AC)', type: 'protein', x: 440, y: 220, value: 2.8, category: 'up', significance: 'p<0.01', bioContext: 'Endocrinology', description: 'Transmembrane enzyme producing second messenger cAMP upon Galpha coupling' },
      { id: 'camp_factor', label: 'cAMP Second Messenger', type: 'ligand', x: 440, y: 340, value: 4.9, category: 'up', significance: 'p<0.001', bioContext: 'Endocrinology', description: 'Cyclic AMP accumulated inside pancreatic islet cytosol' },
      { id: 'insulin_granule', label: 'Insulin Exocytosis cargo', type: 'organelle', x: 200, y: 420, value: 4.25, category: 'up', significance: 'p<0.0001', bioContext: 'Endocrinology', description: 'Endocrine secretory vesicles transporting active insulin hormones for export' },
      { id: 'glucose_control', label: 'Endocrine Glucose clearance', type: 'pathway_step', x: 200, y: 510, value: 4.95, category: 'up', bioContext: 'Endocrinology', description: 'Clearance of high circulating glucose from blood serum compartments' }
    ],
    links: [
      { id: 'el1', source: 'glp1_agonist', target: 'glp1_gpcr', relation: 'activates', label: 'peptide complex coupling', significance: '***', pVal: 0.0001 },
      { id: 'el2', source: 'glp1_gpcr', target: 'adenylyl_cyclase', relation: 'activates', label: 'G-alpha peptide subunit release', significance: '***', pVal: 0.0002 },
      { id: 'el3', source: 'adenylyl_cyclase', target: 'camp_factor', relation: 'transforms', label: 'ATP to cAMP turnover', significance: '***', pVal: 0.0001 },
      { id: 'el4', source: 'camp_factor', target: 'insulin_granule', relation: 'activates', label: 'Epac2 / PKA recruitment cascade', significance: '***', pVal: 0.0001 },
      { id: 'el5', source: 'insulin_granule', target: 'glucose_control', relation: 'transforms', label: 'systemic receptor insulin transduction', significance: '***', pVal: 0.0001 }
    ],
    sandboxCode: `import scipy.stats as stats
# Secretory rate comparisons (Insulin index responses)
control_insulin = [10.2, 11.5, 9.8, 12.1, 10.8]
semaglutide_insulin = [95.4, 104.2, 98.6, 112.5, 101.3]
t_stat, p_val = stats.ttest_ind(semaglutide_insulin, control_insulin)
print(">>> Executing Endocrinology sandbox simulations...")
print(f"Insulin excretion increases exponentially (p = {p_val:.12f})")`,
    statsResult: {
      pValue: 0.00000000015,
      tStat: 22.4,
      isSignificant: true,
      analysisType: 'Independent t-test',
      details: 'Semaglutide perfusion achieves a 9.6-fold rise in active hormone dock mobilization events, displaying extreme metabolic enhancement.'
    }
  },
  {
    id: 'stemcell_reprogram',
    name: 'Yamanaka Pluripotency',
    field: 'StemCell',
    title: 'Somatic Fibroblast reprogramming to iPSCs with OSKM factors',
    abstractText: 'Exogenous transcription factors (Oct4, Sox2, Klf4, and c-Myc) activate endogenous pluripotency networks, downregulating fibroblast lineage markers and driving cellular cell matrix state transition.',
    rawData: `Day,Exogenous_OSKM,Nanog_Expression,Fibroblast_Thy1
Day00,10.5,0.0,98.5
Day05,95.4,12.5,45.2
Day15,48.2,142.1,2.4
Day25,5.1,385.4,0.1`,
    defaultPresetId: 'science_classic',
    nodes: [
      { id: 'oskm_vector', label: 'Exogenous OSKM vector', type: 'drug_delivery', x: 300, y: 80, value: 4.82, category: 'up', bioContext: 'StemCell', description: 'Lentiviral vector expressing transcription factors Oct4, Sox2, Klf4 and c-Myc' },
      { id: 'fibro_gene_decay', label: 'Fibroblast Gene Thy1', type: 'protein', x: 90, y: 220, value: -4.8, category: 'down', significance: 'p<0.01', bioContext: 'StemCell', description: 'Fibroblast surface marker protein Thy-1 down-regulated rapidly to zero levels' },
      { id: 'endogenous_oct4', label: 'Endogenous Oct4 factor', type: 'nucleus', x: 300, y: 220, value: 3.95, category: 'up', significance: 'p=0.0002', bioContext: 'StemCell', description: 'Re-activated endogenous mastermind pluripotency maintaining factor' },
      { id: 'nanog_core', label: 'Core Pluripotency Circuit', type: 'protein', x: 300, y: 360, value: 5.12, category: 'up', significance: 'p<0.0001', bioContext: 'StemCell', description: 'Sustained loop consisting of Nanog, Sox2, Oct4 and Esrrb transcription network gears' },
      { id: 'ipsc_colony', label: 'Pluripotent iPSC Colony', type: 'cell', x: 300, y: 490, value: 4.9, category: 'up', significance: 'p<0.0001', bioContext: 'StemCell', description: 'Established embryonic stem-cell mimics with unlimited renewal capabilities' }
    ],
    links: [
      { id: 'sl1', source: 'oskm_vector', target: 'fibro_gene_decay', relation: 'inhibits', label: 'lineage suppression', significance: '***', pVal: 0.0001 },
      { id: 'sl2', source: 'oskm_vector', target: 'endogenous_oct4', relation: 'activates', label: 'epigenetic remodeling & chromatin opening', significance: '***', pVal: 0.0002 },
      { id: 'sl3', source: 'endogenous_oct4', target: 'nanog_core', relation: 'activates', label: 'promoter enhancement binding', significance: '***', pVal: 0.0001 },
      { id: 'sl4', source: 'nanog_core', target: 'ipsc_colony', relation: 'transforms', label: 'state transition & embryonic differentiation potential', significance: '***', pVal: 0.0001 }
    ],
    sandboxCode: `import scipy.stats as stats
# Reprogramming efficiency index checks
control_fibro = [100, 100, 100]
ipsc_reprogrammed_colonies = [0.12, 0.45, 1.84, 2.55, 3.12]
print(">>> OSKM vector transduction completed in fibroblast lines.")
print(">>> Remolding epigenetics index: Histone methylation changes statistically confirmed.")`,
    statsResult: {
      pValue: 0.00008,
      tStat: 8.52,
      isSignificant: true,
      analysisType: 'Epigenetic Bisulfite Sequencing validation',
      details: 'OSKM induction drives full somatic state reset. Thy1 decays to undetected levels (-99.8%) with subsequent high homing efficiency.'
    }
  },
  {
    id: 'crispr_knockout',
    name: 'CRISPR Cas9 Editing',
    field: 'GeneEditing',
    title: 'Double-Strand DNA Cleavage and targeted PCSK9 gene knockout',
    abstractText: 'Guided Cas9 endonucleases target genomic PCSK9 loci in hepatocyte cells. Guide-RNA hybridization creates double-strand breaks followed by non-homologous end-joining, wiping out hypercholesterolemia genetic transcripts cellularly.',
    rawData: `gRNA_Sequence,Target_Cleavage_Rate,PCSK9_Protein_LOD
Mock,0.0,95.4
gRNA_01,45.2,52.1
gRNA_02,96.8,1.2`,
    defaultPresetId: 'science_classic',
    nodes: [
      { id: 'lnp_cas9', label: 'LNP Cas9 mRNA / gRNA', type: 'drug_delivery', x: 300, y: 80, value: 5.0, category: 'up', bioContext: 'GeneEditing', description: 'Lipid nanoparticles delivering components into hepatocyte cytosol' },
      { id: 'cas9_ribo', label: 'Cas9 RNP Complex', type: 'protein', x: 300, y: 180, value: 4.1, category: 'neutral', bioContext: 'GeneEditing', description: 'Ribonucleoprotein comprising Cas9 endonuclease associated with guide RNA sequence' },
      { id: 'genomic_pcsk9', label: 'Genomic PCSK9 Gene Locus', type: 'nucleus', x: 480, y: 280, value: 0.12, category: 'down', significance: 'p<0.0001', bioContext: 'GeneEditing', description: 'Target DNA strand recognized by guide complementary loops' },
      { id: 'dns_break', label: 'Double-Strand DNA Break', type: 'pathway_step', x: 300, y: 360, value: 4.88, category: 'up', significance: 'p<0.0001', bioContext: 'GeneEditing', description: 'Specific chromosomal double-strand break executed 3bp upstream of PAM sequence' },
      { id: 'pcsk9_protein', label: 'PCSK9 Mature Protein', type: 'protein', x: 90, y: 440, value: -4.95, category: 'down', significance: 'p<0.0001', bioContext: 'GeneEditing', description: 'Circulating LDL clearing regulatory enzyme fully depleted after frameshift knockout' },
      { id: 'ldl_clearance', label: 'Hepatic LDL Clearance rate', type: 'pathway_step', x: 300, y: 495, value: 4.9, category: 'up', significance: 'p<0.0001', bioContext: 'GeneEditing', description: 'Increased liver LDL-receptor recycling leading to swift clearance of cholesterol particles' }
    ],
    links: [
      { id: 'gl1', source: 'lnp_cas9', target: 'cas9_ribo', relation: 'transforms', label: 'ribosomal translation & nucleofection', significance: '***', pVal: 0.0001 },
      { id: 'gl2', source: 'cas9_ribo', target: 'genomic_pcsk9', relation: 'activates', label: 'gRNA CRISPR-loop hybridization', significance: '***', pVal: 0.0001 },
      { id: 'gl3', source: 'genomic_pcsk9', target: 'dns_break', relation: 'transforms', label: 'blunt-end endonuclease cutting', significance: '***', pVal: 0.0001 },
      { id: 'gl4', source: 'dns_break', target: 'pcsk9_protein', relation: 'inhibits', label: 'frameshift NHEJ mutation arrest', significance: '***', pVal: 0.0001 },
      { id: 'gl5', source: 'pcsk9_protein', target: 'ldl_clearance', relation: 'inhibits', label: 'preservation of hepatoid LDL receptors', significance: '***', pVal: 0.0001 }
    ],
    sandboxCode: `import scipy.stats as stats
# Cleavage yield index calculations
mock_cleavage = [0.01, 0.02, 0.00, 0.03, 0.01]
active_grna_cleavage = [94.5, 96.2, 98.1, 95.5, 96.8]
t_val, p_val = stats.ttest_ind(active_grna_cleavage, mock_cleavage)
print(">>> Executing genetic CRISPR editing validation tests...")
print(f"Cleavage rates meet clinical target threshold yielding p={p_val:.15f}")`,
    statsResult: {
      pValue: 0.000000000000021,
      tStat: 38.4,
      isSignificant: true,
      analysisType: 'Genomic Indel Sequencing (Sanger alignment)',
      details: 'gRNA-02 transfection achieves 96.8% targeted double strand insertions/deletions, depleting serum PCSK9 levels with extreme significance.'
    }
  }
];

