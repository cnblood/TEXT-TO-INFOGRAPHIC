/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DesignTokenPreset } from '../types';
import { JOURNAL_PRESETS } from '../utils/bioTemplates';
import { FileDown, Edit3, Settings, Columns, Sparkles } from 'lucide-react';

interface StyleCustomizerProps {
  currentPreset: DesignTokenPreset;
  onPresetChange: (preset: DesignTokenPreset) => void;
  onExport: (format: string) => void;
}

export default function StyleCustomizer({
  currentPreset,
  onPresetChange,
  onExport,
}: StyleCustomizerProps) {
  return (
    <div className="bg-white/70 backdrop-blur-sm border border-[#1A1A1A]/10 rounded-lg p-5 space-y-5" id="style_customizer_panel">
      <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-[#1A1A1A]" />
          <h3 className="font-sans font-bold tracking-widest uppercase text-xs text-[#1A1A1A]">
            Journal-aware Tokens
          </h3>
        </div>
        <span className="font-mono text-[9px] px-1.5 py-0.5 bg-[#1A1A1A]/5 text-[#1A1A1A] rounded">
          v2.0 STD
        </span>
      </div>

      {/* Preset List */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-widest block">
          Editorial Preset Choice
        </label>
        <div className="grid grid-cols-1 gap-2">
          {JOURNAL_PRESETS.map((preset) => {
            const isSelected = preset.id === currentPreset.id;
            return (
              <button
                key={preset.id}
                onClick={() => onPresetChange(preset)}
                className={`w-full text-left p-3.5 rounded transition duration-200 cursor-pointer border text-xs ${
                  isSelected
                    ? 'border-[#1A1A1A] bg-[#1A1A1A] text-[#F4F2EF]'
                    : 'border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 hover:bg-black/5 text-[#1A1A1A]'
                }`}
                id={`preset_btn_${preset.id}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-serif italic font-bold text-sm">
                    {preset.name}
                  </span>
                  <div className="flex gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.colorPalette.significantUp }}
                      title="Upregulated"
                    />
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.colorPalette.significantDown }}
                      title="Downregulated"
                    />
                  </div>
                </div>
                <p className={`text-[11px] leading-relaxed ${isSelected ? 'text-[#F4F2EF]/80' : 'text-slate-500'}`}>
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detailed Token Attributes View */}
      <div className="bg-[#1A1A1A]/5 rounded p-3.5 border border-[#1A1A1A]/5 space-y-3 text-xs">
        <span className="font-bold text-[#1A1A1A]/60 block text-[10px] uppercase tracking-widest">
          Token Configurations
        </span>

        <div className="grid grid-cols-2 gap-y-2 text-[11px] font-sans">
          <div className="text-[#1A1A1A]/50">Stroke Weight</div>
          <div className="font-mono text-[#1A1A1A] text-right">{currentPreset.rendering.strokeWeight}</div>

          <div className="text-[#1A1A1A]/50">Main Font</div>
          <div className="font-mono text-[#1A1A1A] text-right truncate">
            {currentPreset.typography.mainFont.split(',')[0]}
          </div>

          <div className="text-[#1A1A1A]/50 font-serif italic">Ratio Scaling</div>
          <div className="font-mono text-[#1A1A1A] text-right">{currentPreset.typography.sizeRatio}</div>

          <div className="text-[#1A1A1A]/50">Label Alignment</div>
          <div className="font-mono text-[#1A1A1A] text-right">{currentPreset.rendering.labelAlignment}</div>

          <div className="text-[#1A1A1A]/50">Export Format</div>
          <div className="font-mono text-[#1A1A1A] text-right font-semibold">{currentPreset.rendering.exportFormat}</div>
        </div>
      </div>

      {/* Export Segment */}
      <div className="space-y-2 pt-1">
        <label className="text-[10px] font-bold text-[#1A1A1A]/50 uppercase tracking-widest block">
          Publishing Exports
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onExport('SVG')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 border border-[#1A1A1A]/20 bg-white hover:bg-black/5 text-[#1A1A1A] text-xs font-semibold rounded transition cursor-pointer"
            id="export_svg_btn"
          >
            <FileDown className="w-3.5 h-3.5" />
            Export SVG
          </button>
          <button
            onClick={() => onExport('PDF')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#E63946] hover:bg-[#E63946]/90 text-white rounded text-xs font-semibold transition cursor-pointer"
            id="export_pdf_btn"
          >
            <FileDown className="w-3.5 h-3.5" />
            Vector PDF
          </button>
        </div>
      </div>
    </div>
  );
}
