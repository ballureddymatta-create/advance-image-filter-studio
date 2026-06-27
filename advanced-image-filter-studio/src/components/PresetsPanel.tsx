import React, { useState } from 'react';
import { Sparkles, Trash2, Save, Bookmark, FolderHeart, Check, Info } from 'lucide-react';
import { FilterSettings, Preset } from '../types';
import { getFilterCssString } from './ImageCanvas';

export const defaultPresets: Preset[] = [
  {
    id: 'original',
    name: 'Original',
    category: 'Classic',
    description: 'Reset all filters to original values',
    filters: {
      brightness: 100,
      contrast: 100,
      saturate: 100,
      grayscale: 0,
      sepia: 0,
      hueRotate: 0,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'none'
    }
  },
  {
    id: 'noir-cinema',
    name: 'Noir Cinema',
    category: 'Cinematic',
    description: 'High-contrast dramatic black & white',
    filters: {
      brightness: 95,
      contrast: 145,
      saturate: 0,
      grayscale: 100,
      sepia: 0,
      hueRotate: 0,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'none'
    }
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyber Neon',
    category: 'Creative',
    description: 'Electrified sci-fi cyber tones',
    filters: {
      brightness: 105,
      contrast: 125,
      saturate: 160,
      grayscale: 0,
      sepia: 0,
      hueRotate: 310,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'svg-duotone-cool'
    }
  },
  {
    id: 'retro-lomo',
    name: 'Retro Lomo',
    category: 'Vintage',
    description: 'Cozy warming shifts with retro lens vignetting',
    filters: {
      brightness: 95,
      contrast: 115,
      saturate: 120,
      grayscale: 0,
      sepia: 25,
      hueRotate: 350,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'svg-vignette'
    }
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    category: 'Classic',
    description: 'Bathed in warm, soft, evening sunlight',
    filters: {
      brightness: 110,
      contrast: 105,
      saturate: 130,
      grayscale: 0,
      sepia: 20,
      hueRotate: 10,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'none'
    }
  },
  {
    id: 'dreamy-mist',
    name: 'Dreamy Soft',
    category: 'Creative',
    description: 'Soft-glow atmospheric mist filter',
    filters: {
      brightness: 115,
      contrast: 95,
      saturate: 105,
      grayscale: 0,
      sepia: 5,
      hueRotate: 0,
      invert: 0,
      blur: 1.5,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'none'
    }
  },
  {
    id: 'amber-glow',
    name: 'Amber Glow',
    category: 'Vintage',
    description: 'Full amber-indigo warm duotone treatment',
    filters: {
      brightness: 100,
      contrast: 110,
      saturate: 110,
      grayscale: 0,
      sepia: 40,
      hueRotate: 0,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'svg-duotone-warm'
    }
  },
  {
    id: 'glitch-prism',
    name: 'CRT Glitch',
    category: 'Creative',
    description: 'Glitch lines and chromatic red-cyan shift',
    filters: {
      brightness: 110,
      contrast: 120,
      saturate: 130,
      grayscale: 0,
      sepia: 0,
      hueRotate: 0,
      invert: 0,
      blur: 0.5,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'svg-glitch'
    }
  },
  {
    id: 'film-grain',
    name: 'Film Grain',
    category: 'Vintage',
    description: 'Classic high ISO photographic grain',
    filters: {
      brightness: 100,
      contrast: 105,
      saturate: 95,
      grayscale: 10,
      sepia: 10,
      hueRotate: 0,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'svg-noise'
    }
  },
  {
    id: 'cool-glacier',
    name: 'Cool Glacier',
    category: 'Cinematic',
    description: 'Desaturated, frosty blue-teal cold tones',
    filters: {
      brightness: 95,
      contrast: 110,
      saturate: 75,
      grayscale: 15,
      sepia: 0,
      hueRotate: 180,
      invert: 0,
      blur: 0,
      opacity: 100,
      dropShadow: { active: false, x: 0, y: 4, blur: 8, color: '#000000' },
      svgFilter: 'none'
    }
  }
];

interface PresetsPanelProps {
  currentFilters: FilterSettings;
  onSelectPreset: (filters: FilterSettings) => void;
  customPresets: Preset[];
  onSaveCustomPreset: (name: string) => void;
  onDeleteCustomPreset: (id: string) => void;
  activePresetId: string | null;
}

export default function PresetsPanel({
  currentFilters,
  onSelectPreset,
  customPresets,
  onSaveCustomPreset,
  onDeleteCustomPreset,
  activePresetId
}: PresetsPanelProps) {
  const [activeTab, setActiveTab] = useState<'All' | 'Classic' | 'Cinematic' | 'Vintage' | 'Creative' | 'Custom'>('All');
  const [newPresetName, setNewPresetName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const categories = ['All', 'Classic', 'Cinematic', 'Vintage', 'Creative', 'Custom'];

  // Combine standard and custom presets
  const allPresets = [...defaultPresets, ...customPresets];

  // Filter based on active tab
  const filteredPresets = allPresets.filter((p) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Custom') return p.isCustom;
    return p.category === activeTab && !p.isCustom;
  });

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPresetName.trim()) {
      onSaveCustomPreset(newPresetName.trim());
      setNewPresetName('');
      setShowSaveModal(false);
      setJustSaved(true);
      setActiveTab('Custom');
      setTimeout(() => setJustSaved(false), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Category Tabs */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white/90 tracking-tight">Style Presets</h2>
            <p className="text-xs text-white/40">Apply instant professional formulas</p>
          </div>

          <button
            onClick={() => setShowSaveModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-black hover:bg-white/90 text-xs font-semibold rounded-lg cursor-pointer transition-colors shadow-sm"
          >
            <Save className="w-3.5 h-3.5" />
            Save Current
          </button>
        </div>

        {/* Tab List */}
        <div className="flex flex-wrap gap-1 bg-[#0A0A0A] p-1 rounded-lg border border-white/10">
          {categories.map((cat) => {
            const count = cat === 'All'
              ? allPresets.length
              : cat === 'Custom'
                ? customPresets.length
                : allPresets.filter((p) => p.category === cat && !p.isCustom).length;

            return (
              <button
                key={cat}
                onClick={() => setActiveTab(cat as any)}
                className={`flex-1 min-w-[70px] text-center px-2.5 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                  activeTab === cat
                    ? 'bg-white/10 text-white shadow-xs border border-white/10'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {cat}
                <span className="ml-1 text-[10px] font-bold text-white/30">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Save Custom Preset Form */}
      {showSaveModal && (
        <div className="bg-[#0F0F0F] p-4 rounded-xl border border-white/10 animate-fadeIn">
          <form onSubmit={handleSavePreset} className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-semibold text-white/95 flex items-center gap-1">
                <Bookmark className="w-3.5 h-3.5" />
                Snapshot Custom Preset
              </h3>
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="text-xs text-white/40 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="E.g., Moody Sunset, Cyberpunk Vibe..."
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                maxLength={25}
                className="flex-1 px-3 py-2 text-xs bg-[#0A0A0A] border border-white/10 rounded-lg text-white outline-none focus:border-white/30"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 bg-white text-black hover:bg-white/95 text-xs font-semibold rounded-lg cursor-pointer transition-colors shrink-0"
              >
                Save
              </button>
            </div>
            <p className="text-[10px] text-white/45">
              This will save your active slider values so you can apply them to other images later.
            </p>
          </form>
        </div>
      )}

      {justSaved && (
        <div className="bg-emerald-950/30 text-emerald-400 p-2.5 rounded-lg border border-emerald-900/30 text-xs flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          Preset snapshot saved successfully! Accessible under the "Custom" tab.
        </div>
      )}

      {/* Presets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1">
        {filteredPresets.length > 0 ? (
          filteredPresets.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <div
                key={preset.id}
                onClick={() => onSelectPreset(preset.filters)}
                className={`group relative p-3.5 rounded-xl border transition-all text-left cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-white/5 border-white ring-1 ring-white/20'
                    : 'bg-[#0F0F0F] border-white/5 hover:border-white/15'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-semibold text-white/95 group-hover:text-white transition-colors">
                      {preset.name}
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      preset.isCustom
                        ? 'bg-purple-950/40 text-purple-300 border border-purple-900/30'
                        : 'bg-white/5 text-white/50 border border-white/5'
                    }`}>
                      {preset.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/40 mt-1 line-clamp-2 leading-tight">
                    {preset.description}
                  </p>
                </div>

                {/* Bottom metadata & actions */}
                <div className="flex justify-between items-center mt-3 pt-2 border-t border-white/5 text-[10px] font-medium text-white/40">
                  <span className="font-mono text-[9px] text-white/30 max-w-[130px] truncate">
                    {preset.filters.svgFilter !== 'none' ? '+ SVG' : 'CSS Filters'}
                  </span>
                  
                  {preset.isCustom ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustomPreset(preset.id);
                      }}
                      className="p-1 text-white/30 hover:text-red-400 rounded hover:bg-white/5 transition-colors cursor-pointer"
                      title="Delete Custom Preset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-[10px] text-white/30 select-none group-hover:text-white transition-colors">
                      Apply →
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-8 text-center bg-[#0F0F0F] rounded-xl border border-dashed border-white/10">
            <FolderHeart className="w-8 h-8 text-white/20 mx-auto mb-2" />
            <h4 className="text-xs font-semibold text-white/80">No Custom Presets Found</h4>
            <p className="text-[11px] text-white/40 mt-1 max-w-[200px] mx-auto leading-relaxed">
              Tweak some sliders and hit "Save Current" above to start your collection.
            </p>
          </div>
        )}
      </div>

      {/* Dynamic parameters quick info banner */}
      <div className="bg-amber-950/20 p-3 rounded-lg border border-amber-900/30 flex gap-2 items-start text-[11px] text-amber-200/90">
        <Info className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Tip:</strong> Combining standard filters with custom SVG templates like <em>CRT Glitch</em> or <em>Film Grain</em> achieves advanced cinematic visual effects.
        </p>
      </div>
    </div>
  );
}
