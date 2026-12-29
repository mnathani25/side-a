import React, { useMemo } from 'react';

interface SleeveArtProps {
  seed: number;
  title?: string;
  size?: 'cover' | 'thumb';
  className?: string;
}

/** Deterministic PRNG (Mulberry32) so every track gets a repeatable sleeve. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTE = {
  paperBg: ['#231728', '#1e1425', '#2a1b2d', '#1c1528'],
  coral: '#eb6d5c',
  coralDeep: '#d45247',
  peach: '#f4ae88',
  peachLight: '#f8c9a8',
  cobalt: '#3d6ce0',
  cobaltDeep: '#284cb2',
  plumSoft: '#35223c',
  cream: '#f6efea',
};

interface ShapeSpec {
  id: string;
  kind: 'circle' | 'pill' | 'arch' | 'blob' | 'rect' | 'triangle' | 'halfCircle';
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  fill: string;
  opacity: number;
  shadow: boolean;
}

function generateShapes(seed: number): { bg: string; shapes: ShapeSpec[]; accentDot: { cx: number; cy: number; r: number; fill: string } } {
  const rand = mulberry32(seed * 7919 + 13);
  const bg = PALETTE.paperBg[Math.floor(rand() * PALETTE.paperBg.length)];

  // Guarantee coral, peach, and cobalt are all generously represented
  const baseColors = [
    PALETTE.cobalt,
    PALETTE.coral,
    PALETTE.peach,
    PALETTE.cobaltDeep,
    PALETTE.coralDeep,
    PALETTE.peachLight,
  ];

  const kinds: ShapeSpec['kind'][] = ['arch', 'blob', 'circle', 'pill', 'rect', 'halfCircle', 'triangle'];
  const shapes: ShapeSpec[] = [];

  // Layer 1: large background paper sheet
  const sheetColor = rand() > 0.5 ? PALETTE.cobaltDeep : PALETTE.plumSoft;
  shapes.push({
    id: 'sheet-back',
    kind: rand() > 0.45 ? 'rect' : 'arch',
    x: 10 + rand() * 80,
    y: 40 + rand() * 90,
    w: 220 + rand() * 140,
    h: 220 + rand() * 140,
    rot: (rand() - 0.5) * 28,
    fill: sheetColor,
    opacity: 0.94,
    shadow: true,
  });

  // Layers 2–6: overlapping cut-paper coral, peach, and cobalt forms
  const mandatoryColors = [PALETTE.coral, PALETTE.cobalt, PALETTE.peach];
  for (let i = 0; i < 5; i++) {
    const fill =
      i < mandatoryColors.length
        ? mandatoryColors[i]
        : baseColors[Math.floor(rand() * baseColors.length)];
    const kind = kinds[Math.floor(rand() * kinds.length)];

    const zoneAngle = (i / 5) * Math.PI * 2 + rand() * 0.9;
    const radius = 58 + rand() * 96;
    const cx = 200 + Math.cos(zoneAngle) * radius;
    const cy = 200 + Math.sin(zoneAngle) * radius;
    const size = 115 + rand() * 145;

    shapes.push({
      id: `layer-${i}`,
      kind,
      x: cx,
      y: cy,
      w: size,
      h: kind === 'pill' ? size * (0.42 + rand() * 0.2) : size * (0.76 + rand() * 0.36),
      rot: (rand() - 0.5) * 84,
      fill,
      opacity: i === 4 ? 0.92 : 0.97,
      shadow: true,
    });
  }

  // Layer 7: delicate foreground paper strip / arc
  shapes.push({
    id: 'strip-front',
    kind: rand() > 0.5 ? 'pill' : 'circle',
    x: 130 + rand() * 140,
    y: 120 + rand() * 160,
    w: 84 + rand() * 76,
    h: 36 + rand() * 52,
    rot: (rand() - 0.5) * 110,
    fill: rand() > 0.4 ? PALETTE.peachLight : PALETTE.cream,
    opacity: 0.9,
    shadow: true,
  });

  const accentDot = {
    cx: 90 + rand() * 220,
    cy: 90 + rand() * 220,
    r: 14 + rand() * 16,
    fill: rand() > 0.5 ? PALETTE.coral : PALETTE.cobalt,
  };

  return { bg, shapes, accentDot };
}

function renderShape(shape: ShapeSpec, filterId: string) {
  const transform = `translate(${shape.x.toFixed(1)}, ${shape.y.toFixed(1)}) rotate(${shape.rot.toFixed(1)})`;
  const hw = shape.w / 2;
  const hh = shape.h / 2;
  const common = {
    fill: shape.fill,
    fillOpacity: shape.opacity,
    filter: shape.shadow ? `url(#${filterId})` : undefined,
  };

  switch (shape.kind) {
    case 'circle':
      return <circle key={shape.id} cx={0} cy={0} r={hw} transform={transform} {...common} />;
    case 'pill':
      return (
        <rect
          key={shape.id}
          x={-hw}
          y={-hh}
          width={shape.w}
          height={shape.h}
          rx={hh}
          transform={transform}
          {...common}
        />
      );
    case 'rect':
      return (
        <rect
          key={shape.id}
          x={-hw}
          y={-hh}
          width={shape.w}
          height={shape.h}
          rx={18}
          transform={transform}
          {...common}
        />
      );
    case 'arch': {
      const r = hw;
      const d = `M ${-hw} ${hh} L ${-hw} ${-hh + r} A ${r} ${r} 0 0 1 ${hw} ${-hh + r} L ${hw} ${hh} Z`;
      return <path key={shape.id} d={d} transform={transform} {...common} />;
    }
    case 'halfCircle': {
      const d = `M ${-hw} ${hh * 0.45} A ${hw} ${hw} 0 0 1 ${hw} ${hh * 0.45} Z`;
      return <path key={shape.id} d={d} transform={transform} {...common} />;
    }
    case 'triangle': {
      const d = `M 0 ${-hh} L ${hw} ${hh} L ${-hw} ${hh} Z`;
      return (
        <path
          key={shape.id}
          d={d}
          stroke={shape.fill}
          strokeWidth={18}
          strokeLinejoin="round"
          transform={transform}
          {...common}
        />
      );
    }
    case 'blob':
    default: {
      const d = [
        `M ${(-hw * 0.85).toFixed(1)} ${(-hh * 0.25).toFixed(1)}`,
        `C ${(-hw * 0.65).toFixed(1)} ${(-hh * 1.15).toFixed(1)}, ${(hw * 0.6).toFixed(1)} ${(-hh * 1.05).toFixed(1)}, ${(hw * 0.92).toFixed(1)} ${(-hh * 0.2).toFixed(1)}`,
        `C ${(hw * 1.15).toFixed(1)} ${(hh * 0.55).toFixed(1)}, ${(hw * 0.35).toFixed(1)} ${(hh * 1.12).toFixed(1)}, ${(-hw * 0.38).toFixed(1)} ${(hh * 0.92).toFixed(1)}`,
        `C ${(-hw * 1.05).toFixed(1)} ${(hh * 0.72).toFixed(1)}, ${(-hw * 1.02).toFixed(1)} ${(hh * 0.15).toFixed(1)}, ${(-hw * 0.85).toFixed(1)} ${(-hh * 0.25).toFixed(1)}`,
        'Z',
      ].join(' ');
      return <path key={shape.id} d={d} transform={transform} {...common} />;
    }
  }
}

export const SleeveArt: React.FC<SleeveArtProps> = ({
  seed,
  title,
  size = 'cover',
  className = '',
}) => {
  const { bg, shapes, accentDot } = useMemo(() => generateShapes(seed), [seed]);
  const filterId = `paper-shadow-${size}-${seed}`;
  const grainId = `paper-grain-${size}-${seed}`;

  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      role={title ? 'img' : undefined}
      aria-label={title ? `Abstract paper-cut sleeve art for ${title}` : undefined}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow
            dx="0"
            dy={size === 'cover' ? '10' : '5'}
            stdDeviation={size === 'cover' ? '11' : '5'}
            floodColor="#0c0710"
            floodOpacity="0.42"
          />
        </filter>
        {size === 'cover' && (
          <filter id={grainId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.065" />
            </feComponentTransfer>
          </filter>
        )}
        <linearGradient id={`sheen-${size}-${seed}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff6f0" stopOpacity="0.11" />
          <stop offset="45%" stopColor="#fff6f0" stopOpacity="0" />
          <stop offset="100%" stopColor="#0a050d" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      <rect width="400" height="400" fill={bg} />

      {/* Layered coral, peach, and cobalt cut-paper forms */}
      {shapes.map((shape) => renderShape(shape, filterId))}

      {/* Crisp small paper punch accent */}
      <circle
        cx={accentDot.cx}
        cy={accentDot.cy}
        r={accentDot.r}
        fill={accentDot.fill}
        filter={`url(#${filterId})`}
      />

      {/* Subtle sleeve grain & soft directional cardstock sheen */}
      {size === 'cover' && (
        <rect width="400" height="400" filter={`url(#${grainId})`} pointerEvents="none" />
      )}
      <rect
        width="400"
        height="400"
        fill={`url(#sheen-${size}-${seed})`}
        pointerEvents="none"
      />

      {/* Subtle vinyl ring impression on large sleeves */}
      {size === 'cover' && (
        <circle
          cx="200"
          cy="200"
          r="176"
          fill="none"
          stroke="#f6efea"
          strokeOpacity="0.045"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
};
