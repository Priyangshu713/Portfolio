import React from 'react';
import { DividerStyle } from '../lib/themeConfig';

interface SectionDividerProps {
  variant?: DividerStyle | string;
  flip?: boolean;
  fromColor?: string;
  toColor?: string;
  className?: string;
}

// Filled shapes (closed paths including the bottom rectangle)
const filledPaths: Record<string, string> = {
  wave: 'M0,64 C320,128 640,0 960,64 C1280,128 1600,0 1920,64 L1920,160 L0,160 Z',
  curve: 'M0,128 Q960,0 1920,128 L1920,160 L0,160 Z',
  tilt: 'M0,96 L1920,32 L1920,160 L0,160 Z',
  zigzag: 'M0,96 L160,32 L320,96 L480,32 L640,96 L800,32 L960,96 L1120,32 L1280,96 L1440,32 L1600,96 L1760,32 L1920,96 L1920,160 L0,160 Z',
  clouds: 'M0,100 Q80,60 160,100 Q240,140 320,100 Q400,60 480,100 Q560,140 640,100 Q720,60 800,100 Q880,140 960,100 Q1040,60 1120,100 Q1200,140 1280,100 Q1360,60 1440,100 Q1520,140 1600,100 Q1680,60 1760,100 Q1840,140 1920,100 L1920,160 L0,160 Z',
};

// Outline-only paths (the accent stroke that traces the crest — open, not closed)
const outlinePaths: Record<string, string> = {
  wave: 'M0,64 C320,128 640,0 960,64 C1280,128 1600,0 1920,64',
  curve: 'M0,128 Q960,0 1920,128',
  tilt: 'M0,96 L1920,32',
  zigzag: 'M0,96 L160,32 L320,96 L480,32 L640,96 L800,32 L960,96 L1120,32 L1280,96 L1440,32 L1600,96 L1760,32 L1920,96',
  clouds: 'M0,100 Q80,60 160,100 Q240,140 320,100 Q400,60 480,100 Q560,140 640,100 Q720,60 800,100 Q880,140 960,100 Q1040,60 1120,100 Q1200,140 1280,100 Q1360,60 1440,100 Q1520,140 1600,100 Q1680,60 1760,100 Q1840,140 1920,100',
};

// Animated waves use a doubled-width path so they can scroll infinitely
const animatedFilledPath = 'M0,64 C320,128 640,0 960,64 C1280,128 1600,0 1920,64 C2240,128 2560,0 2880,64 C3200,128 3520,0 3840,64 L3840,160 L0,160 Z';
const animatedOutlinePath = 'M0,64 C320,128 640,0 960,64 C1280,128 1600,0 1920,64 C2240,128 2560,0 2880,64 C3200,128 3520,0 3840,64';

const SectionDivider: React.FC<SectionDividerProps> = ({
  variant = 'wave',
  flip = false,
  fromColor = '#ffffff',
  toColor = '#f9fafb',
  className = '',
}) => {
  if (variant === 'none') return null;

  const isAnimated = variant.startsWith('animated_wave');
  const gradientId = `divider-gradient-${variant}-${flip ? 'f' : 'n'}`;

  // Use inline style for the accent — this avoids reliance on Tailwind's dynamic class generation
  const accentStyle = { stroke: 'rgb(var(--primary-500))', opacity: 0.6 };

  return (
    <div
      className={`relative w-full overflow-hidden leading-[0] ${flip ? 'rotate-180' : ''} ${className}`}
      style={{ marginTop: '-1px', marginBottom: '-1px' }}
    >
      <svg
        viewBox="0 0 1920 160"
        preserveAspectRatio="none"
        className="w-full h-[60px] md:h-[80px]"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={fromColor} />
            <stop offset="100%" stopColor={toColor} />
          </linearGradient>
        </defs>
        {isAnimated ? (
          <g className={variant === 'animated_wave' ? 'animate-wave-left' : 'animate-wave-right'}>
            <path d={animatedFilledPath} fill={`url(#${gradientId})`} />
            <path d={animatedOutlinePath} fill="none" style={accentStyle} strokeWidth="3" />
          </g>
        ) : (
          <g>
            <path d={filledPaths[variant] || filledPaths.wave} fill={`url(#${gradientId})`} />
            <path d={outlinePaths[variant] || outlinePaths.wave} fill="none" style={accentStyle} strokeWidth="3" />
          </g>
        )}
      </svg>
    </div>
  );
};

export default SectionDivider;
