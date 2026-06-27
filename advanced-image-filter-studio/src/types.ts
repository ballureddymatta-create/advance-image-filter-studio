export interface DropShadowSettings {
  active: boolean;
  x: number; // in px (-50 to 50)
  y: number; // in px (-50 to 50)
  blur: number; // in px (0 to 50)
  color: string;
}

export interface FilterSettings {
  brightness: number; // 0 to 200 (default 100)
  contrast: number; // 0 to 200 (default 100)
  saturate: number; // 0 to 300 (default 100)
  grayscale: number; // 0 to 100 (default 0)
  sepia: number; // 0 to 100 (default 0)
  hueRotate: number; // 0 to 360 (default 0)
  invert: number; // 0 to 100 (default 0)
  blur: number; // 0 to 25 (default 0)
  opacity: number; // 0 to 100 (default 100)
  dropShadow: DropShadowSettings;
  svgFilter: string; // 'none' | 'noise' | 'duotone-warm' | 'duotone-cool' | 'vignette' | 'glitch'
}

export interface Preset {
  id: string;
  name: string;
  category: 'Classic' | 'Cinematic' | 'Vintage' | 'Creative' | 'Custom';
  description: string;
  filters: FilterSettings;
  isCustom?: boolean;
}

export interface SampleImage {
  id: string;
  name: string;
  url: string;
  category: string;
  credit: string;
}

export type ViewMode = 'single' | 'split' | 'side-by-side';

export interface HistoryState {
  filters: FilterSettings;
  transform: {
    rotate: number; // 0, 90, 180, 270
    flipH: boolean;
    flipV: boolean;
    aspectRatio: string; // 'original' | '1:1' | '16:9' | '4:3' | '3:4'
  };
}
