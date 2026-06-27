import React, { useState, useRef, useEffect } from 'react';
import {
  Maximize2,
  RefreshCw,
  RotateCw,
  Columns,
  Sparkles,
  UploadCloud,
  Layers,
  FlipHorizontal,
  FlipVertical,
  Eye,
  CheckCircle,
  EyeOff,
  Link2,
  Image as ImageIcon
} from 'lucide-react';
import { FilterSettings, ViewMode, SampleImage } from '../types';

interface ImageCanvasProps {
  imageUrl: string;
  onImageChange: (url: string) => void;
  filters: FilterSettings;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  rotate: number;
  onRotateChange: (deg: number) => void;
  flipH: boolean;
  onFlipHChange: (val: boolean) => void;
  flipV: boolean;
  onFlipVChange: (val: boolean) => void;
  aspectRatio: string;
  onAspectRatioChange: (ratio: string) => void;
}

export const sampleImages: SampleImage[] = [
  {
    id: 'sample-portrait',
    name: 'Fashion Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80',
    category: 'Portrait',
    credit: 'Priscilla Du Preez'
  },
  {
    id: 'sample-neon',
    name: 'Cyber Neon',
    url: 'https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&w=1000&q=80',
    category: 'Vibrant',
    credit: 'Sander Weeteling'
  },
  {
    id: 'sample-landscape',
    name: 'Yosemite Mountain',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    category: 'Landscape',
    credit: 'Ansel Adams Tribute'
  },
  {
    id: 'sample-still',
    name: 'Retro Tech',
    url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80',
    category: 'Vintage',
    credit: 'Unsplash Studio'
  }
];

export function getFilterCssString(filters: FilterSettings): string {
  const parts = [
    `brightness(${filters.brightness}%)`,
    `contrast(${filters.contrast}%)`,
    `saturate(${filters.saturate}%)`,
    `grayscale(${filters.grayscale}%)`,
    `sepia(${filters.sepia}%)`,
    `hue-rotate(${filters.hueRotate}deg)`,
    `invert(${filters.invert}%)`,
    `blur(${filters.blur}px)`,
    `opacity(${filters.opacity}%)`
  ];

  if (filters.dropShadow.active) {
    parts.push(
      `drop-shadow(${filters.dropShadow.x}px ${filters.dropShadow.y}px ${filters.dropShadow.blur}px ${filters.dropShadow.color})`
    );
  }

  if (filters.svgFilter !== 'none') {
    parts.push(`url(#${filters.svgFilter})`);
  }

  return parts.join(' ');
}

export default function ImageCanvas({
  imageUrl,
  onImageChange,
  filters,
  viewMode,
  onViewModeChange,
  rotate,
  onRotateChange,
  flipH,
  onFlipHChange,
  flipV,
  onFlipVChange,
  aspectRatio,
  onAspectRatioChange
}: ImageCanvasProps) {
  const [splitDivider, setSplitDivider] = useState(50); // percentage (0 to 100)
  const [isHoldingOriginal, setIsHoldingOriginal] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingSplit = useRef(false);

  // Compile CSS filter string
  const currentFiltersCss = isHoldingOriginal ? 'none' : getFilterCssString(filters);

  // Apply transforms style
  const getTransformStyle = () => {
    const transforms: string[] = [];
    if (rotate !== 0) transforms.push(`rotate(${rotate}deg)`);
    if (flipH) transforms.push('scaleX(-1)');
    if (flipV) transforms.push('scaleY(-1)');
    return transforms.length > 0 ? transforms.join(' ') : 'none';
  };

  // Get Aspect Ratio tailwind wrapper classes
  const getAspectRatioClasses = () => {
    switch (aspectRatio) {
      case '1:1': return 'aspect-square max-h-[450px]';
      case '16:9': return 'aspect-video max-h-[350px]';
      case '4:3': return 'aspect-[4/3] max-h-[400px]';
      case '3:4': return 'aspect-[3/4] max-h-[480px]';
      default: return 'max-h-[500px] w-auto h-auto';
    }
  };

  // Drag and drop local image upload
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageChange(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageChange(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrlInput.trim()) {
      onImageChange(imageUrlInput.trim());
      setShowUrlInput(false);
      setImageUrlInput('');
    }
  };

  // Split Divider Drag Logic
  const handleSplitTouchStart = () => {
    isDraggingSplit.current = true;
  };

  const handleSplitMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingSplit.current = true;
  };

  useEffect(() => {
    const handleMove = (clientX: number) => {
      if (!isDraggingSplit.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = clientX - rect.left;
      const percentage = Math.max(0, Math.min(100, (relativeX / rect.width) * 100));
      setSplitDivider(percentage);
    };

    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX);
    };

    const handleMouseUp = () => {
      isDraggingSplit.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Upper bar: Layout Controls, Ratio Selector, and Orientation tools */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F0F0F] p-3 rounded-xl border border-white/10 shadow-sm">
        {/* Layout Selectors */}
        <div className="flex items-center gap-1 bg-[#0A0A0A] p-1 rounded-lg border border-white/10">
          <button
            onClick={() => onViewModeChange('single')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              viewMode === 'single'
                ? 'bg-white/10 text-white shadow-xs border border-white/10'
                : 'text-white/40 hover:text-white/80'
            }`}
          >
            Single
          </button>
          <button
            onClick={() => onViewModeChange('split')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              viewMode === 'split'
                ? 'bg-white/10 text-white shadow-xs border border-white/10'
                : 'text-white/40 hover:text-white/80'
            }`}
          >
            Split Slider
          </button>
          <button
            onClick={() => onViewModeChange('side-by-side')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
              viewMode === 'side-by-side'
                ? 'bg-white/10 text-white shadow-xs border border-white/10'
                : 'text-white/40 hover:text-white/80'
            }`}
          >
            Side-by-Side
          </button>
        </div>

        {/* Framing / Crop Viewport Presets */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-white/40 select-none">Aspect Ratio:</span>
          <select
            value={aspectRatio}
            onChange={(e) => onAspectRatioChange(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-[#0A0A0A] border border-white/10 rounded-lg text-white/70 outline-none focus:border-white/30 cursor-pointer"
          >
            <option value="original">Original</option>
            <option value="1:1">1:1 Square</option>
            <option value="16:9">16:9 Landscape</option>
            <option value="4:3">4:3 Photo</option>
            <option value="3:4">3:4 Portrait</option>
          </select>
        </div>

        {/* Orientation Transforms */}
        <div className="flex items-center gap-1.5 border-l border-white/10 pl-3">
          <button
            onClick={() => onRotateChange((rotate + 90) % 360)}
            className="p-1.5 text-white/60 hover:text-white hover:bg-white/5 rounded-lg border border-white/10 cursor-pointer"
            title="Rotate 90° Clockwise"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => onFlipHChange(!flipH)}
            className={`p-1.5 rounded-lg border cursor-pointer ${
              flipH
                ? 'text-white bg-white/15 border-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5 border-white/10'
            }`}
            title="Flip Horizontal"
          >
            <FlipHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={() => onFlipVChange(!flipV)}
            className={`p-1.5 rounded-lg border cursor-pointer ${
              flipV
                ? 'text-white bg-white/15 border-white/20'
                : 'text-white/60 hover:text-white hover:bg-white/5 border-white/10'
            }`}
            title="Flip Vertical"
          >
            <FlipVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div
        ref={containerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex-1 min-h-[380px] bg-[#0A0A0A] rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden transition-all select-none shadow-inner ${
          dragOver ? 'border-white/40 bg-white/5' : 'border-white/10'
        }`}
      >
        {/* Background checkerboard grid pattern for transparent images */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(45deg,#000_25%,transparent_25%),linear-gradient(-45deg,#000_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#000_75%),linear-gradient(-45deg,transparent_75%,#000_75%)] bg-[size:24px_24px] bg-[position:0_0,0_12px,12px_-12px,12px_0]" />

        {imageUrl ? (
          /* Render workspace depending on the ViewMode */
          <div className="w-full h-full flex items-center justify-center p-6">
            
            {/* VIEW MODE 1: SINGLE SCREEN WITH A/B HOLD COMPRESSION */}
            {viewMode === 'single' && (
              <div className="relative flex flex-col items-center">
                <div
                  className={`relative overflow-hidden shadow-2xl rounded-xl transition-all duration-300 ${getAspectRatioClasses()}`}
                >
                  <img
                    src={imageUrl}
                    alt="Filtered Canvas"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover origin-center transition-transform"
                    style={{
                      filter: currentFiltersCss,
                      transform: getTransformStyle(),
                    }}
                  />
                </div>

                {/* Quick hold compare overlay trigger */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/80 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/10 shadow-lg transition-all scale-95 hover:scale-100">
                  <button
                    onMouseDown={() => setIsHoldingOriginal(true)}
                    onMouseUp={() => setIsHoldingOriginal(false)}
                    onMouseLeave={() => setIsHoldingOriginal(false)}
                    onTouchStart={() => setIsHoldingOriginal(true)}
                    onTouchEnd={() => setIsHoldingOriginal(false)}
                    className="text-xs font-semibold text-white tracking-wide select-none cursor-pointer flex items-center gap-1.5"
                  >
                    {isHoldingOriginal ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-white/80" />
                        Showing Original Image
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-white/80" />
                        Hold to Compare
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* VIEW MODE 2: SPLIT SCREEN SCRUBBER SLIDER */}
            {viewMode === 'split' && (
              <div className="relative w-full max-w-[650px] h-full flex items-center justify-center">
                <div
                  className={`relative overflow-hidden shadow-2xl rounded-xl select-none ${getAspectRatioClasses()} w-full`}
                  style={{ userSelect: 'none' }}
                >
                  {/* Underlay layer: The Filtered (After) Image */}
                  <img
                    src={imageUrl}
                    alt="Filtered Stage"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover origin-center pointer-events-none"
                    style={{
                      filter: getFilterCssString(filters),
                      transform: getTransformStyle(),
                    }}
                  />

                  {/* Overlay layer: The Original (Before) Image, clipped via width */}
                  <div
                    className="absolute inset-0 overflow-hidden border-r-2 border-white pointer-events-none transition-none"
                    style={{
                      width: `${splitDivider}%`,
                    }}
                  >
                    {/* Maintain full image size inside cropped parent to avoid squishing */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        width: containerRef.current ? `${containerRef.current.clientWidth - 48}px` : '600px',
                        height: '100%',
                      }}
                    >
                      <img
                        src={imageUrl}
                        alt="Original Stage"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover origin-center"
                        style={{
                          transform: getTransformStyle(),
                        }}
                      />
                    </div>
                  </div>

                  {/* Before / After visual labels */}
                  <div className="absolute top-3 left-3 bg-black/80 px-2.5 py-1 text-[10px] text-white/50 border border-white/5 rounded pointer-events-none select-none uppercase tracking-wider">
                    Original
                  </div>
                  <div className="absolute top-3 right-3 bg-white/95 text-black px-2.5 py-1 text-[10px] font-bold rounded pointer-events-none select-none uppercase tracking-wider">
                    Filtered
                  </div>

                  {/* Absolute Slider Scrub Handle */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize flex items-center justify-center select-none"
                    style={{ left: `${splitDivider}%` }}
                    onMouseDown={handleSplitMouseDown}
                    onTouchStart={handleSplitTouchStart}
                  >
                    <div className="w-8 h-8 bg-[#0F0F0F] border border-white/15 text-white shadow-xl rounded-full flex items-center justify-center -ml-3.5 hover:scale-105 transition-transform">
                      <Columns className="w-4 h-4 rotate-90" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW MODE 3: SIDE-BY-SIDE PANES */}
            {viewMode === 'side-by-side' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full items-center justify-center">
                {/* Left: Original */}
                <div className="flex flex-col items-center gap-2">
                  <div className="text-[10px] uppercase font-bold text-white/40 tracking-widest select-none">
                    Before (Original)
                  </div>
                  <div className={`relative overflow-hidden shadow-lg rounded-xl ${getAspectRatioClasses()}`}>
                    <img
                      src={imageUrl}
                      alt="Original Reference"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover origin-center"
                      style={{
                        transform: getTransformStyle(),
                      }}
                    />
                  </div>
                </div>

                {/* Right: Filtered */}
                <div className="flex flex-col items-center gap-2">
                  <div className="text-[10px] uppercase font-bold text-white/70 tracking-widest select-none">
                    After (Applied Filters)
                  </div>
                  <div className={`relative overflow-hidden shadow-lg rounded-xl ${getAspectRatioClasses()}`}>
                    <img
                      src={imageUrl}
                      alt="Filtered Reference"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover origin-center"
                      style={{
                        filter: getFilterCssString(filters),
                        transform: getTransformStyle(),
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

          </div>
        ) : (
          /* Empty/Fallback State - Interactive Upload Dropzone */
          <div className="text-center p-8 max-w-sm flex flex-col items-center">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 mb-4 shadow-md">
              <UploadCloud className="w-8 h-8 text-white/85" />
            </div>
            <h3 className="text-sm font-semibold text-white tracking-wide">Upload an image to start</h3>
            <p className="text-xs text-white/40 mt-1 max-w-[280px]">
              Drag and drop an image file, choose from stock gallery below, or browse your local files.
            </p>
            <div className="mt-4 flex flex-col sm:flex-row gap-2 w-full justify-center">
              <label className="px-4 py-2 bg-white text-black hover:bg-white/90 text-xs font-semibold rounded-lg cursor-pointer transition-colors shadow-lg border border-transparent">
                Browse Files
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/80 rounded-lg border border-white/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                From Link
              </button>
            </div>

            {showUrlInput && (
              <form onSubmit={handleUrlSubmit} className="mt-3 flex gap-1.5 w-full max-w-xs animate-slideDown">
                <input
                  type="url"
                  placeholder="Paste direct image URL..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-[#0F0F0F] border border-white/10 rounded-md text-white outline-none focus:border-white/30"
                  required
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-white text-black hover:bg-white/90 text-xs font-semibold rounded-md cursor-pointer transition-colors"
                >
                  Load
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Dock Area: Stock Samples & Custom File Uploader Trigger */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center px-1">
          <span className="text-xs font-semibold text-white/40 flex items-center gap-1 select-none">
            <ImageIcon className="w-3.5 h-3.5 text-white/30" />
            Workspace Sourcing
          </span>
          {imageUrl && (
            <label className="text-[11px] font-medium text-white/60 hover:text-white hover:underline cursor-pointer flex items-center gap-1 select-none">
              <UploadCloud className="w-3 h-3" />
              Upload different image
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Thumbnail Track */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {sampleImages.map((img) => {
            const isSelected = imageUrl === img.url;
            return (
              <button
                key={img.id}
                onClick={() => onImageChange(img.url)}
                className={`group relative h-14 rounded-lg overflow-hidden border transition-all text-left flex items-center cursor-pointer ${
                  isSelected
                    ? 'border-white ring-2 ring-white/10 bg-white/5'
                    : 'border-white/5 bg-[#0F0F0F] hover:border-white/15 hover:shadow-md'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-full object-cover border-r border-white/5 group-hover:scale-105 transition-transform"
                />
                <div className="p-1.5 flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-white/80 truncate leading-tight flex items-center gap-1">
                    {img.name}
                    {isSelected && <CheckCircle className="w-3 h-3 text-white shrink-0" />}
                  </p>
                  <p className="text-[9px] text-white/40 truncate mt-0.5">by {img.credit}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
