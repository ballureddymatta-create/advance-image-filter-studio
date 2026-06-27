import React from 'react';
import {
  Sun,
  Contrast,
  Droplet,
  Shuffle,
  RotateCcw,
  Sparkles,
  Eye,
  Sunset,
  Layers,
  Sparkle,
  Type,
  EyeOff
} from 'lucide-react';
import { FilterSettings, DropShadowSettings } from '../types';

interface FilterSlidersProps {
  filters: FilterSettings;
  onChange: (filters: FilterSettings) => void;
  onResetAll: () => void;
}

export default function FilterSliders({ filters, onChange, onResetAll }: FilterSlidersProps) {
  const updateFilter = <K extends keyof FilterSettings>(key: K, value: FilterSettings[K]) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const updateDropShadow = <K extends keyof DropShadowSettings>(key: K, value: DropShadowSettings[K]) => {
    onChange({
      ...filters,
      dropShadow: {
        ...filters.dropShadow,
        [key]: value,
      },
    });
  };

  // Default values to reset individual parameters
  const defaults: Partial<Record<keyof FilterSettings, number>> = {
    brightness: 100,
    contrast: 100,
    saturate: 100,
    grayscale: 0,
    sepia: 0,
    hueRotate: 0,
    invert: 0,
    blur: 0,
    opacity: 100,
  };

  const handleResetParam = (key: keyof FilterSettings) => {
    if (key in defaults) {
      updateFilter(key, defaults[key] as any);
    }
  };

  const svgOptions = [
    { id: 'none', name: 'No SVG Filter', description: 'Standard CSS filters only' },
    { id: 'svg-noise', name: 'Retro Film Grain', description: 'Dappled monochrome grain texture' },
    { id: 'svg-duotone-warm', name: 'Amber Glow Duotone', description: 'Cozy oranges & purples' },
    { id: 'svg-duotone-cool', name: 'Cyberpunk Duotone', description: 'Icy cyan & dark indigo' },
    { id: 'svg-glitch', name: 'CRT Glitch Prism', description: 'Horizontal split chromatic aberration' },
    { id: 'svg-vignette', name: 'Lomo Warming Vignette', description: 'Vintage color shift & warmth' },
  ];

  return (
    <div className="flex flex-col gap-6 h-full overflow-y-auto pr-1">
      {/* Header & Reset All */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <h2 className="text-sm font-semibold text-white/90 tracking-tight">Manual Adjustments</h2>
          <p className="text-xs text-white/40">Fine-tune individual filter coordinates</p>
        </div>
        <button
          onClick={onResetAll}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white/60 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
      </div>

      {/* Group 1: Light & Contrast */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider">Light & Tone</h3>
        
        {/* Brightness */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              Brightness
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.brightness}%
              </span>
              {filters.brightness !== 100 && (
                <button
                  onClick={() => handleResetParam('brightness')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 100%"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="200"
            step="1"
            value={filters.brightness}
            onChange={(e) => updateFilter('brightness', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>

        {/* Contrast */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <Contrast className="w-3.5 h-3.5 text-sky-400" />
              Contrast
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.contrast}%
              </span>
              {filters.contrast !== 100 && (
                <button
                  onClick={() => handleResetParam('contrast')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 100%"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="200"
            step="1"
            value={filters.contrast}
            onChange={(e) => updateFilter('contrast', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>

        {/* Opacity */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <Eye className="w-3.5 h-3.5 text-white/70" />
              Opacity
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.opacity}%
              </span>
              {filters.opacity !== 100 && (
                <button
                  onClick={() => handleResetParam('opacity')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 100%"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={filters.opacity}
            onChange={(e) => updateFilter('opacity', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>
      </div>

      {/* Group 2: Color Coordinates */}
      <div className="space-y-4 pt-2 border-t border-white/10">
        <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider">Color & Tint</h3>

        {/* Saturation */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <Droplet className="w-3.5 h-3.5 text-pink-500" />
              Saturation
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.saturate}%
              </span>
              {filters.saturate !== 100 && (
                <button
                  onClick={() => handleResetParam('saturate')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 100%"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="300"
            step="1"
            value={filters.saturate}
            onChange={(e) => updateFilter('saturate', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>

        {/* Hue Rotate */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <Shuffle className="w-3.5 h-3.5 text-violet-400" />
              Hue Rotate
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.hueRotate}°
              </span>
              {filters.hueRotate !== 0 && (
                <button
                  onClick={() => handleResetParam('hueRotate')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 0°"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            step="1"
            value={filters.hueRotate}
            onChange={(e) => updateFilter('hueRotate', parseInt(e.target.value))}
            className="w-full h-1.5 bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 via-purple-500 to-red-500 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>

        {/* Grayscale */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <div className="w-3.5 h-3.5 rounded-full border border-white/30 bg-gradient-to-r from-gray-300 to-gray-700" />
              Grayscale
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.grayscale}%
              </span>
              {filters.grayscale !== 0 && (
                <button
                  onClick={() => handleResetParam('grayscale')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 0%"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={filters.grayscale}
            onChange={(e) => updateFilter('grayscale', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>

        {/* Sepia */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <Sunset className="w-3.5 h-3.5 text-amber-600" />
              Sepia Tone
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.sepia}%
              </span>
              {filters.sepia !== 0 && (
                <button
                  onClick={() => handleResetParam('sepia')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 0%"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={filters.sepia}
            onChange={(e) => updateFilter('sepia', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>

        {/* Invert */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Invert Colors
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.invert}%
              </span>
              {filters.invert !== 0 && (
                <button
                  onClick={() => handleResetParam('invert')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 0%"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={filters.invert}
            onChange={(e) => updateFilter('invert', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>
      </div>

      {/* Group 3: Blur & Custom SVG Overlay */}
      <div className="space-y-4 pt-2 border-t border-white/10">
        <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider">Atmosphere & Blur</h3>

        {/* Blur */}
        <div className="space-y-2 group">
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-white/85 select-none">
              <EyeOff className="w-3.5 h-3.5 text-blue-400" />
              Gaussian Blur
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-medium text-white/80 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 min-w-[40px] text-center">
                {filters.blur}px
              </span>
              {filters.blur !== 0 && (
                <button
                  onClick={() => handleResetParam('blur')}
                  className="p-1 text-white/40 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
                  title="Reset to 0px"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="25"
            step="0.5"
            value={filters.blur}
            onChange={(e) => updateFilter('blur', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
          />
        </div>

        {/* SVG Filter Template Dropdown */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-medium text-white/85">
            <Sparkle className="w-3.5 h-3.5 text-white/75 animate-pulse" />
            Special SVG Effect
          </label>
          <div className="relative">
            <select
              value={filters.svgFilter}
              onChange={(e) => updateFilter('svgFilter', e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#0A0A0A] border border-white/10 hover:border-white/20 rounded-lg text-white/80 outline-none focus:border-white/30 focus:ring-1 focus:ring-white/10 transition-all cursor-pointer"
            >
              {svgOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>
          <p className="text-[11px] text-white/40 italic">
            {svgOptions.find((o) => o.id === filters.svgFilter)?.description}
          </p>
        </div>
      </div>

      {/* Group 4: Drop Shadow */}
      <div className="space-y-4 pt-2 border-t border-white/10 pb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-white/45" />
            Drop Shadow
          </h3>
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.dropShadow.active}
              onChange={(e) => updateDropShadow('active', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-7 h-4 bg-white/15 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-white/20 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-white"></div>
            <span className="ml-1.5 text-xs font-medium text-white/60">Enable</span>
          </label>
        </div>

        {filters.dropShadow.active && (
          <div className="space-y-3 bg-[#0A0A0A] p-3 rounded-lg border border-white/10 animate-fadeIn">
            {/* Offset X */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-white/50">
                <span>Offset X</span>
                <span className="font-mono">{filters.dropShadow.x}px</span>
              </div>
              <input
                type="range"
                min="-40"
                max="40"
                step="1"
                value={filters.dropShadow.x}
                onChange={(e) => updateDropShadow('x', parseInt(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
              />
            </div>

            {/* Offset Y */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-white/50">
                <span>Offset Y</span>
                <span className="font-mono">{filters.dropShadow.y}px</span>
              </div>
              <input
                type="range"
                min="-40"
                max="40"
                step="1"
                value={filters.dropShadow.y}
                onChange={(e) => updateDropShadow('y', parseInt(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
              />
            </div>

            {/* Blur */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-white/50">
                <span>Shadow Blur</span>
                <span className="font-mono">{filters.dropShadow.blur}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                step="1"
                value={filters.dropShadow.blur}
                onChange={(e) => updateDropShadow('blur', parseInt(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-white outline-none"
              />
            </div>

            {/* Color */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-white/50 font-medium">Shadow Color</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={filters.dropShadow.color}
                  onChange={(e) => updateDropShadow('color', e.target.value)}
                  className="w-6 h-6 border-0 rounded cursor-pointer p-0 bg-transparent"
                />
                <span className="text-[10px] font-mono text-white/40 uppercase">{filters.dropShadow.color}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
