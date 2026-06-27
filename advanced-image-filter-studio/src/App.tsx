import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sliders,
  Bookmark,
  Code2,
  Undo2,
  Redo2,
  Sparkles,
  Download,
  RotateCcw,
  RefreshCw,
  SlidersHorizontal,
  Image as ImageIcon,
  Check,
  AlertCircle
} from 'lucide-react';
import { FilterSettings, ViewMode, Preset, HistoryState } from './types';
import ImageCanvas, { sampleImages, getFilterCssString } from './components/ImageCanvas';
import FilterSliders from './components/FilterSliders';
import PresetsPanel, { defaultPresets } from './components/PresetsPanel';
import CodeExporter from './components/CodeExporter';
import SvgFilterTemplates from './components/SvgFilterTemplates';

// Baseline default filters
const initialFilters: FilterSettings = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
  invert: 0,
  blur: 0,
  opacity: 100,
  dropShadow: {
    active: false,
    x: 0,
    y: 4,
    blur: 8,
    color: '#000000'
  },
  svgFilter: 'none'
};

export default function App() {
  // Main states
  const [imageUrl, setImageUrl] = useState<string>(sampleImages[0].url);
  const [filters, setFilters] = useState<FilterSettings>(initialFilters);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [activeTab, setActiveTab] = useState<'sliders' | 'presets' | 'code'>('sliders');

  // Transform states
  const [rotate, setRotate] = useState<number>(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<string>('original');

  // Custom presets saved in LocalStorage
  const [customPresets, setCustomPresets] = useState<Preset[]>([]);
  const [activePresetId, setActivePresetId] = useState<string | null>('original');

  // Export configs
  const [exportScale, setExportScale] = useState<number>(1); // 1x or 2x high-res
  const [exportFormat, setExportFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  // Undo / Redo History States
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isUndoingOrRedoing, setIsUndoingOrRedoing] = useState<boolean>(false);

  // Load custom presets on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('filter_studio_custom_presets');
      if (stored) {
        setCustomPresets(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Failed to load custom presets:', err);
    }
  }, []);

  // Save custom preset handler
  const handleSaveCustomPreset = (name: string) => {
    const newPreset: Preset = {
      id: `custom-${Date.now()}`,
      name,
      category: 'Custom',
      description: 'User snapshot configuration',
      filters: { ...filters },
      isCustom: true
    };
    const updated = [...customPresets, newPreset];
    setCustomPresets(updated);
    localStorage.setItem('filter_studio_custom_presets', JSON.stringify(updated));
    setActivePresetId(newPreset.id);
  };

  // Delete custom preset handler
  const handleDeleteCustomPreset = (id: string) => {
    const updated = customPresets.filter((p) => p.id !== id);
    setCustomPresets(updated);
    localStorage.setItem('filter_studio_custom_presets', JSON.stringify(updated));
    if (activePresetId === id) {
      setActivePresetId(null);
    }
  };

  // Preset quick apply handler
  const handleSelectPreset = (presetFilters: FilterSettings) => {
    setFilters({ ...presetFilters });
    // Attempt to match preset id for styling
    const matched = [...defaultPresets, ...customPresets].find(
      (p) => JSON.stringify(p.filters) === JSON.stringify(presetFilters)
    );
    setActivePresetId(matched ? matched.id : null);
  };

  // Parse CSS code sandbox handler
  const handleParseFilters = (parsed: Partial<FilterSettings>) => {
    setFilters((prev) => ({
      ...prev,
      ...parsed
    }));
    setActivePresetId(null);
  };

  // Debounced history logger (to avoid spamming points on every sliding tick)
  useEffect(() => {
    if (isUndoingOrRedoing) {
      setIsUndoingOrRedoing(false);
      return;
    }

    const timer = setTimeout(() => {
      const currentState: HistoryState = {
        filters: { ...filters },
        transform: { rotate, flipH, flipV, aspectRatio }
      };

      // Initial state load
      if (history.length === 0) {
        setHistory([currentState]);
        setHistoryIndex(0);
        return;
      }

      const previousState = history[historyIndex];
      const isDifferent = JSON.stringify(currentState) !== JSON.stringify(previousState);

      if (isDifferent) {
        const truncatedHistory = history.slice(0, historyIndex + 1);
        const newHistory = [...truncatedHistory, currentState].slice(-25); // Max 25 undos
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [filters, rotate, flipH, flipV, aspectRatio]);

  // Undo triggers
  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setIsUndoingOrRedoing(true);
      setHistoryIndex(prevIndex);
      const state = history[prevIndex];
      setFilters({ ...state.filters });
      setRotate(state.transform.rotate);
      setFlipH(state.transform.flipH);
      setFlipV(state.transform.flipV);
      setAspectRatio(state.transform.aspectRatio);
      setActivePresetId(null);
    }
  };

  // Redo triggers
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setIsUndoingOrRedoing(true);
      setHistoryIndex(nextIndex);
      const state = history[nextIndex];
      setFilters({ ...state.filters });
      setRotate(state.transform.rotate);
      setFlipH(state.transform.flipH);
      setFlipV(state.transform.flipV);
      setAspectRatio(state.transform.aspectRatio);
      setActivePresetId(null);
    }
  };

  // Reset core parameters
  const handleResetAll = () => {
    setFilters(initialFilters);
    setActivePresetId('original');
  };

  // High-fidelity canvas drawing and downloading
  const handleDownloadImage = async () => {
    if (!imageUrl) return;
    setExporting(true);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // resolve CORS image issues

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Failed to download source image. CORS policy might be blocking canvas actions.'));
        img.src = imageUrl;
      });

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D rendering is not supported in this browser.');

      // Source image measurements
      let srcX = 0;
      let srcY = 0;
      let srcW = img.naturalWidth;
      let srcH = img.naturalHeight;

      // Crop viewport translation
      if (aspectRatio !== 'original') {
        const parts = aspectRatio.split(':');
        const targetRatio = parseInt(parts[0]) / parseInt(parts[1]);
        const currentRatio = srcW / srcH;

        if (currentRatio > targetRatio) {
          const newW = srcH * targetRatio;
          srcX = (srcW - newW) / 2;
          srcW = newW;
        } else {
          const newH = srcW / targetRatio;
          srcY = (srcH - newH) / 2;
          srcH = newH;
        }
      }

      // Output resolution calculations
      const canvasW = srcW * exportScale;
      const canvasH = srcH * exportScale;

      const isRotated90 = rotate === 90 || rotate === 270;
      if (isRotated90) {
        canvas.width = canvasH;
        canvas.height = canvasW;
      } else {
        canvas.width = canvasW;
        canvas.height = canvasH;
      }

      // Context translation for rotations/flips
      ctx.translate(canvas.width / 2, canvas.height / 2);

      if (rotate !== 0) {
        ctx.rotate((rotate * Math.PI) / 180);
      }

      const scaleX = flipH ? -1 : 1;
      const scaleY = flipV ? -1 : 1;
      ctx.scale(scaleX, scaleY);

      // Bind the CSS filters to canvas context
      ctx.filter = getFilterCssString(filters);

      const destW = isRotated90 ? canvasH : canvasW;
      const destH = isRotated90 ? canvasW : canvasH;

      ctx.drawImage(img, srcX, srcY, srcW, srcH, -destW / 2, -destH / 2, destW, destH);

      // Trigger standard visual download
      const ext = exportFormat === 'image/png' ? 'png' : 'jpg';
      const dataUrl = canvas.toDataURL(exportFormat, 0.92);
      
      const link = document.createElement('a');
      link.download = `filter-studio-export_${Date.now()}.${ext}`;
      link.href = dataUrl;
      link.click();

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err: any) {
      alert(`Export Failed: ${err.message || 'Error executing canvas draw.'}`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E5E5E5] flex flex-col antialiased">
      {/* Hidden Svg definitions */}
      <SvgFilterTemplates />

      {/* Primary Studio Header */}
      <header className="bg-[#0F0F0F]/90 backdrop-blur-md border-b border-white/10 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo / Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white/10 hover:bg-white/15 transition-colors rounded-xl flex items-center justify-center text-white border border-white/10 shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xs uppercase tracking-widest font-semibold text-white">Advanced Image Filter Studio</h1>
                <span className="bg-white/5 text-white/70 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-white/10">
                  v2.0 Professional
                </span>
              </div>
              <p className="text-xs text-white/40 tracking-wide font-medium">Fine-grained CSS & SVG coordinate filters sandbox</p>
            </div>
          </div>

          {/* Core Controls: Undo, Redo & Indicator states */}
          <div className="flex items-center gap-3">
            {/* History tracking controls */}
            <div className="flex items-center bg-[#0A0A0A] p-1 rounded-lg border border-white/10 gap-1">
              <button
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className={`p-1.5 rounded cursor-pointer transition-colors ${
                  historyIndex > 0
                    ? 'text-white/80 hover:text-white hover:bg-white/10'
                    : 'text-white/20 cursor-not-allowed'
                }`}
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              
              <span className="text-[10px] font-mono font-semibold text-white/45 px-1 select-none">
                {historyIndex >= 0 ? historyIndex + 1 : 0} / {history.length}
              </span>

              <button
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                className={`p-1.5 rounded cursor-pointer transition-colors ${
                  historyIndex < history.length - 1
                    ? 'text-white/80 hover:text-white hover:bg-white/10'
                    : 'text-white/20 cursor-not-allowed'
                }`}
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Status Pill */}
            <div className="hidden md:flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-400">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Real-time active
            </div>
          </div>

        </div>
      </header>

      {/* Studio Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column (Canvas Frame Stage) - 7 cols */}
        <div className="lg:col-span-7 flex flex-col">
          <ImageCanvas
            imageUrl={imageUrl}
            onImageChange={(url) => {
              setImageUrl(url);
              handleSelectPreset(initialFilters); // Reset filters on image switch to avoid confusion
            }}
            filters={filters}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            rotate={rotate}
            onRotateChange={setRotate}
            flipH={flipH}
            onFlipHChange={setFlipH}
            flipV={flipV}
            onFlipVChange={setFlipV}
            aspectRatio={aspectRatio}
            onAspectRatioChange={setAspectRatio}
          />
        </div>

        {/* Right Column (Controls Terminal Board) - 5 cols */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          
          {/* Main Controls Card */}
          <div className="bg-[#0F0F0F] border border-white/10 rounded-2xl shadow-xl overflow-hidden flex flex-col flex-1 min-h-[480px]">
            
            {/* Control Sidebar Tabs Header */}
            <div className="flex border-b border-white/10 bg-[#0A0A0A]/50 p-1.5 gap-1 select-none">
              <button
                onClick={() => setActiveTab('sliders')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'sliders'
                    ? 'bg-white/10 text-white shadow-sm border border-white/15'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                Sliders
              </button>
              <button
                onClick={() => setActiveTab('presets')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'presets'
                    ? 'bg-white/10 text-white shadow-sm border border-white/15'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                Presets
              </button>
              <button
                onClick={() => setActiveTab('code')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'code'
                    ? 'bg-white/10 text-white shadow-sm border border-white/15'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                Code Sandbox
              </button>
            </div>

            {/* Scrollable Tab Viewport Wrapper */}
            <div className="flex-1 p-5 overflow-y-auto max-h-[500px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="h-full"
                >
                  {activeTab === 'sliders' && (
                    <FilterSliders
                      filters={filters}
                      onChange={setFilters}
                      onResetAll={handleResetAll}
                    />
                  )}
                  {activeTab === 'presets' && (
                    <PresetsPanel
                      currentFilters={filters}
                      onSelectPreset={handleSelectPreset}
                      customPresets={customPresets}
                      onSaveCustomPreset={handleSaveCustomPreset}
                      onDeleteCustomPreset={handleDeleteCustomPreset}
                      activePresetId={activePresetId}
                    />
                  )}
                  {activeTab === 'code' && (
                    <CodeExporter
                      filters={filters}
                      onParseFilters={handleParseFilters}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* PERSISTENT DOWNLOAD / CANVAS EXPORTER DRAWER PANEL */}
            <div className="border-t border-white/10 bg-[#0A0A0A]/40 p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xs font-bold text-white/80">High-Fidelity Render Engine</h3>
                  <p className="text-[11px] text-white/40 font-medium">Export custom vector files directly to disk</p>
                </div>

                {/* Exporter scale and formats options */}
                <div className="flex items-center gap-2">
                  <select
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as any)}
                    className="px-2 py-1 text-[10px] font-bold bg-[#0A0A0A] border border-white/10 rounded-md text-white/70 outline-none focus:border-white/30 cursor-pointer"
                  >
                    <option value="image/jpeg">JPEG (.jpg)</option>
                    <option value="image/png">PNG (.png)</option>
                  </select>

                  <select
                    value={exportScale}
                    onChange={(e) => setExportScale(parseInt(e.target.value))}
                    className="px-2 py-1 text-[10px] font-bold bg-[#0A0A0A] border border-white/10 rounded-md text-white/70 outline-none focus:border-white/30 cursor-pointer"
                    title="Export scale resolution multiplier"
                  >
                    <option value={1}>1x (Standard)</option>
                    <option value={2}>2x (High-Res HD)</option>
                  </select>
                </div>
              </div>

              {/* Downloading Trigger */}
              <button
                onClick={handleDownloadImage}
                disabled={exporting || !imageUrl}
                className={`w-full py-2.5 rounded-xl text-xs font-bold shadow-sm cursor-pointer transition-all flex items-center justify-center gap-2 ${
                  exporting || !imageUrl
                    ? 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
                    : 'bg-white text-black hover:bg-white/90 hover:shadow-md border border-transparent'
                }`}
              >
                {exporting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Baking high-res pixels...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Render & Download File
                  </>
                )}
              </button>

              {exportSuccess && (
                <div className="bg-emerald-500/10 text-emerald-400 p-2.5 rounded-lg border border-emerald-500/20 text-[11px] flex items-center gap-2 animate-fadeIn">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  Your pixel file has been baked and downloaded successfully!
                </div>
              )}
            </div>

          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#0F0F0F] border-t border-white/5 py-3.5 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-[11px] text-white/30 font-medium gap-2">
          <span>&copy; 2026 Advanced Image Filter Studio. Built via React, Vite, and Tailwind CSS.</span>
          <div className="flex gap-4 select-none">
            <span className="hover:text-white/60 cursor-pointer">Security Sandbox</span>
            <span className="hover:text-white/60 cursor-pointer text-white/50">W3C Canvas compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
