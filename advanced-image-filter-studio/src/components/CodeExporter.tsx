import React, { useState } from 'react';
import { Copy, Check, Terminal, Code2, RefreshCw, AlertCircle } from 'lucide-react';
import { FilterSettings } from '../types';
import { getFilterCssString } from './ImageCanvas';

interface CodeExporterProps {
  filters: FilterSettings;
  onParseFilters: (parsed: Partial<FilterSettings>) => void;
}

export function parseFilterString(css: string): Partial<FilterSettings> | null {
  // Strip comments, quotes, inline braces, semicolons, etc.
  const cleaned = css
    .replace(/\/\*[\s\S]*?\*\//g, '') // remove comments
    .replace(/filter\s*:\s*/i, '') // remove "filter:"
    .replace(/style\s*=\s*\{\{\s*filter\s*:\s*/i, '') // remove react prefix
    .replace(/[;}"']/g, ' ') // replace ending chars with spaces
    .trim();

  const result: any = {};
  let hasMatch = false;

  // Pattern extractors
  const matchers = {
    brightness: /brightness\(\s*(\d+)%\s*\)/i,
    contrast: /contrast\(\s*(\d+)%\s*\)/i,
    saturate: /saturate\(\s*(\d+)%\s*\)/i,
    grayscale: /grayscale\(\s*(\d+)%\s*\)/i,
    sepia: /sepia\(\s*(\d+)%\s*\)/i,
    hueRotate: /hue-rotate\(\s*(\d+)deg\s*\)/i,
    invert: /invert\(\s*(\d+)%\s*\)/i,
    blur: /blur\(\s*([\d\.]+)px\s*\)/i,
    opacity: /opacity\(\s*(\d+)%\s*\)/i,
  };

  for (const [key, regex] of Object.entries(matchers)) {
    const match = cleaned.match(regex);
    if (match) {
      hasMatch = true;
      if (key === 'blur') {
        result[key] = parseFloat(match[1]);
      } else {
        result[key] = parseInt(match[1]);
      }
    }
  }

  // Parse Drop Shadow: drop-shadow(x y blur color)
  const shadowMatch = cleaned.match(/drop-shadow\(\s*(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+([^)]+)\)/i);
  if (shadowMatch) {
    hasMatch = true;
    result.dropShadow = {
      active: true,
      x: parseInt(shadowMatch[1]),
      y: parseInt(shadowMatch[2]),
      blur: parseInt(shadowMatch[3]),
      color: shadowMatch[4].trim(),
    };
  } else if (cleaned.includes('drop-shadow')) {
    // fallback if slightly different
  } else {
    // If no drop-shadow, set active to false when parsing
    result.dropShadow = { active: false, x: 0, y: 4, blur: 8, color: '#000000' };
  }

  // Parse SVG Filter url(#id)
  const svgMatch = cleaned.match(/url\(\s*#([\w\-]+)\s*\)/i);
  if (svgMatch) {
    hasMatch = true;
    result.svgFilter = svgMatch[1];
  } else {
    result.svgFilter = 'none';
  }

  return hasMatch ? result : null;
}

export default function CodeExporter({ filters, onParseFilters }: CodeExporterProps) {
  const [format, setFormat] = useState<'css' | 'react' | 'tailwind'>('css');
  const [isCopied, setIsCopied] = useState(false);
  const [sandboxInput, setSandboxInput] = useState('');
  const [sandboxError, setSandboxError] = useState<string | null>(null);
  const [sandboxSuccess, setSandboxSuccess] = useState(false);

  const filterString = getFilterCssString(filters);

  // Generate output block based on format selection
  const getCodeString = () => {
    switch (format) {
      case 'react':
        return `const filterStyle = {\n  filter: "${filterString}"\n};\n\n// Apply to JSX\n<img src="image.jpg" style={filterStyle} />`;
      case 'tailwind':
        // Generate space-replaced arbitrary filter class
        const twFriendly = filterString.replace(/\s+/g, '_');
        return `<img\n  src="image.jpg"\n  className="[filter:${twFriendly}]"\n/>`;
      default:
        return `.filtered-image {\n  filter: ${filterString};\n}`;
    }
  };

  const handleCopy = async () => {
    try {
      let textToCopy = '';
      if (format === 'css') {
        textToCopy = `filter: ${filterString};`;
      } else if (format === 'react') {
        textToCopy = `filter: "${filterString}"`;
      } else {
        textToCopy = `[filter:${filterString.replace(/\s+/g, '_')}]`;
      }
      await navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSandboxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSandboxError(null);
    setSandboxSuccess(false);

    if (!sandboxInput.trim()) return;

    const parsed = parseFilterString(sandboxInput);
    if (parsed) {
      onParseFilters(parsed);
      setSandboxSuccess(true);
      setTimeout(() => setSandboxSuccess(false), 2500);
    } else {
      setSandboxError("Could not recognize any valid CSS filters. Ensure format is: brightness(X%) contrast(X%) etc.");
    }
  };

  const handleInsertActiveFilters = () => {
    setSandboxInput(`filter: ${filterString};`);
  };

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Code Export Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white/90 tracking-tight flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-white/70" />
              Code Generator
            </h2>
            <p className="text-xs text-white/40">Copy styling vectors directly for codebases</p>
          </div>

          <div className="flex items-center bg-[#0A0A0A] p-0.5 rounded-lg border border-white/10">
            <button
              onClick={() => setFormat('css')}
              className={`px-2 py-1 text-[10px] font-bold rounded transition-all cursor-pointer ${
                format === 'css' ? 'bg-white/10 text-white shadow-xs border border-white/10' : 'text-white/40 hover:text-white'
              }`}
            >
              CSS
            </button>
            <button
              onClick={() => setFormat('react')}
              className={`px-2 py-1 text-[10px] font-bold rounded transition-all cursor-pointer ${
                format === 'react' ? 'bg-white/10 text-white shadow-xs border border-white/10' : 'text-white/40 hover:text-white'
              }`}
            >
              React
            </button>
            <button
              onClick={() => setFormat('tailwind')}
              className={`px-2 py-1 text-[10px] font-bold rounded transition-all cursor-pointer ${
                format === 'tailwind' ? 'bg-white/10 text-white shadow-xs border border-white/10' : 'text-white/40 hover:text-white'
              }`}
            >
              Tailwind
            </button>
          </div>
        </div>

        {/* Display Terminal */}
        <div className="relative group">
          <pre className="w-full bg-[#0A0A0A] text-white/85 font-mono text-[11px] p-4 rounded-xl overflow-x-auto leading-relaxed border border-white/10 shadow-lg">
            <code>{getCodeString()}</code>
          </pre>

          <button
            onClick={handleCopy}
            className="absolute top-3 right-3 p-1.5 bg-[#0F0F0F] hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition-all border border-white/10 cursor-pointer shadow-md"
            title="Copy Code"
          >
            {isCopied ? (
              <span className="flex items-center gap-1 text-[10px] font-bold px-1 text-emerald-400">
                <Check className="w-3.5 h-3.5" />
                Copied!
              </span>
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Code Sandbox Input Terminal */}
      <div className="space-y-3 pt-3 border-t border-white/10 pb-2">
        <div>
          <h3 className="text-xs font-semibold text-white/85 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-white/60" />
            Filter Parser Sandbox
          </h3>
          <p className="text-[11px] text-white/40 mt-0.5">
            Paste an existing CSS filter string to feed back into sliders
          </p>
        </div>

        <form onSubmit={handleSandboxSubmit} className="space-y-2">
          <div className="relative">
            <textarea
              value={sandboxInput}
              onChange={(e) => setSandboxInput(e.target.value)}
              placeholder='Paste filter code, e.g. "brightness(120%) saturate(150%) blur(1px)"'
              rows={2}
              className="w-full p-2.5 font-mono text-[11px] bg-[#0A0A0A] border border-white/10 hover:border-white/20 focus:border-white/30 rounded-lg text-white outline-none transition-all resize-none placeholder-white/20"
            />
            {sandboxInput.length === 0 && (
              <button
                type="button"
                onClick={handleInsertActiveFilters}
                className="absolute right-2.5 bottom-2.5 text-[10px] font-semibold text-white/80 hover:text-white cursor-pointer flex items-center gap-1 bg-[#0F0F0F] hover:bg-white/5 px-2 py-1 rounded border border-white/10 shadow-xs"
              >
                <RefreshCw className="w-3 h-3" />
                Fill Active
              </button>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-white text-black hover:bg-white/90 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
            >
              Parse & Sync Sliders
            </button>
          </div>
        </form>

        {/* Feedback states */}
        {sandboxError && (
          <div className="bg-red-950/20 text-red-400 p-2.5 rounded-lg border border-red-900/30 text-[11px] flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
            <span>{sandboxError}</span>
          </div>
        )}

        {sandboxSuccess && (
          <div className="bg-[#0F0F0F] text-emerald-400 p-2.5 rounded-lg border border-emerald-900/30 text-[11px] flex items-start gap-2 animate-fadeIn">
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>Sliders synchronized successfully! Active presets updated.</span>
          </div>
        )}
      </div>
    </div>
  );
}
