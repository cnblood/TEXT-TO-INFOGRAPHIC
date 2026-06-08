/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { VisualASTNode, VisualLink, DesignTokenPreset, NodeType } from '../types';
import { ZoomIn, ZoomOut, Maximize2, Trash2, Plus, RefreshCw, Key, HelpCircle } from 'lucide-react';

interface SpatialCanvasProps {
  nodes: VisualASTNode[];
  links: VisualLink[];
  preset: DesignTokenPreset;
  onUpdateNodes: (nodes: VisualASTNode[]) => void;
  onUpdateLinks: (links: VisualLink[]) => void;
  onSelectNode: (node: VisualASTNode | null) => void;
  selectedNode: VisualASTNode | null;
  onTriggerForceLayout: () => void;
  isForceActive: boolean;
  onToggleForce: (active: boolean) => void;
}

export default function SpatialCanvas({
  nodes,
  links,
  preset,
  onUpdateNodes,
  onUpdateLinks,
  onSelectNode,
  selectedNode,
  onTriggerForceLayout,
  isForceActive,
  onToggleForce,
}: SpatialCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Pan & Zoom states
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Drag states for individual nodes
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Creation States
  const [showAddForm, setShowAddForm] = useState(false);
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [newNodeType, setNewNodeType] = useState<NodeType>('protein');
  const [newCategory, setNewCategory] = useState<'up' | 'down' | 'neutral'>('neutral');
  const [newValue, setNewValue] = useState<number>(1.5);
  const [newDesc, setNewDesc] = useState('');

  const [showAddConnection, setShowAddConnection] = useState(false);
  const [sourceNodeId, setSourceNodeId] = useState('');
  const [targetNodeId, setTargetNodeId] = useState('');
  const [relType, setRelType] = useState<'activates' | 'inhibits' | 'correlates' | 'transforms'>('activates');
  const [relLabel, setRelLabel] = useState('');
  const [relSig, setRelSig] = useState<string>('*');

  // Trigger continuous force simulation ticks if active
  useEffect(() => {
    if (!isForceActive) return;

    const interval = setInterval(() => {
      onTriggerForceLayout();
    }, 40); // Fast physics update loop for active motion

    return () => clearInterval(interval);
  }, [isForceActive, onTriggerForceLayout]);

  // Global mouse event handlers for dragging and panning
  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggedNodeId) {
      // Find the bounds of the container
      const containerBounds = containerRef.current?.getBoundingClientRect();
      if (!containerBounds) return;

      // Coordinate matching with inverse zoom projection
      const clientX = e.clientX - containerBounds.left;
      const clientY = e.clientY - containerBounds.top;

      const projectX = (clientX - pan.x) / zoom;
      const projectY = (clientY - pan.y) / zoom;

      onUpdateNodes(
        nodes.map((n) =>
          n.id === draggedNodeId
            ? {
                ...n,
                x: Math.max(50, Math.min(1000, projectX - dragOffset.x)),
                y: Math.max(50, Math.min(1000, projectY - dragOffset.y)),
                fx: projectX - dragOffset.x,
                fy: projectY - dragOffset.y,
              }
            : n
        )
      );
    } else if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    if (draggedNodeId) {
      // Release node gravity pinning
      onUpdateNodes(
        nodes.map((n) =>
          n.id === draggedNodeId
            ? { ...n, fx: null, fy: null }
            : n
        )
      );
      setDraggedNodeId(null);
    }
    setIsPanning(false);
  };

  const handleMouseDownBg = (e: React.MouseEvent) => {
    // Only pan if we aren't clicking an interactive item
    const target = e.target as HTMLElement;
    if (target.closest('.node-element') || target.closest('.control-button') || target.closest('form')) return;

    setIsPanning(true);
    setPanStart({
      x: e.clientX - pan.x,
      y: e.clientY - pan.y,
    });
  };

  const handleNodeMouseDown = (e: React.MouseEvent, node: VisualASTNode) => {
    e.stopPropagation();
    onSelectNode(node);

    const containerBounds = containerRef.current?.getBoundingClientRect();
    if (!containerBounds) return;

    const clientX = e.clientX - containerBounds.left;
    const clientY = e.clientY - containerBounds.top;

    const projectX = (clientX - pan.x) / zoom;
    const projectY = (clientY - pan.y) / zoom;

    setDraggedNodeId(node.id);
    setDragOffset({
      x: projectX - node.x,
      y: projectY - node.y,
    });
  };

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleDeleteNode = (id: string) => {
    onUpdateNodes(nodes.filter((n) => n.id !== id));
    onUpdateLinks(links.filter((l) => l.source !== id && l.target !== id));
    if (selectedNode?.id === id) {
      onSelectNode(null);
    }
  };

  const handleDeleteLink = (id: string) => {
    onUpdateLinks(links.filter((l) => l.id !== id));
  };

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeLabel.trim()) return;

    const id = newNodeLabel.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Math.floor(Math.random() * 100);
    const newNode: VisualASTNode = {
      id,
      label: newNodeLabel,
      type: newNodeType,
      category: newCategory,
      value: newValue,
      x: 300 + (Math.random() * 80 - 40),
      y: 250 + (Math.random() * 80 - 40),
      bioContext: nodes[0]?.bioContext || 'Biochemistry',
      description: newDesc,
    };

    onUpdateNodes([...nodes, newNode]);
    setNewNodeLabel('');
    setShowAddForm(false);
  };

  const handleCreateConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceNodeId || !targetNodeId || sourceNodeId === targetNodeId) return;

    const newLink: VisualLink = {
      id: `link_${sourceNodeId}_to_${targetNodeId}_${Math.floor(Math.random() * 1000)}`,
      source: sourceNodeId,
      target: targetNodeId,
      relation: relType,
      label: relLabel,
      significance: relSig,
    };

    onUpdateLinks([...links, newLink]);
    setShowAddConnection(false);
    setSourceNodeId('');
    setTargetNodeId('');
    setRelLabel('');
  };

  const handleAutoArrange = () => {
    // Advanced deterministic tiered hierarchy anti-overlap layout algorithm
    const width = 640;
    
    // Declone nodes
    const arrangedNodes = nodes.map((n) => ({ ...n, fx: null, fy: null }));

    const layer1 = arrangedNodes.filter(n => n.type === 'drug_delivery' || n.type === 'ligand');
    const layer2 = arrangedNodes.filter(n => n.type === 'receptor');
    const layer3 = arrangedNodes.filter(n => n.type === 'protein' || n.type === 'organelle' || n.type === 'cell');
    const layer4 = arrangedNodes.filter(n => n.type === 'nucleus');
    const layer5 = arrangedNodes.filter(n => !['drug_delivery', 'ligand', 'receptor', 'protein', 'organelle', 'cell', 'nucleus'].includes(n.type));

    const tiers = [
      { nodes: layer1, y: 90 },
      { nodes: layer2, y: 200 },
      { nodes: layer3, y: 310 },
      { nodes: layer4, y: 410 },
      { nodes: layer5, y: 490 }
    ];

    tiers.forEach(tier => {
      if (tier.nodes.length === 0) return;
      // Sort nodes alphabetically to keep orders stable
      tier.nodes.sort((a, b) => a.label.localeCompare(b.label));
      
      const step = width / (tier.nodes.length + 1);
      tier.nodes.forEach((n, idx) => {
        n.x = Math.round(step * (idx + 1));
        n.y = tier.y;
      });
    });

    onUpdateNodes(arrangedNodes);
  };

  const getCategoryColor = (category?: string) => {
    if (category === 'up') return preset.colorPalette.significantUp;
    if (category === 'down') return preset.colorPalette.significantDown;
    return preset.colorPalette.neutral;
  };

  return (
    <div className="flex flex-col h-full bg-white/40 backdrop-blur-sm border border-[#1A1A1A]/10 rounded-lg overflow-hidden relative" id="main_canvas_module">
      {/* Upper Control Bar */}
      <div className="bg-white/50 border-b border-[#1A1A1A]/10 px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="h-2.5 w-2.5 rounded-full bg-[#E63946]" />
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A]/60">
            Spatial Interactive Canvas
          </h2>
        </div>

        {/* View Controls & Action buttons */}
        <div className="flex items-center gap-2">
          {/* Auto Arrange Layout Action */}
          <button
            onClick={handleAutoArrange}
            className="px-2.5 py-1.5 rounded text-xs font-bold bg-[#E63946]/10 hover:bg-[#E63946]/20 text-[#E63946] hover:text-[#D62839] border border-[#E63946]/20 transition cursor-pointer flex items-center gap-1 shrink-0"
            title="一键防重叠多层智能规整排版"
            id="btn_auto_arrange_nodes"
          >
            <RefreshCw className="w-3 h-3 shrink-0" />
            一键防重叠规整
          </button>

          <div className="h-4 w-px bg-[#1A1A1A]/10" />

          {/* Autolayout slider */}
          <button
            onClick={() => onToggleForce(!isForceActive)}
            className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
              isForceActive
                ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white'
                : 'bg-white border-[#1A1A1A]/20 text-[#1A1A1A] hover:bg-black/5'
            }`}
            title="Toggle interactive attraction algorithm to align layout nodes"
          >
            <RefreshCw className={`w-3 h-3 ${isForceActive ? 'animate-spin' : ''}`} />
            {isForceActive ? 'Physics layout: ON' : 'Trigger Magnetic Snap'}
          </button>

          <div className="h-4 w-px bg-[#1A1A1A]/10" />

          {/* View Buttons */}
          <button
            onClick={() => setZoom(Math.min(2.5, zoom + 0.15))}
            className="p-1.5 bg-white border border-[#1A1A1A]/15 rounded hover:bg-black/5 text-[#1A1A1A] transition cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(Math.max(0.4, zoom - 0.15))}
            className="p-1.5 bg-white border border-[#1A1A1A]/15 rounded hover:bg-black/5 text-[#1A1A1A] transition cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetViewport}
            className="p-1.5 bg-white border border-[#1A1A1A]/15 rounded hover:bg-black/5 text-[#1A1A1A] transition cursor-pointer"
            title="Recenter"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Canvas Body */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onMouseDown={handleMouseDownBg}
        className="flex-1 w-full h-full relative overflow-hidden select-none cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: preset.colorPalette.background }}
      >
        {/* Spatial Microgrid Background */}
        <svg className="absolute inset-0 pointer-events-none w-full h-full">
          <defs>
            <pattern
              id="spatial_grid"
              width={40 * zoom}
              height={40 * zoom}
              patternUnits="userSpaceOnUse"
              x={pan.x}
              y={pan.y}
            >
              <circle cx="1.5" cy="1.5" r="1.5" fill={preset.colorPalette.grid} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#spatial_grid)" />
        </svg>

        {/* SVG Scene Container (Translates Pan & Zoom) */}
        <svg className="w-full h-full absolute inset-0">
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Arrowmarker Definitions for Connection terminators */}
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="28" // Displaces terminator so it stops perfectly at node boundaries
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={preset.colorPalette.neutral} />
              </marker>

              <marker
                id="inhibit"
                viewBox="0 0 10 10"
                refX="28"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 0 10 M 0 5 L 10 5" stroke={preset.colorPalette.neutral} strokeWidth="2.5" />
              </marker>
            </defs>

            {/* Render Links / Signaling connections */}
            {links.map((link) => {
              const sourceNode = nodes.find((n) => n.id === link.source);
              const targetNode = nodes.find((n) => n.id === link.target);

              if (!sourceNode || !targetNode) return null;

              // Compute distance to draw connection label at midpoint
              const midX = (sourceNode.x + targetNode.x) / 2;
              const midY = (sourceNode.y + targetNode.y) / 2;
              const dx = targetNode.x - sourceNode.x;
              const dy = targetNode.y - sourceNode.y;
              const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

              // Style based on signaling regulation type
              const isDash = link.relation === 'correlates' || link.relation === 'transforms';
              const markerType = link.relation === 'inhibits' ? 'url(#inhibit)' : 'url(#arrow)';

              return (
                <g key={link.id} className="group/link cursor-pointer" onClick={() => {}}>
                  <line
                    x1={sourceNode.x}
                    y1={sourceNode.y}
                    x2={targetNode.x}
                    y2={targetNode.y}
                    stroke={preset.colorPalette.neutral}
                    strokeWidth={preset.rendering.strokeWeight === '1.0pt' ? '2.5' : '1.8'}
                    strokeDasharray={isDash ? '5,5' : undefined}
                    markerEnd={markerType}
                    className="hover:stroke-indigo-600 transition"
                  />

                  {/* Highlight delete btn on group hover */}
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x="-25"
                      y="-11"
                      width="50"
                      height="20"
                      fill={preset.colorPalette.background}
                      rx="4"
                      className="stroke-slate-200 stroke-1"
                    />
                    <text
                      textAnchor="middle"
                      y="3"
                      className="font-mono text-[9px] fill-slate-700"
                    >
                      {link.label || link.relation.slice(0, 5)} {link.significance || ''}
                    </text>
                    {/* Tiny delete cross on hover */}
                    <circle
                      cx="28"
                      cy="-6"
                      r="7"
                      fill="#FF3B30"
                      className="opacity-0 group-hover/link:opacity-100 transition duration-150"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteLink(link.id);
                      }}
                    />
                    <text
                      x="28"
                      y="-3"
                      textAnchor="middle"
                      className="fill-white font-bold opacity-0 group-hover/link:opacity-100 pointer-events-none text-[8px]"
                    >
                      ×
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Render Nodes / Biology Entities */}
            {nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              const nodeColor = getCategoryColor(node.category);

              // Position layout structures
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseDown={(e) => handleNodeMouseDown(e, node)}
                  className="node-element group cursor-pointer"
                >
                  {/* Outer glowing halo on click-selection */}
                  {isSelected && (
                    <rect
                      x="-85"
                      y="-38"
                      width="170"
                      height="76"
                      rx="14"
                      fill="none"
                      stroke="#818CF8"
                      strokeWidth="3"
                      strokeDasharray="4,3"
                      className="animate-pulse"
                    />
                  )}

                  {/* Biological Entity Custom Structural Renderings */}
                  {node.type === 'receptor' ? (
                    // Receptors: Multi-border spike capsule
                    <g>
                      <rect
                        x="-75"
                        y="-26"
                        width="150"
                        height="52"
                        rx="10"
                        fill={preset.colorPalette.panelBg}
                        stroke={nodeColor}
                        strokeWidth="2"
                      />
                      {/* Transmembrane segments loops */}
                      <path d="M-60 -30 L-60 -26 M-40 -30 L-40 -26 M0 -30 L0 -26 M40 -30 L40 -26 M60 -30 L60 -26" stroke={nodeColor} strokeWidth="2" />
                    </g>
                  ) : node.type === 'ligand' ? (
                    // Ligand: High contrast pillcapsule
                    <rect
                      x="-65"
                      y="-20"
                      width="130"
                      height="40"
                      rx="20"
                      fill={nodeColor}
                      stroke={preset.colorPalette.text}
                      strokeWidth="1.5"
                      opacity="0.92"
                    />
                  ) : node.type === 'cell' ? (
                    // Cell: Wide membrane envelope
                    <rect
                      x="-80"
                      y="-30"
                      width="160"
                      height="60"
                      rx="6"
                      fill={preset.colorPalette.panelBg}
                      stroke={nodeColor}
                      strokeWidth="2.5"
                      strokeDasharray="8,4"
                    />
                  ) : node.type === 'nucleus' ? (
                    // Nucleus: Perfect Concentric circular envelope
                    <circle
                      r="32"
                      fill={preset.colorPalette.panelBg}
                      stroke={nodeColor}
                      strokeWidth="2"
                    />
                  ) : node.type === 'drug_delivery' ? (
                    // Drug Delivery: High elegance double-membrane Nanoparticle/Liposome vesicle
                    <g>
                      <circle
                        r="34"
                        fill="none"
                        stroke={nodeColor}
                        strokeWidth="1.2"
                        strokeDasharray="3,3"
                      />
                      <circle
                        r="28"
                        fill={preset.colorPalette.panelBg}
                        stroke={nodeColor}
                        strokeWidth="2"
                      />
                      <circle
                        r="14"
                        fill={nodeColor}
                        opacity="0.25"
                      />
                      {/* Internal structural cross lines indicating core entrapment */}
                      <path d="M-8 0 L8 0 M0 -8 L0 8" stroke={nodeColor} strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
                    </g>
                  ) : (
                    // Default Protein or enzyme: Sophisticated gradient curved pill
                    <rect
                      x="-70"
                      y="-24"
                      width="140"
                      height="48"
                      rx="8"
                      fill={preset.colorPalette.panelBg}
                      stroke={nodeColor}
                      strokeWidth="1.8"
                    />
                  )}

                  {/* Node Label & Stats Text */}
                  <text
                    textAnchor="middle"
                    className="font-sans font-semibold text-slate-800 pointer-events-none select-none"
                    style={{
                      fontSize: '11px',
                      fill: node.type === 'ligand' ? '#FFFFFF' : preset.colorPalette.text,
                    }}
                    y="1"
                  >
                    {node.label}
                  </text>

                  {/* Value indication & significance marker */}
                  {node.value !== undefined && (
                    <text
                      textAnchor="middle"
                      className="font-mono text-[9px] pointer-events-none opacity-80"
                      style={{
                        fill: node.type === 'ligand' ? '#EAEAEA' : preset.colorPalette.textMuted,
                      }}
                      y="14"
                    >
                      {node.category === 'up' ? '▲' : node.category === 'down' ? '▼' : '■'}{' '}
                      Fold: {node.value.toFixed(2)}
                    </text>
                  )}

                  {/* Ast Significance overlay badge */}
                  {node.significance && (
                    <g transform="translate(62, -18)">
                      <circle r="9" fill={preset.colorPalette.accent} />
                      <text
                        textAnchor="middle"
                        y="3"
                        className="fill-white font-semibold font-sans text-[9px]"
                      >
                        {node.significance.startsWith('p=') ? '★' : '★'}
                      </text>
                    </g>
                  )}

                  {/* Hover Quick Delete Button */}
                  <g
                    transform="translate(73, -26)"
                    className="opacity-0 group-hover:opacity-100 transition hover:scale-110 duration-150"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNode(node.id);
                    }}
                  >
                    <circle r="8" fill="#EF4444" />
                    <text x="0" y="3" textAnchor="middle" fill="#FFFFFF" className="text-[10px] font-bold">
                      ×
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Selected Node Inspector HUD */}
        {selectedNode && (
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm border border-[#1A1A1A]/10 shadow-lg rounded p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 z-10 transition">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/10"
                  style={{ backgroundColor: getCategoryColor(selectedNode.category) }}
                />
                <h4 className="font-serif italic font-bold text-[#1A1A1A] text-sm">
                  {selectedNode.label} <span className="font-mono font-normal text-[10px] text-slate-400">({selectedNode.type})</span>
                </h4>
              </div>
              <p className="text-[11px] text-[#1A1A1A]/70 leading-normal max-w-xl">
                {selectedNode.description || 'No detailed microchemical annotation provided.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Attribute Toggles */}
              <div className="flex items-center gap-1.5 text-xs text-[#1A1A1A]/60">
                <span>Value</span>
                <input
                  type="number"
                  step="0.05"
                  value={selectedNode.value || 0}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onUpdateNodes(
                      nodes.map((n) => (n.id === selectedNode.id ? { ...n, value: val } : n))
                    );
                    onSelectNode({ ...selectedNode, value: val });
                  }}
                  className="w-14 px-1.5 py-0.5 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded font-mono"
                />
              </div>

              <select
                value={selectedNode.category || 'neutral'}
                onChange={(e) => {
                  const cat = e.target.value as 'up' | 'down' | 'neutral';
                  onUpdateNodes(
                    nodes.map((n) => (n.id === selectedNode.id ? { ...n, category: cat } : n))
                  );
                  onSelectNode({ ...selectedNode, category: cat });
                }}
                className="p-1 px-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded text-xs focus:outline-none"
              >
                <option value="up">Upregulated (Significant)</option>
                <option value="down">Downregulated (Inhibited)</option>
                <option value="neutral">Control / Neutral</option>
              </select>

              <button
                onClick={() => handleDeleteNode(selectedNode.id)}
                className="p-1.5 bg-[#E63946]/5 hover:bg-[#E63946]/15 border border-[#E63946]/20 text-[#E63946] rounded text-xs transition cursor-pointer"
                title="Delete biological entity"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onSelectNode(null)}
                className="px-2.5 py-1 text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
                id="close_hud_btn"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Grid Bottom Toolbar for adding items */}
      <div className="bg-white/60 border-t border-[#1A1A1A]/10 px-4 py-3 flex flex-wrap gap-2.5 justify-between select-none z-10">
        <div className="flex gap-2">
          {/* Add Node form trigger */}
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setShowAddConnection(false);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white rounded text-xs font-bold transition cursor-pointer"
            id="add_node_trigger"
          >
            <Plus className="w-3.5 h-3.5" /> Add Bio-Node
          </button>

          {/* Add Link form trigger */}
          <button
            onClick={() => {
              setShowAddConnection(!showAddConnection);
              setShowAddForm(false);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#1A1A1A]/20 bg-white hover:bg-black/5 text-[#1A1A1A] rounded text-xs font-semibold transition cursor-pointer"
            id="add_link_trigger"
          >
            <Plus className="w-3.5 h-3.5" /> Link Entities
          </button>
        </div>

        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-slate-300" /> Drag nodes to design spatial layouts. Use scroll wheel to zoom.
        </span>

        {/* Quick Add Node Form overlay */}
        {showAddForm && (
          <form
            onSubmit={handleCreateNode}
            className="w-full bg-[#EBE9E6] border border-[#1A1A1A]/15 rounded p-4 shadow-md space-y-3 mt-2 text-[#1A1A1A]"
          >
            <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Add Bio-Entity Candidate</span>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="space-y-1">
                <label className="block font-bold opacity-60">Common Name</label>
                <input
                  type="text"
                  placeholder="e.g. CaMKII Kinase"
                  value={newNodeLabel}
                  onChange={(e) => setNewNodeLabel(e.target.value)}
                  className="w-full px-2 py-1.5 border border-[#1A1A1A]/15 rounded bg-white text-[#1A1A1A] focus:outline-[#1A1A1A]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold opacity-60">Cellular Group / Type</label>
                <select
                  value={newNodeType}
                  onChange={(e) => setNewNodeType(e.target.value as NodeType)}
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-none"
                >
                  <option value="receptor">Membrane Receptor (膜受体)</option>
                  <option value="ligand">Extracellular Ligand (胞外配体)</option>
                  <option value="protein">Kinase / Enzyme Protein (激酶 / 功能蛋白)</option>
                  <option value="cell">Transduced Cell Type (转导/靶向宿主细胞)</option>
                  <option value="nucleus">Cell Nucleus (细胞核)</option>
                  <option value="drug_delivery">Targeted Nanoparticle / LNP (靶向载体/纳米粒子)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold opacity-60">Regulation State</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as 'up' | 'down' | 'neutral')}
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-none"
                >
                  <option value="neutral">Control / Basal (Neutral)</option>
                  <option value="up">Significant Increase (Up)</option>
                  <option value="down">Significant Inhibited (Down)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold opacity-60 font-mono text-[9px]">Expression Fold Change</label>
                <input
                  type="number"
                  step="0.1"
                  value={newValue}
                  onChange={(e) => setNewValue(parseFloat(e.target.value))}
                  className="w-full p-1.5 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-[#1A1A1A]"
                />
              </div>
            </div>

            <input
              type="text"
              placeholder="Brief cellular annotation or biochemical function"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full px-2 py-1.5 border border-[#1A1A1A]/15 rounded text-xs bg-white text-[#1A1A1A] focus:outline-[#1A1A1A]"
            />

            <div className="flex justify-end gap-2 text-xs font-semibold">
              <button
                type="button"
                className="px-3 py-1.5 border border-[#1A1A1A]/15 text-[#1A1A1A]/60 rounded hover:bg-black/5"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 bg-[#1A1A1A] text-white rounded font-bold hover:bg-[#1A1A1A]/90">
                Save Node
              </button>
            </div>
          </form>
        )}

        {/* Quick Add Link Form overlay */}
        {showAddConnection && (
          <form
            onSubmit={handleCreateConnection}
            className="w-full bg-[#EBE9E6] border border-[#1A1A1A]/15 rounded p-4 shadow-md space-y-3 mt-2 text-[#1A1A1A]"
          >
            <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Link Signaling Entities</span>
              <button
                type="button"
                onClick={() => setShowAddConnection(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div className="space-y-1">
                <label className="block font-bold opacity-60">Source Protein</label>
                <select
                  value={sourceNodeId}
                  onChange={(e) => setSourceNodeId(e.target.value)}
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-none"
                  required
                >
                  <option value="">-- Choose source --</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold opacity-60">Target Protein</label>
                <select
                  value={targetNodeId}
                  onChange={(e) => setTargetNodeId(e.target.value)}
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-none"
                  required
                >
                  <option value="">-- Choose target --</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold opacity-60">Regulation Type</label>
                <select
                  value={relType}
                  onChange={(e) => setRelType(e.target.value as any)}
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-none"
                >
                  <option value="activates">Activates (→ Arrow)</option>
                  <option value="inhibits">Inhibits (-| Block-line)</option>
                  <option value="transforms">Transforms (Process curve)</option>
                  <option value="correlates">Correlates (- - Dashed)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold opacity-60">Midpoint Action Label</label>
                <input
                  type="text"
                  placeholder="e.g. phosphorylation"
                  value={relLabel}
                  onChange={(e) => setRelLabel(e.target.value)}
                  className="w-full p-1.5 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-[#1A1A1A]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold opacity-60 font-mono text-[9px]">Significance Star</label>
                <select
                  value={relSig}
                  onChange={(e) => setRelSig(e.target.value)}
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded focus:outline-none"
                >
                  <option value="***">Highly significant (***)</option>
                  <option value="**">Significant (**)</option>
                  <option value="*">Mild significan (*)</option>
                  <option value="ns">ns (No significant)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs font-semibold">
              <button
                type="button"
                className="px-3 py-1.5 border border-[#1A1A1A]/15 text-[#1A1A1A]/60 rounded hover:bg-black/5"
                onClick={() => setShowAddConnection(false)}
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 bg-[#1A1A1A] text-white rounded font-bold hover:bg-[#1A1A1A]/90">
                Save Connection
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
