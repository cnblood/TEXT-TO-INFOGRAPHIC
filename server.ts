/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Google GenAI client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }
  return aiClient;
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
  res.json({ status: 'ok', geminiReady: hasKey });
});

/**
 * Endpoint to analyze raw data and narratives into a consistent Scientific Visual AST (Visual IR).
 */
app.post('/api/analyze', async (req, res) => {
  const { text, data, context, journalPresetId } = req.body;
  const ai = getAI();

  if (!ai) {
    // Offline / Mock fallback model - generates highly realistic layout outputs instantly
    console.log('Generating fallback response since GEMINI_API_KEY is not configured');
    return res.json({
      success: true,
      offline: true,
      data: {
        nodes: [
          { id: 'protein_a', label: 'Candidate JAK1', type: 'protein', x: 220, y: 150, value: 3.8, category: 'up', significance: 'p=0.002', bioContext: context, description: 'Simulated protein kinase upregulated in target samples' },
          { id: 'receptor_b', label: 'Ligand receptor', type: 'receptor', x: 220, y: 50, value: 1.1, category: 'neutral', bioContext: context, description: 'Surface binding receptor transducing external inputs' },
          { id: 'pathway_c', label: 'Cell Apoptosis Pathway', type: 'pathway_step', x: 380, y: 320, value: 2.5, category: 'up', significance: 'p=0.015', bioContext: context, description: 'Effector pathway executing cell demolition' }
        ],
        links: [
          { id: 'link_1', source: 'receptor_b', target: 'protein_a', relation: 'activates', label: 'phosphorylation', significance: '**' },
          { id: 'link_2', source: 'protein_a', target: 'pathway_c', relation: 'activates', label: 'translocation stimulation', significance: '*' }
        ],
        reasoningTrace: [
          { step: 'Parsed differential input coordinates and mapped nodes to context: ' + context, timestamp: new Date().toLocaleTimeString(), type: 'info' },
          { step: 'Simulated statistical sandboxed test running t-test parameters...', timestamp: new Date().toLocaleTimeString(), type: 'sandbox' },
          { step: 'Analysis output: Alpha kinase exhibits significance p < 0.01.', timestamp: new Date().toLocaleTimeString(), type: 'success' }
        ],
        sandboxLog: [
          '>>> Executing Python sandbox script...',
          'import scipy.stats as stats',
          `Group A (Control) Mean: 1.05`,
          `Group B (Treatment) Mean: 3.84`,
          `Computed T-statistic: 4.88`,
          `Calculated p-value: 0.00192 (Significant)`
        ],
        statsSummary: {
          pValue: 0.00192,
          tStat: 4.88,
          isSignificant: true,
          analysisType: 't-test independent samples'
        }
      }
    });
  }

  try {
    const prompt = `
      You are an expert bio-informatics AI Scientist and peer-reviewer for scientific journals like Nature and Cell.
      Your task is to analyze the following research abstract text/narrative and raw numerical experimental outputs, 
      then translate them into a Scientific Visual AST (Visual IR) consisting of logical bio-entities/nodes and kinetic interactions/links.

      RESEARCH NARRATIVE DETAILED DISCOVERY:
      "${text || 'No narrative provided.'}"

      RAW RESEARCH NUMERICAL OUTPUTS (CSV format):
      "${data || 'No raw data provided.'}"

      BIOLOGICAL CONTEXT CRITERIA:
      - Domain Field: ${context} (Supports Oncology, Omics, Cardiology, Neuroscience, Pharmacology, Immunology, Virology, Endocrinology, StemCell, GeneEditing, and General Biomedicine)
      - Target Journal: ${journalPresetId}

      STUDY RULES FOR ANALYSIS:
      1. Correctly categorize entities. Identify receptors, ligands, proteins, cells, pathway steps, organelles, data points, and targeted therapeutic nanoparticle carriers ('drug_delivery' type).
      2. Set 'category' to 'up' for products or processes severely increased or upregulated (e.g. fold change > 1.5, p < 0.05), 'down' for depleted or restricted products, and 'neutral' if stable.
      3. Compute or extract the significance level (set label, p-value or visual asterisk flags '*', '**', '***' or 'ns' where applicable).
      4. Place elements logically across a vertical signaling flow (from top cell exterior downwards to interior target responses):
         - Set delivery carriers/LNPs ('drug_delivery') and external ligands 'y' around 100-150.
         - Set receptors 'y' around 200-250.
         - Set proteins and cascade enzymes 'y' around 300-380.
         - Set nuclear/nucleus downstream factors or cellular apoptosis outputs 'y' around 450-520.
         - Space 'x' coordinates nicely across 100 to 500 to prevent initial overlap.
      5. Formulate logical signaling links with 'relation' being either 'activates', 'inhibits', 'correlates', or 'transforms'.
      6. Build a Manus-style 3-step reasoning trace documenting your logic, and include the Python sandbox code you would theoretically run to compute significance values.

      Strictly reply with valid JSON matching the specified responseSchema.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['nodes', 'links', 'reasoningTrace', 'sandboxLog', 'statsSummary'],
          properties: {
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['id', 'label', 'type', 'x', 'y', 'category', 'description'],
                properties: {
                  id: { type: Type.STRING, description: 'Unique lowcase alphanumeric string ID (e.g., cell_a, kinase_b)' },
                  label: { type: Type.STRING, description: 'Readable common scientific name of the node' },
                  type: { type: Type.STRING, enum: ['receptor', 'ligand', 'nucleus', 'protein', 'cell', 'organelle', 'data_point', 'pathway_step', 'drug_delivery'] },
                  x: { type: Type.NUMBER, description: 'Initial X coordinate positioning (100 to 500)' },
                  y: { type: Type.NUMBER, description: 'Initial Y coordinate positioning (100 to 550)' },
                  category: { type: Type.STRING, enum: ['up', 'down', 'neutral'] },
                  significance: { type: Type.STRING, description: 'Parsed p-value summary or specific details (or empty)' },
                  bioContext: { type: Type.STRING, description: 'The biological domain' },
                  description: { type: Type.STRING, description: 'Brief description of what this entity is/does' },
                  value: { type: Type.NUMBER, description: 'Signal strength or fold-change value' }
                }
              }
            },
            links: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['id', 'source', 'target', 'relation'],
                properties: {
                  id: { type: Type.STRING },
                  source: { type: Type.STRING, description: 'Source node ID' },
                  target: { type: Type.STRING, description: 'Target node ID' },
                  relation: { type: Type.STRING, enum: ['activates', 'inhibits', 'correlates', 'transforms'] },
                  label: { type: Type.STRING, description: 'Description of action (e.g. phosphorylation, cleavage)' },
                  significance: { type: Type.STRING, enum: ['*', '**', '***', 'ns'] }
                }
              }
            },
            reasoningTrace: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['step', 'timestamp', 'type'],
                properties: {
                  step: { type: Type.STRING },
                  timestamp: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['info', 'sandbox', 'action', 'success'] }
                }
              }
            },
            sandboxLog: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            statsSummary: {
              type: Type.OBJECT,
              required: ['isSignificant'],
              properties: {
                pValue: { type: Type.NUMBER },
                tStat: { type: Type.NUMBER },
                isSignificant: { type: Type.BOOLEAN },
                analysisType: { type: Type.STRING }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Error in /api/analyze:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Peer Review Verification and Scientific Alignment Agent (Layer 4)
 * Analyzes the layout schema against structural biological truth.
 */
app.post('/api/verify', async (req, res) => {
  const { nodes, links, bioContext } = req.body;
  const ai = getAI();

  if (!ai) {
    // Elegant fallback simulation
    return res.json({
      success: true,
      offline: true,
      data: {
        fidelityScore: 94,
        approved: true,
        criticalFeedback: [
          'No critical biochemical contradictions found.',
          'Detected correct hierarchical flow from cell exterior to mitochondrial signaling effector.',
        ],
        visualPolishingTips: [
          'Consider increasing vertical link distance to prevent text overlap in density labels.',
          'Double check that the ligand is explicitly mapped as an extracellular factor.'
        ]
      }
    });
  }

  try {
    const prompt = `
      You are the Backward Verification Agent (a simulator of a demanding Journal Reviewer).
      Review the following visual signaling diagram layout metadata (Nodes and Links) in the bio-context of: "${bioContext}".
      Analyze if there are any severe biological contradictions, misleading arrows, or physical layout violations.

      Visual Graph Metadata:
      Nodes: ${JSON.stringify(nodes)}
      Links: ${JSON.stringify(links)}

      Evaluate:
      1. Flow correctness: Are ligands and extracellular entities located above receptors? Are receptors positioned on the membrane (middle)? Are transcription factors located in the nucleus (bottom)?
      2. Regulatory logic: e.g. does perforin correctly trigger caspase activation? Are inhibitors clearly marked?
      3. Overlaps or proximity warnings.

      Strictly reply with valid JSON matching the specified responseSchema.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['fidelityScore', 'approved', 'criticalFeedback', 'visualPolishingTips'],
          properties: {
            fidelityScore: { type: Type.INTEGER, description: 'Confidence / alignment percentage score (0 to 100)' },
            approved: { type: Type.BOOLEAN },
            criticalFeedback: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            visualPolishingTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    return res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Error in /api/verify:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// Dev Server & Production serving setup
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted for local hot compilation.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BioVisForge Server bound successfully to port ${PORT} at host 0.0.0.0`);
  });
}

startServer();
