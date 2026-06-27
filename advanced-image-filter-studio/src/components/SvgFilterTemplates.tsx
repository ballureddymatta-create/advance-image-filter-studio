import React from 'react';

export default function SvgFilterTemplates() {
  return (
    <svg
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs>
        {/* Retro Noise / Film Grain Filter */}
        <filter id="svg-noise" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.6"
            numOctaves="3"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0  0  0  0.15 0"
            in="noise"
            result="coloredNoise"
          />
          <feBlend mode="overlay" in="SourceGraphic" in2="coloredNoise" />
        </filter>

        {/* Warm Vintage Duotone (Amber & Purple) */}
        <filter id="svg-duotone-warm">
          <feColorMatrix
            type="matrix"
            values="0.2126 0.7152 0.0722 0 0
                    0.2126 0.7152 0.0722 0 0
                    0.2126 0.7152 0.0722 0 0
                    0      0      0      1 0"
            result="grayscale"
          />
          <feComponentTransfer in="grayscale">
            {/* R channel: map blacks to deep purple (0.2), whites to bright orange/yellow (1.0) */}
            <feFuncR type="table" tableValues="0.2 0.95" />
            {/* G channel: map blacks to deep blue/purple (0.05), whites to amber (0.7) */}
            <feFuncG type="table" tableValues="0.05 0.55" />
            {/* B channel: map blacks to pinkish/purple (0.4), whites to pale yellow (0.2) */}
            <feFuncB type="table" tableValues="0.4 0.2" />
            <feFuncA type="identity" />
          </feComponentTransfer>
        </filter>

        {/* Cool Cyberpunk Duotone (Cyan & Deep Blue) */}
        <filter id="svg-duotone-cool">
          <feColorMatrix
            type="matrix"
            values="0.2126 0.7152 0.0722 0 0
                    0.2126 0.7152 0.0722 0 0
                    0.2126 0.7152 0.0722 0 0
                    0      0      0      1 0"
            result="grayscale"
          />
          <feComponentTransfer in="grayscale">
            {/* R channel: deep navy (0.05) to light teal (0.1) */}
            <feFuncR type="table" tableValues="0.05 0.2" />
            {/* G channel: deep navy (0.0) to cyan/green (0.85) */}
            <feFuncG type="table" tableValues="0.0 0.8" />
            {/* B channel: dark indigo (0.3) to vibrant neon blue (0.95) */}
            <feFuncB type="table" tableValues="0.25 0.95" />
            <feFuncA type="identity" />
          </feComponentTransfer>
        </filter>

        {/* Glitch / Color Fringe Shift Filter */}
        <filter id="svg-glitch">
          {/* Create an offset channel for red */}
          <feOffset dx="-5" dy="0" in="SourceGraphic" result="redShift" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0"
            in="redShift"
            result="redChannel"
          />
          {/* Create an offset channel for cyan (green + blue) */}
          <feOffset dx="5" dy="2" in="SourceGraphic" result="cyanShift" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0
                    0 1 0 0 0
                    0 0 1 0 0
                    0 0 0 1 0"
            in="cyanShift"
            result="cyanChannel"
          />
          {/* Blend red and cyan together */}
          <feBlend mode="screen" in="redChannel" in2="cyanChannel" result="shifted" />
          {/* Displace the graphics dynamically */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05 0.95"
            numOctaves="1"
            result="glitchNoise"
          />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0
                    0 1 0 0 0
                    0 0 1 0 0
                    0 0 0 0.4 0"
            in="glitchNoise"
            result="lowOpacityNoise"
          />
          <feDisplacementMap
            scale="12"
            xChannelSelector="R"
            yChannelSelector="G"
            in="shifted"
            in2="lowOpacityNoise"
            result="displaced"
          />
          {/* Merge displaced image with original to prevent full separation */}
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="displaced" />
          </feMerge>
        </filter>

        {/* Vintage Vignette / Light Leak Overlay */}
        <filter id="svg-vignette">
          <feComponentTransfer>
            <feFuncR type="linear" slope="0.9" />
            <feFuncG type="linear" slope="0.85" />
            <feFuncB type="linear" slope="0.75" />
          </feComponentTransfer>
          {/* Subtle color temperature warming */}
          <feColorMatrix
            type="matrix"
            values="1.05 0    0    0 0
                    0    1.02 0    0 0
                    0    0    0.95 0 0
                    0    0    0    1 0"
          />
        </filter>
      </defs>
    </svg>
  );
}
