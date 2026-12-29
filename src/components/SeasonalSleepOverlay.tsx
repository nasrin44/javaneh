import { Shuffle, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SEASONAL_STORIES,
  type LakeState,
  type StoryActor,
  type StoryChapter,
  type StoryProp,
  type WeatherKind,
} from '../data/seasonalStories';
import type { GratitudeNote, JournalFolder, SeasonId, SeasonPreference } from '../types';
import {
  formatJalaliFull,
  getCurrentPersianSeason,
  SEASON_LABELS,
  toPersianDigits,
} from '../utils/dateUtils';

export type OverlayLaunchMode = 'sleep' | 'play';

interface SeasonalSleepOverlayProps {
  mode: OverlayLaunchMode;
  notes: GratitudeNote[];
  folders: JournalFolder[];
  seasonPreference: SeasonPreference;
  onChangeSeasonPreference: (pref: SeasonPreference) => void;
  onExit: () => void;
}

const SEASON_BASE: Record<
  SeasonId,
  {
    bgDay: string;
    bgSunset: string;
    bgNight: string;
    bgBlizzard: string;
    orbA: string;
    orbB: string;
    orbC: string;
    hillFar: string;
    hillMid: string;
    hillNear: string;
    trunk: string;
    canopyMain: string;
    canopyAlt: string;
    fruitColor: string;
    inkDay: string;
    inkMutedDay: string;
    glassBgDay: string;
    glassBorderDay: string;
    accent: string;
    isFrozen: boolean;
    hiddenTint: string;
    hiddenRibbon: string;
  }
> = {
  spring: {
    bgDay: 'linear-gradient(155deg, #dcf1f4 0%, #f6edf3 50%, #e1f2e7 100%)',
    bgSunset: 'linear-gradient(155deg, #fbd7cd 0%, #fcebd8 48%, #d9e7ec 100%)',
    bgNight: 'linear-gradient(160deg, #102533 0%, #1d3647 56%, #243b45 100%)',
    bgBlizzard: 'linear-gradient(160deg, #cbdce3 0%, #dce7ed 55%, #cfdce0 100%)',
    orbA: 'rgba(122, 212, 206, 0.42)',
    orbB: 'rgba(248, 179, 204, 0.44)',
    orbC: 'rgba(255, 232, 176, 0.34)',
    hillFar: 'rgba(176, 214, 194, 0.56)',
    hillMid: 'rgba(143, 196, 169, 0.72)',
    hillNear: 'rgba(110, 174, 140, 0.88)',
    trunk: '#6f5547',
    canopyMain: '#f4aec2',
    canopyAlt: '#fcd7e2',
    fruitColor: '#fb7185',
    inkDay: '#152e29',
    inkMutedDay: '#42635b',
    glassBgDay: 'rgba(255, 255, 255, 0.56)',
    glassBorderDay: 'rgba(255, 255, 255, 0.8)',
    accent: '#0f766e',
    isFrozen: false,
    hiddenTint: '#e2dcd3',
    hiddenRibbon: '#be7689',
  },
  summer: {
    bgDay: 'linear-gradient(155deg, #cdeafa 0%, #fdf4d9 52%, #dff4e7 100%)',
    bgSunset: 'linear-gradient(155deg, #f9b88c 0%, #fce3b4 48%, #c9e2eb 100%)',
    bgNight: 'linear-gradient(160deg, #0d2136 0%, #19314a 55%, #1d3c47 100%)',
    bgBlizzard: 'linear-gradient(160deg, #c6dce8 0%, #dfecf2 55%, #d5e6df 100%)',
    orbA: 'rgba(254, 215, 118, 0.48)',
    orbB: 'rgba(125, 211, 252, 0.38)',
    orbC: 'rgba(134, 214, 170, 0.32)',
    hillFar: 'rgba(150, 206, 174, 0.56)',
    hillMid: 'rgba(112, 180, 140, 0.72)',
    hillNear: 'rgba(80, 154, 112, 0.88)',
    trunk: '#6b4d38',
    canopyMain: '#429061',
    canopyAlt: '#70b782',
    fruitColor: '#ef4444',
    inkDay: '#142d24',
    inkMutedDay: '#3b5f50',
    glassBgDay: 'rgba(255, 253, 244, 0.58)',
    glassBorderDay: 'rgba(255, 255, 255, 0.82)',
    accent: '#b4690e',
    isFrozen: false,
    hiddenTint: '#d8cfa9',
    hiddenRibbon: '#5d8a6f',
  },
  autumn: {
    bgDay: 'linear-gradient(155deg, #f3dfcd 0%, #fdf0df 50%, #f5dacd 100%)',
    bgSunset: 'linear-gradient(155deg, #eda87e 0%, #f8cfa2 48%, #d6c0bf 100%)',
    bgNight: 'linear-gradient(160deg, #211c29 0%, #312533 56%, #2b2a36 100%)',
    bgBlizzard: 'linear-gradient(160deg, #d7cec5 0%, #e7e0d8 56%, #d9d0c8 100%)',
    orbA: 'rgba(244, 170, 108, 0.44)',
    orbB: 'rgba(235, 138, 120, 0.36)',
    orbC: 'rgba(252, 224, 154, 0.4)',
    hillFar: 'rgba(218, 172, 132, 0.52)',
    hillMid: 'rgba(202, 143, 98, 0.7)',
    hillNear: 'rgba(174, 112, 70, 0.86)',
    trunk: '#5c4033',
    canopyMain: '#d97336',
    canopyAlt: '#eab24b',
    fruitColor: '#ea580c',
    inkDay: '#342016',
    inkMutedDay: '#6d4a39',
    glassBgDay: 'rgba(255, 250, 242, 0.58)',
    glassBorderDay: 'rgba(255, 255, 255, 0.8)',
    accent: '#b45309',
    isFrozen: false,
    hiddenTint: '#c9996d',
    hiddenRibbon: '#8a4c32',
  },
  winter: {
    bgDay: 'linear-gradient(155deg, #cde0f2 0%, #edf4fc 52%, #dceaf7 100%)',
    bgSunset: 'linear-gradient(155deg, #c9b5d9 0%, #f5cbd4 48%, #dce5f2 100%)',
    bgNight: 'linear-gradient(160deg, #0b182a 0%, #152b44 55%, #1c344f 100%)',
    bgBlizzard: 'linear-gradient(160deg, #b8c9d9 0%, #d5e2ee 52%, #c3d3e2 100%)',
    orbA: 'rgba(147, 197, 253, 0.42)',
    orbB: 'rgba(196, 228, 245, 0.52)',
    orbC: 'rgba(255, 255, 255, 0.6)',
    hillFar: 'rgba(204, 222, 240, 0.66)',
    hillMid: 'rgba(220, 235, 248, 0.82)',
    hillNear: 'rgba(241, 247, 253, 0.96)',
    trunk: '#5d6f7d',
    canopyMain: '#e2eff8',
    canopyAlt: '#ffffff',
    fruitColor: '#38bdf8',
    inkDay: '#162c3e',
    inkMutedDay: '#43627a',
    glassBgDay: 'rgba(255, 255, 255, 0.56)',
    glassBorderDay: 'rgba(255, 255, 255, 0.84)',
    accent: '#0369a1',
    isFrozen: true,
    hiddenTint: '#e3edf6',
    hiddenRibbon: '#99b8cf',
  },
};

function isDarkWeather(weather: WeatherKind): boolean {
  return weather === 'night' || weather === 'aurora';
}

// ============================================================
// Dynamic Weather Particle Canvas
// ============================================================
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  phase: number;
  kind: 'snow' | 'rain' | 'petal' | 'leaf' | 'autumnLeaf' | 'mote' | 'firefly';
  color: string;
}

function WeatherCanvas({ season, weather }: { season: SeasonId; weather: WeatherKind }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const isBlizzard = weather === 'blizzard';
    const isHeavySnow = weather === 'heavy';
    const isRainy = weather === 'rain' || weather === 'drizzle';
    const isNight = isDarkWeather(weather);
    const isWindy = weather === 'windy';

    const spawn = (randomY: boolean): Particle => {
      const y = randomY ? Math.random() * height : -24 - Math.random() * 50;
      const x = Math.random() * (width + 140) - 70;

      if (isNight && !isRainy && season !== 'winter') {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : height * (0.4 + Math.random() * 0.5),
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.35,
          size: 2.2 + Math.random() * 3.2,
          rot: 0,
          vRot: 0,
          phase: Math.random() * Math.PI * 2,
          kind: 'firefly',
          color: '#fde68a',
        };
      }

      if (season === 'winter' || isBlizzard || isHeavySnow) {
        const speedMul = isBlizzard ? 3.2 : isHeavySnow ? 1.85 : weather === 'calm' ? 0.55 : 1;
        const windX = isBlizzard ? -3.4 - Math.random() * 2.2 : isWindy ? -1.4 : (Math.random() - 0.5) * 0.4;
        return {
          x: isBlizzard ? Math.random() * (width + 260) : x,
          y,
          vx: windX,
          vy: (0.65 + Math.random() * 1.25) * speedMul,
          size: (isBlizzard ? 2.4 : 1.8) + Math.random() * (isBlizzard ? 4.8 : 3.6),
          rot: Math.random() * Math.PI * 2,
          vRot: 0,
          phase: Math.random() * Math.PI * 2,
          kind: 'snow',
          color: `rgba(255, 255, 255, ${isBlizzard ? 0.72 + Math.random() * 0.25 : 0.55 + Math.random() * 0.38})`,
        };
      }

      if (isRainy) {
        const heavy = weather === 'rain';
        return {
          x: Math.random() * (width + 180),
          y,
          vx: heavy ? -2.2 - Math.random() * 1 : -1.2 - Math.random() * 0.6,
          vy: heavy ? 7.8 + Math.random() * 3.4 : 5.2 + Math.random() * 2.4,
          size: heavy ? 14 + Math.random() * 12 : 10 + Math.random() * 10,
          rot: 0,
          vRot: 0,
          phase: 0,
          kind: 'rain',
          color: season === 'autumn' ? 'rgba(90, 96, 118, 0.28)' : 'rgba(55, 130, 155, 0.24)',
        };
      }

      if (season === 'spring') {
        const pinks = ['#f9b9c8', '#fbd3dc', '#f49cb2', '#fff0f3'];
        const greens = ['#7ac18e', '#5ea878', '#98d1a4'];
        const isPetal = Math.random() < 0.68;
        return {
          x,
          y,
          vx: (isWindy ? -1.4 : -0.35) + Math.random() * 0.9,
          vy: 0.65 + Math.random() * 0.8,
          size: 4.5 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.045,
          phase: Math.random() * Math.PI * 2,
          kind: isPetal ? 'petal' : 'leaf',
          color: isPetal
            ? pinks[Math.floor(Math.random() * pinks.length)]
            : greens[Math.floor(Math.random() * greens.length)],
        };
      }

      if (season === 'autumn') {
        const colors = ['#d97706', '#c2410c', '#eab308', '#b45309', '#dc5f3a'];
        return {
          x,
          y,
          vx: (isWindy ? -2.2 : -0.6) + Math.random() * 1.1,
          vy: 0.75 + Math.random() * 1.1,
          size: 5.5 + Math.random() * 5.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.06,
          phase: Math.random() * Math.PI * 2,
          kind: 'autumnLeaf',
          color: colors[Math.floor(Math.random() * colors.length)],
        };
      }

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.22 - Math.random() * 0.4,
        size: 2.2 + Math.random() * 3.4,
        rot: 0,
        vRot: 0,
        phase: Math.random() * Math.PI * 2,
        kind: 'mote',
        color: 'rgba(255, 224, 128, 0.65)',
      };
    };

    const count = isBlizzard
      ? 180
      : isHeavySnow
        ? 130
        : isRainy
          ? 110
          : isWindy
            ? 74
            : weather === 'calm'
              ? 36
              : 62;
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) particles.push(spawn(true));

    let rafId = 0;
    let time = 0;
    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.016;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.phase += 0.025;
          p.x += p.vx + (p.kind === 'rain' ? 0 : Math.sin(p.phase) * (isBlizzard ? 1.2 : 0.48));
          p.y += p.vy + (p.kind === 'firefly' ? Math.cos(p.phase * 0.8) * 0.3 : 0);
          p.rot += p.vRot;
        }
        if (p.kind === 'mote') {
          if (p.y < -16) particles[i] = spawn(false);
        } else if (p.kind === 'firefly') {
          if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) {
            particles[i] = spawn(true);
          }
        } else if (p.y > height + 24 || p.x < -120 || p.x > width + 160) {
          particles[i] = spawn(false);
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.kind === 'snow') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'rain') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.25;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-4.2, p.size);
          ctx.stroke();
        } else if (p.kind === 'petal') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'leaf' || p.kind === 'autumnLeaf') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.quadraticCurveTo(0, -p.size * 0.72, p.size, 0);
          ctx.quadraticCurveTo(0, p.size * 0.72, -p.size, 0);
          ctx.fill();
        } else if (p.kind === 'firefly') {
          const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 2 + p.phase));
          ctx.globalAlpha = pulse;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.45 + 0.45 * Math.sin(time * 2 + p.phase);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (!prefersReduced) rafId = window.requestAnimationFrame(drawFrame);
    };
    drawFrame();
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [season, weather]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

function FrostCorners({ intensity = 1 }: { intensity?: number }) {
  const cornerPath = (
    <g stroke="rgba(255,255,255,0.88)" strokeWidth="1.5" strokeLinecap="round" fill="none">
      <path d="M0 0 L120 45 M0 0 L72 95 M0 0 L35 140 M0 0 L160 15" />
      <path d="M40 15 L55 38 M40 15 L62 12 M72 28 L88 50 M72 28 L98 24" />
      <path d="M30 40 L52 46 M30 40 L34 65 M55 72 L76 74 M55 72 L56 96" />
      <path d="M18 70 L38 78 M18 70 L16 95" />
      <path d="M90 8 L112 22 M90 8 L114 4" />
      <circle cx="120" cy="45" r="2.2" fill="white" />
      <circle cx="72" cy="95" r="2" fill="white" />
      <circle cx="35" cy="140" r="1.8" fill="white" />
      <circle cx="160" cy="15" r="1.8" fill="white" />
    </g>
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden transition-opacity duration-1000"
      style={{ opacity: Math.min(1, intensity) }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 animate-sleep-in"
        style={{
          boxShadow:
            intensity > 1
              ? 'inset 0 0 170px rgba(173, 214, 240, 0.72), inset 0 0 60px rgba(255, 255, 255, 0.85)'
              : 'inset 0 0 110px rgba(173, 214, 240, 0.5), inset 0 0 38px rgba(255, 255, 255, 0.7)',
        }}
      />
      <svg viewBox="0 0 180 160" className="absolute top-0 left-0 h-44 w-44 animate-frost-grow opacity-85">{cornerPath}</svg>
      <svg viewBox="0 0 180 160" className="absolute top-0 right-0 h-44 w-44 -scale-x-100 animate-frost-grow opacity-85">{cornerPath}</svg>
      <svg viewBox="0 0 180 160" className="absolute bottom-0 left-0 h-32 w-32 -scale-y-100 animate-frost-grow opacity-65">{cornerPath}</svg>
      <svg viewBox="0 0 180 160" className="absolute bottom-0 right-0 h-32 w-32 -scale-x-100 -scale-y-100 animate-frost-grow opacity-65">{cornerPath}</svg>
    </div>
  );
}

// ============================================================
// Dynamic SVG Lake (forming / water / frozen / icehole)
// ============================================================
function StoryLake({
  state,
  onTap,
}: {
  state: LakeState;
  onTap: (e: React.MouseEvent) => void;
}) {
  if (state === 'none') return null;
  const rx = state === 'forming' ? 76 : 118;
  const ry = state === 'forming' ? 12 : 18;
  const frozen = state === 'frozen' || state === 'icehole';
  const fill = frozen
    ? 'rgba(186, 230, 253, 0.82)'
    : state === 'forming'
      ? 'rgba(165, 216, 242, 0.52)'
      : 'rgba(56, 169, 206, 0.54)';

  return (
    <g
      transform="translate(480, 286)"
      className="cursor-pointer transition-all duration-1000"
      onClick={onTap}
      role="button"
      aria-label="دریاچه"
    >
      <ellipse
        cx="0"
        cy="0"
        rx={rx}
        ry={ry}
        fill={fill}
        stroke={frozen ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.52)'}
        strokeWidth="2"
        className="transition-all duration-1000"
      />
      {frozen ? (
        <>
          <path d="M-64 -3 Q-24 -8 18 -3" stroke="rgba(255,255,255,0.88)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M26 5 Q60 2 84 6" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M-42 6 L-28 2 L-16 7" stroke="rgba(255,255,255,0.72)" strokeWidth="1.2" fill="none" />
        </>
      ) : (
        <>
          <ellipse cx="-24" cy="0" rx="22" ry="3.5" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" className="animate-ripple" />
          <ellipse cx="32" cy="-2" rx="16" ry="2.8" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" className="animate-ripple" />
        </>
      )}
      {state === 'icehole' && (
        <g>
          <ellipse cx="0" cy="-2" rx="20" ry="6.5" fill="#0f3c5c" stroke="#e0f2fe" strokeWidth="2.2" />
          <g className="animate-fish-jump">
            <ellipse cx="0" cy="-4" rx="10" ry="5" fill="#38bdf8" />
            <polygon points="-8,-4 -15,-9 -15,1" fill="#0284c7" />
            <circle cx="5" cy="-5" r="1.2" fill="#0f172a" />
          </g>
        </g>
      )}
    </g>
  );
}

// ============================================================
// Interactive Story Props Renderer
// ============================================================
function RenderProp({
  prop,
  season,
  lanternBright,
  onTap,
}: {
  prop: StoryProp;
  season: SeasonId;
  lanternBright: boolean;
  onTap: (prop: StoryProp, e: React.MouseEvent) => void;
}) {
  const handle = (e: React.MouseEvent) => onTap(prop, e);
  const gProps = {
    transform: `translate(${prop.x}, ${prop.y})`,
    className: 'cursor-pointer',
    onClick: handle,
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': prop.lines[0] ?? 'شیء در صحنه',
  };

  switch (prop.kind) {
    case 'ball':
      return (
        <g {...gProps}>
          <g className="animate-ball-bounce">
            <circle cx="-26" cy="0" r="9.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.8" />
            <path d="M-34 -3 Q-26 3 -18 -3" stroke="#be3b57" strokeWidth="2" fill="none" />
          </g>
        </g>
      );
    case 'snowballs':
      return (
        <g {...gProps}>
          <circle cx="-10" cy="4" r="7" fill="#ffffff" stroke="#c8dbe8" strokeWidth="1.3" />
          <circle cx="6" cy="5" r="6.5" fill="#f8fafc" stroke="#c8dbe8" strokeWidth="1.3" />
          <circle cx="-2" cy="-5" r="6" fill="#ffffff" stroke="#c8dbe8" strokeWidth="1.3" />
          <circle cx="0" cy="-24" r="5" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.2" className="animate-snowball-throw" />
        </g>
      );
    case 'snowman':
      return (
        <g {...gProps}>
          <ellipse cx="0" cy="36" rx="22" ry="4.5" fill="rgba(0,0,0,0.1)" />
          <circle cx="0" cy="18" r="20" fill="#fff" stroke="#c8dbe8" strokeWidth="1.5" />
          <circle cx="0" cy="-6" r="14" fill="#fff" stroke="#c8dbe8" strokeWidth="1.5" />
          <circle cx="-4" cy="-9" r="1.8" fill="#1e293b" />
          <circle cx="4" cy="-9" r="1.8" fill="#1e293b" />
          <polygon points="0,-6 14,-2 0,-1" fill="#ea580c" />
          <rect x="-13" y="4" width="26" height="5" rx="2.5" fill="#e11d48" />
          <rect x="-10" y="-23" width="20" height="4" rx="1.5" fill="#334155" />
          <rect x="-7" y="-35" width="14" height="12" rx="1.5" fill="#334155" />
        </g>
      );
    case 'fishingHole':
      return (
        <g {...gProps}>
          <ellipse cx="0" cy="8" rx="18" ry="5.5" fill="#0f3c5c" stroke="#e0f2fe" strokeWidth="2" />
          <circle cx="0" cy="6" r="3" fill="#ef4444" className="animate-char-bob" />
        </g>
      );
    case 'campfire':
      return (
        <g {...gProps}>
          <circle cx="0" cy="-8" r="30" fill="rgba(251, 146, 60, 0.25)" className="animate-soft-glow" />
          <rect x="-18" y="4" width="36" height="6" rx="3" transform="rotate(-10 0 7)" fill="#6b4226" />
          <rect x="-18" y="4" width="36" height="6" rx="3" transform="rotate(10 0 7)" fill="#52311a" />
          <path d="M-11 4 Q0 -26 11 4 Z" fill="#f97316" className="animate-flame-flicker" />
          <path d="M-6 4 Q0 -16 6 4 Z" fill="#fde047" className="animate-flame-flicker" />
        </g>
      );
    case 'tent':
      return (
        <g {...gProps}>
          <polygon points="-44,24 0,-28 44,24" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
          <polygon points="-14,24 0,-4 14,24" fill="#fef3c7" opacity="0.88" />
        </g>
      );
    case 'sled':
      return (
        <g {...gProps}>
          <path d="M-24 6 L22 6 Q28 6 28 -2" stroke="#9a3412" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <rect x="-20" y="-2" width="36" height="5" rx="2" fill="#d97706" />
          <line x1="-12" y1="3" x2="-12" y2="6" stroke="#475569" strokeWidth="2.5" />
          <line x1="10" y1="3" x2="10" y2="6" stroke="#475569" strokeWidth="2.5" />
        </g>
      );
    case 'bench':
      return (
        <g {...gProps}>
          <rect x="-46" y="-4" width="92" height="8" rx="3" fill="#8f664b" />
          <rect x="-46" y="-16" width="92" height="6" rx="2" fill="#a47556" />
          <line x1="-36" y1="4" x2="-36" y2="18" stroke="#5c4033" strokeWidth="4.5" />
          <line x1="36" y1="4" x2="36" y2="18" stroke="#5c4033" strokeWidth="4.5" />
        </g>
      );
    case 'lantern':
      return (
        <g {...gProps}>
          <circle
            cx="0"
            cy="-4"
            r={lanternBright ? 44 : 24}
            fill={lanternBright ? 'rgba(254, 240, 138, 0.52)' : 'rgba(254, 240, 138, 0.24)'}
            className="animate-soft-glow"
          />
          <rect x="-2" y="0" width="4" height="32" rx="2" fill="#475569" />
          <rect x="-8" y="-12" width="16" height="14" rx="4" fill="#fef08a" stroke="#64748b" strokeWidth="1.4" />
        </g>
      );
    case 'igloo':
      return (
        <g {...gProps}>
          <path d="M-48 16 C-48 -32 48 -32 48 16 Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.8" />
          <path d="M-12 16 C-12 -4 12 -4 12 16 Z" fill="#334155" />
          <path d="M-38 0 L38 0 M-28 -14 L28 -14" stroke="#cbd5e1" strokeWidth="1.2" />
        </g>
      );
    case 'pineDecor':
      return (
        <g {...gProps}>
          <rect x="-5" y="16" width="10" height="22" fill="#6b4226" />
          <polygon points="0,-46 -32,18 32,18" fill="#15803d" />
          <polygon points="0,-60 -24,-10 24,-10" fill="#16a34a" />
          <circle cx="0" cy="-64" r="5.5" fill="#facc15" className="animate-soft-glow" />
          <circle cx="-10" cy="-22" r="3.2" fill="#fb7185" />
          <circle cx="12" cy="-14" r="3.2" fill="#38bdf8" />
          <circle cx="-14" cy="4" r="3.2" fill="#fbbf24" />
          <circle cx="10" cy="8" r="3.2" fill="#f472b6" />
        </g>
      );
    case 'basket':
      return (
        <g {...gProps}>
          <path d="M-18 0 L18 0 L13 16 L-13 16 Z" fill="#c78b36" stroke="#8a5a18" strokeWidth="1.4" />
          <circle cx="-7" cy="-3" r="5" fill={season === 'winter' ? '#38bdf8' : '#ef4444'} />
          <circle cx="2" cy="-5" r="5.5" fill="#f59e0b" />
          <circle cx="9" cy="-2" r="4.8" fill={season === 'autumn' ? '#be123c' : '#22c55e'} />
        </g>
      );
    case 'ladder':
      return (
        <g {...gProps}>
          <g transform="rotate(-14)">
            <line x1="0" y1="-56" x2="0" y2="56" stroke="#8f664b" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="18" y1="-56" x2="18" y2="56" stroke="#8f664b" strokeWidth="4.5" strokeLinecap="round" />
            {[-36, -12, 12, 36].map((ry) => (
              <line key={ry} x1="0" y1={ry} x2="18" y2={ry} stroke="#6c4b36" strokeWidth="3" />
            ))}
          </g>
        </g>
      );
    case 'umbrella':
      return (
        <g {...gProps}>
          <line x1="0" y1="-16" x2="0" y2="18" stroke="#475569" strokeWidth="2.5" />
          <path d="M-24 -6 C-24 -28 24 -28 24 -6 Z" fill="#be3b57" />
        </g>
      );
    case 'kite':
      return (
        <g {...gProps}>
          <g className="animate-kite-float">
            <line x1="0" y1="22" x2="-96" y2="128" stroke="rgba(100,116,139,0.45)" strokeWidth="1.2" />
            <polygon points="0,-22 16,0 0,22 -16,0" fill="#fb7185" />
            <polygon points="0,-22 16,0 0,0" fill="#fbbf24" />
            <polygon points="0,22 -16,0 0,0" fill="#2dd4bf" />
            <path d="M0 22 Q8 34 -2 46 Q-8 56 4 64" stroke="#be3b57" strokeWidth="2" fill="none" />
          </g>
        </g>
      );
    case 'paperBoat':
      return (
        <g {...gProps}>
          <g className="animate-boat-rock">
            <polygon points="-16,2 16,2 11,9 -11,9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
            <polygon points="-8,2 0,-11 8,2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          </g>
        </g>
      );
    case 'woodBoat':
      return (
        <g {...gProps}>
          <g className="animate-boat-rock">
            <path d="M-36 0 L36 0 L26 14 L-26 14 Z" fill="#9a6b48" stroke="#5c3d28" strokeWidth="1.5" />
            <line x1="0" y1="0" x2="0" y2="-32" stroke="#5c3d28" strokeWidth="2.6" />
            <polygon points="0,-30 22,-8 0,-8" fill="#fefcf8" stroke="#cbd5e1" strokeWidth="1" />
          </g>
        </g>
      );
    case 'flowerPatch':
      return (
        <g {...gProps}>
          <line x1="-22" y1="10" x2="-22" y2="-10" stroke="#2d6a4f" strokeWidth="3" />
          <circle cx="-22" cy="-13" r="6.5" fill="#f48fb1" />
          <line x1="0" y1="10" x2="0" y2="-16" stroke="#2d6a4f" strokeWidth="3" />
          <circle cx="0" cy="-19" r="7.5" fill="#fbbf24" />
          <line x1="22" y1="10" x2="22" y2="-8" stroke="#2d6a4f" strokeWidth="3" />
          <circle cx="22" cy="-11" r="6" fill="#f06292" />
        </g>
      );
    case 'sunflower':
      return (
        <g {...gProps}>
          <line x1="0" y1="30" x2="0" y2="-18" stroke="#2f855a" strokeWidth="4.5" />
          <circle cx="0" cy="-22" r="15" fill="#facc15" />
          <circle cx="0" cy="-22" r="8" fill="#713f12" />
        </g>
      );
    case 'pumpkin':
      return (
        <g {...gProps}>
          <rect x="-2.5" y="-14" width="5" height="9" rx="2" fill="#15803d" />
          <ellipse cx="-8" cy="2" rx="10" ry="12" fill="#ea580c" />
          <ellipse cx="8" cy="2" rx="10" ry="12" fill="#ea580c" />
          <ellipse cx="0" cy="2" rx="10" ry="13" fill="#f97316" />
          <circle cx="-4" cy="0" r="2" fill="#fef08a" />
          <circle cx="4" cy="0" r="2" fill="#fef08a" />
        </g>
      );
    case 'easel':
      return (
        <g {...gProps}>
          <line x1="-13" y1="44" x2="0" y2="-10" stroke="#7c5a42" strokeWidth="3.5" />
          <line x1="13" y1="44" x2="0" y2="-10" stroke="#7c5a42" strokeWidth="3.5" />
          <rect x="-20" y="-10" width="40" height="30" rx="2.5" fill="#fffdf6" stroke="#c8b392" strokeWidth="1.8" />
          <circle cx="-6" cy="2" r="5" fill="#f472b6" opacity="0.82" />
          <circle cx="7" cy="9" r="6" fill="#38bdf8" opacity="0.72" />
        </g>
      );
    case 'picnic':
      return (
        <g {...gProps}>
          <polygon points="-58,12 58,12 46,-4 -46,-4" fill="#fce7f3" stroke="#be3b57" strokeWidth="1.4" />
          <circle cx="-16" cy="2" r="4.5" fill="#ef4444" />
          <rect x="6" y="-2" width="12" height="7" rx="2" fill="#fbbf24" />
        </g>
      );
    case 'iceCreamCart':
      return (
        <g {...gProps}>
          <rect x="-24" y="-8" width="48" height="24" rx="4" fill="#fff7ed" stroke="#fb7185" strokeWidth="2" />
          <path d="M-28 -10 C-20 -26 20 -26 28 -10 Z" fill="#fb7185" />
          <circle cx="-14" cy="20" r="6" fill="#475569" />
          <circle cx="14" cy="20" r="6" fill="#475569" />
        </g>
      );
    case 'parasol':
      return (
        <g {...gProps}>
          <line x1="0" y1="-22" x2="0" y2="38" stroke="#64748b" strokeWidth="3" />
          <path d="M-40 -6 C-34 -34 34 -34 40 -6 Z" fill="#0ea5e9" />
          <path d="M-16 -6 C-12 -30 12 -30 16 -6 Z" fill="#fef3c7" />
        </g>
      );
    case 'sandcastle':
      return (
        <g {...gProps}>
          <rect x="-22" y="-2" width="44" height="20" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" />
          <rect x="-12" y="-16" width="24" height="16" fill="#fef08a" stroke="#d97706" strokeWidth="1.2" />
          <polygon points="0,-28 -5,-16 5,-16" fill="#ef4444" />
        </g>
      );
    case 'hammock':
      return (
        <g {...gProps}>
          <line x1="-54" y1="-6" x2="-54" y2="30" stroke="#78563c" strokeWidth="5" />
          <line x1="54" y1="-6" x2="54" y2="30" stroke="#78563c" strokeWidth="5" />
          <path d="M-54 0 Q0 24 54 0" stroke="#0f766e" strokeWidth="8" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'telescope':
      return (
        <g {...gProps}>
          <line x1="-10" y1="28" x2="0" y2="0" stroke="#475569" strokeWidth="3" />
          <line x1="10" y1="28" x2="0" y2="0" stroke="#475569" strokeWidth="3" />
          <rect x="-14" y="-8" width="32" height="9" rx="3" transform="rotate(-24 0 -4)" fill="#e2e8f0" stroke="#334155" strokeWidth="1.5" />
        </g>
      );
    case 'wateringCan':
      return (
        <g {...gProps}>
          <rect x="-12" y="-4" width="22" height="16" rx="3" fill="#0f766e" />
          <path d="M10 0 L22 -8" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="24" cy="-2" r="2" fill="#38bdf8" className="animate-water-drop" />
        </g>
      );
    case 'soupPot':
      return (
        <g {...gProps}>
          <ellipse cx="0" cy="-6" rx="16" ry="4" fill="#fbbf24" />
          <path d="M-17 -6 L17 -6 L14 14 C14 18 -14 18 -14 14 Z" fill="#334155" />
          <path d="M-6 -12 Q-9 -20 -4 -26" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2" fill="none" className="animate-steam" />
          <path d="M6 -12 Q9 -20 4 -26" stroke="rgba(255,255,255,0.75)" strokeWidth="2.2" fill="none" className="animate-steam" />
        </g>
      );
    case 'chestnutPan':
      return (
        <g {...gProps}>
          <ellipse cx="0" cy="0" rx="16" ry="5" fill="#1e293b" />
          <circle cx="-5" cy="-2" r="3" fill="#7c2d12" />
          <circle cx="3" cy="-2" r="3" fill="#9a3412" />
          <circle cx="8" cy="-1" r="2.6" fill="#7c2d12" />
        </g>
      );
    case 'cocoaMug':
      return (
        <g {...gProps}>
          <rect x="-6" y="-4" width="12" height="12" rx="2.5" fill="#be3b57" />
          <path d="M6 -1 C10 -1 10 5 6 5" fill="none" stroke="#be3b57" strokeWidth="2" />
          <path d="M0 -8 Q-3 -14 1 -20" stroke="rgba(255,255,255,0.78)" strokeWidth="1.8" fill="none" className="animate-steam" />
        </g>
      );
    case 'leafPile':
      return (
        <g {...gProps}>
          <ellipse cx="0" cy="6" rx="34" ry="12" fill="#d97706" />
          <ellipse cx="-12" cy="2" rx="16" ry="9" fill="#ea580c" />
          <ellipse cx="14" cy="3" rx="14" ry="8" fill="#eab308" />
        </g>
      );
    case 'bicycle':
      return (
        <g {...gProps}>
          <circle cx="-18" cy="10" r="10" fill="none" stroke="#334155" strokeWidth="2.5" />
          <circle cx="18" cy="10" r="10" fill="none" stroke="#334155" strokeWidth="2.5" />
          <path d="M-18 10 L-2 -6 L14 10 L-18 10 M14 10 L12 -10 L18 -10" stroke="#0f766e" strokeWidth="2.5" fill="none" />
        </g>
      );
    case 'swing':
      return (
        <g {...gProps}>
          <line x1="-10" y1="-60" x2="-10" y2="28" stroke="#8f664b" strokeWidth="2" />
          <line x1="10" y1="-60" x2="10" y2="28" stroke="#8f664b" strokeWidth="2" />
          <rect x="-15" y="26" width="30" height="5" rx="2" fill="#6c4b36" />
        </g>
      );
    case 'fountain':
      return (
        <g {...gProps}>
          <ellipse cx="0" cy="14" rx="26" ry="7" fill="#bae6fd" stroke="#fff" strokeWidth="1.5" />
          <path d="M0 10 Q-12 -18 -20 10" stroke="#7dd3fc" strokeWidth="2.5" fill="none" className="animate-ripple" />
          <path d="M0 10 Q12 -18 20 10" stroke="#7dd3fc" strokeWidth="2.5" fill="none" className="animate-ripple" />
        </g>
      );
    case 'acorns':
      return (
        <g {...gProps}>
          <circle cx="-8" cy="4" r="5" fill="#9a3412" />
          <rect x="-13" y="-2" width="10" height="4" rx="2" fill="#5c4033" />
          <circle cx="8" cy="6" r="5" fill="#b45309" />
          <rect x="3" y="0" width="10" height="4" rx="2" fill="#5c4033" />
        </g>
      );
    case 'mushrooms':
      return (
        <g {...gProps}>
          <rect x="-14" y="0" width="5" height="10" fill="#fef3c7" />
          <path d="M-21 0 C-21 -12 -2 -12 -2 0 Z" fill="#dc2626" />
          <rect x="6" y="2" width="4" height="8" fill="#fef3c7" />
          <path d="M1 2 C1 -7 15 -7 15 2 Z" fill="#ea580c" />
        </g>
      );
    case 'rock':
      return (
        <g {...gProps}>
          <ellipse cx="0" cy="4" rx="18" ry="10" fill="#94a3b8" />
          <ellipse cx="-4" cy="1" rx="10" ry="5" fill="#cbd5e1" />
        </g>
      );
    case 'bush':
      return (
        <g {...gProps}>
          <circle cx="-12" cy="2" r="11" fill={season === 'winter' ? '#cbd5e1' : season === 'autumn' ? '#d97706' : '#4d9b6a'} />
          <circle cx="10" cy="3" r="10" fill={season === 'winter' ? '#e2e8f0' : season === 'autumn' ? '#eab308' : '#65b37f'} />
          <circle cx="0" cy="-4" r="12" fill={season === 'winter' ? '#f1f5f9' : season === 'autumn' ? '#ea580c' : '#58a873'} />
        </g>
      );
    default:
      return null;
  }
}

// ============================================================
// Living Actor (Person + Animals) with Seamless Enter/Exit & Tappable Action
// ============================================================
function RenderActor({
  actor,
  season,
  phase,
  isHopping,
  onTap,
}: {
  actor: StoryActor;
  season: SeasonId;
  phase: 'enter' | 'act' | 'exit';
  isHopping: boolean;
  onTap: (actor: StoryActor, e: React.MouseEvent) => void;
}) {
  const dir = actor.enterFrom === 'left' ? -1 : 1;
  const offscreenOffset = phase === 'enter' ? dir * 480 : phase === 'exit' ? -dir * 480 : 0;
  const walking =
    phase !== 'act' ||
    actor.action === 'walk' ||
    actor.action === 'run' ||
    actor.action === 'waddle' ||
    actor.action === 'skate' ||
    actor.action === 'ball' ||
    actor.action === 'snowball';

  const actionClass =
    actor.action === 'jump'
      ? 'animate-char-bob'
      : actor.action === 'stretch' || actor.action === 'rake' || actor.action === 'build'
        ? 'animate-char-stretch'
        : actor.action === 'run' || actor.action === 'skate'
          ? 'animate-patrol'
          : actor.kind === 'penguin'
            ? 'animate-penguin-waddle'
            : actor.kind === 'husky' && actor.action === 'sled'
              ? 'animate-husky-glide'
              : actor.kind === 'butterfly'
                ? 'animate-butterfly'
                : 'animate-char-bob';

  const scale = actor.scale ?? 1;

  return (
    <g
      style={{
        transform: `translate(${actor.x + offscreenOffset}px, ${actor.y}px) scale(${scale})`,
        transition: 'transform 1.65s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="cursor-pointer"
      onClick={(e) => onTap(actor, e)}
      role="button"
      tabIndex={0}
      aria-label={actor.lines[0] ?? 'شخصیت'}
    >
      <g className={actionClass}>
        <g className={isHopping ? 'animate-joy-hop' : ''}>
          {actor.kind === 'person' && (
            <>
              <ellipse cx="0" cy="52" rx="19" ry="4.5" fill="rgba(0,0,0,0.11)" />
              <g className={walking ? 'animate-leg-a' : ''}>
                <line x1="-6" y1="28" x2="-8" y2="48" stroke="#2c3e45" strokeWidth="6" strokeLinecap="round" />
                <ellipse cx="-10" cy="49" rx="5.5" ry="3" fill="#4b3529" />
              </g>
              <g className={walking ? 'animate-leg-b' : ''}>
                <line x1="6" y1="28" x2="8" y2="48" stroke="#2c3e45" strokeWidth="6" strokeLinecap="round" />
                <ellipse cx="10" cy="49" rx="5.5" ry="3" fill="#4b3529" />
              </g>
              <path d="M-15 8 C-15 -2 15 -2 15 8 L17 31 C17 34 -17 34 -17 31 Z" fill={actor.shirt ?? '#0f766e'} />
              {actor.scarf && (
                <>
                  <rect x="-12" y="0" width="24" height="6.5" rx="3" fill={actor.scarf} />
                  <path d="M5 6 L12 20 L4 22 Z" fill={actor.scarf} />
                </>
              )}
              <circle cx="0" cy="-14" r="15.5" fill={actor.skin ?? '#f7d2b6'} />
              <path d="M-15 -15 C-15 -31 15 -31 15 -15 C10 -22 -10 -22 -15 -15 Z" fill={actor.hair ?? '#3b2b23'} />
              {season === 'winter' && (
                <>
                  <path d="M-15 -18 C-15 -33 15 -33 15 -18 Z" fill={actor.scarf ?? '#be3b57'} />
                  <rect x="-16" y="-21" width="32" height="5.5" rx="2.5" fill="rgba(255,255,255,0.92)" />
                  <circle cx="0" cy="-34" r="4.5" fill="#fff" />
                </>
              )}
              {season === 'summer' && (
                <>
                  <ellipse cx="0" cy="-24" rx="20" ry="4.5" fill="#eab308" />
                  <path d="M-11 -24 C-11 -33 11 -33 11 -24 Z" fill="#facc15" />
                </>
              )}
              {season === 'spring' && (
                <circle cx="10" cy="-24" r="4" fill="#f472b6" />
              )}
              <g className="animate-blink">
                <circle cx="-5.5" cy="-13" r="2.1" fill="#1e293b" />
                <circle cx="5.5" cy="-13" r="2.1" fill="#1e293b" />
              </g>
              <ellipse cx="-9" cy="-9" rx="2.8" ry="1.5" fill="rgba(244, 114, 182, 0.45)" />
              <ellipse cx="9" cy="-9" rx="2.8" ry="1.5" fill="rgba(244, 114, 182, 0.45)" />
              <path d="M-4 -8 Q0 -4 4 -8" fill="none" stroke="#3b2b23" strokeWidth="1.5" strokeLinecap="round" />

              {actor.action === 'umbrella' && (
                <g transform="translate(14, -18)">
                  <line x1="0" y1="0" x2="0" y2="30" stroke="#475569" strokeWidth="2.2" />
                  <path d="M-24 -6 C-24 -28 24 -28 24 -6 Z" fill="#be3b57" />
                </g>
              )}
              {actor.action === 'fish' && (
                <g transform="translate(12, 8)">
                  <line x1="0" y1="0" x2="54" y2="-18" stroke="#6c4b36" strokeWidth="2.6" strokeLinecap="round" />
                  <line x1="54" y1="-18" x2="58" y2="38" stroke="rgba(226,232,240,0.8)" strokeWidth="1" />
                </g>
              )}
              {actor.action === 'music' && (
                <text x="16" y="-18" fontSize="16" fill="#0f766e" className="animate-float-note">♪</text>
              )}
              {actor.action === 'read' && (
                <rect x="6" y="4" width="16" height="12" rx="2" fill="#fef3c7" stroke="#92400e" strokeWidth="1.2" />
              )}
              {actor.action === 'drink' && (
                <rect x="10" y="2" width="10" height="10" rx="2" fill="#be3b57" />
              )}
            </>
          )}

          {actor.kind === 'penguin' && (
            <>
              <ellipse cx="0" cy="14" rx="14" ry="3.5" fill="rgba(0,0,0,0.12)" />
              <ellipse cx="-6" cy="12" rx="4.5" ry="2.2" fill="#f97316" />
              <ellipse cx="6" cy="12" rx="4.5" ry="2.2" fill="#f97316" />
              <ellipse cx="0" cy="-2" rx="13" ry="15" fill="#1e293b" />
              <ellipse cx="0" cy="1" rx="8.5" ry="11" fill="#ffffff" />
              <circle cx="-4" cy="-8" r="1.6" fill="#0f172a" />
              <circle cx="4" cy="-8" r="1.6" fill="#0f172a" />
              <polygon points="-3,-5 3,-5 0,-1" fill="#f97316" />
              <path d="M-12 -4 Q-18 4 -12 8" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M12 -4 Q18 4 12 8" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none" />
            </>
          )}

          {actor.kind === 'husky' && (
            <>
              <ellipse cx="0" cy="14" rx="20" ry="4" fill="rgba(0,0,0,0.11)" />
              <path d="M-18 -4 Q-28 -16 -17 -20" stroke="#475569" strokeWidth="5.5" strokeLinecap="round" fill="none" className="animate-cat-tail" />
              <line x1="-10" y1="4" x2="-12" y2="14" stroke="#f8fafc" strokeWidth="5" strokeLinecap="round" />
              <line x1="10" y1="4" x2="12" y2="14" stroke="#f8fafc" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="0" cy="-2" rx="20" ry="11" fill="#f8fafc" />
              <path d="M-18 -5 C-12 -14 12 -14 16 -6 C6 -9 -6 -9 -18 -5 Z" fill="#475569" />
              <rect x="8" y="-8" width="9" height="4" rx="2" fill="#e11d48" />
              <circle cx="20" cy="-11" r="10.5" fill="#f8fafc" />
              <polygon points="13,-19 15,-29 21,-21" fill="#475569" />
              <polygon points="20,-21 26,-28 28,-18" fill="#475569" />
              <circle cx="23" cy="-12" r="1.9" fill="#0284c7" />
              <circle cx="30" cy="-9" r="2" fill="#1e293b" />
            </>
          )}

          {actor.kind === 'cat' && (
            <>
              <ellipse cx="0" cy="7" rx="14" ry="3" fill="rgba(0,0,0,0.09)" />
              <path d="M10 2 Q20 -8 16 -13" stroke="#e07a5f" strokeWidth="4" strokeLinecap="round" fill="none" className="animate-cat-tail" />
              <ellipse cx="0" cy="0" rx="13" ry="8" fill="#e07a5f" />
              <circle cx="-10" cy="-3" r="6.5" fill="#e07a5f" />
              <polygon points="-15,-7 -12,-13 -8,-7" fill="#e07a5f" />
              <polygon points="-9,-7 -6,-13 -3,-7" fill="#e07a5f" />
              <path d="M-13 -3 Q-11 -1.5 -9 -3" stroke="#2c1d18" strokeWidth="1.2" fill="none" />
            </>
          )}

          {actor.kind === 'bird' && (
            <>
              <ellipse cx="0" cy="0" rx="9" ry="6.5" fill="#0f766e" />
              <circle cx="-7" cy="-4" r="5" fill="#0f766e" />
              <polygon points="-11,-4 -17,-2 -11,0" fill="#f59e0b" />
            </>
          )}

          {actor.kind === 'duck' && (
            <>
              <ellipse cx="0" cy="2" rx="13" ry="7.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="9" cy="-7" r="6" fill="#facc15" />
              <polygon points="14,-8 21,-6 14,-4" fill="#f97316" />
              <circle cx="11" cy="-8.5" r="1.2" fill="#0f172a" />
            </>
          )}

          {actor.kind === 'fox' && (
            <>
              <path d="M-16 0 Q-30 -6 -24 -14" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" fill="none" />
              <ellipse cx="0" cy="0" rx="16" ry="9" fill="#ea580c" />
              <circle cx="14" cy="-8" r="8.5" fill="#ea580c" />
              <polygon points="8,-14 11,-24 16,-15" fill="#ea580c" />
              <polygon points="15,-14 21,-22 23,-13" fill="#ea580c" />
              <circle cx="22" cy="-7" r="2" fill="#0f172a" />
            </>
          )}

          {actor.kind === 'deer' && (
            <>
              <line x1="-12" y1="6" x2="-12" y2="26" stroke="#7c4a2d" strokeWidth="4" />
              <line x1="12" y1="6" x2="12" y2="26" stroke="#7c4a2d" strokeWidth="4" />
              <ellipse cx="0" cy="0" rx="22" ry="11" fill="#a46940" />
              <line x1="14" y1="-4" x2="18" y2="-20" stroke="#a46940" strokeWidth="8" strokeLinecap="round" />
              <circle cx="20" cy="-22" r="8" fill="#a46940" />
              <path d="M18 -29 L12 -40 M15 -34 L10 -34 M22 -29 L28 -40" stroke="#5c4033" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <circle cx="23" cy="-23" r="1.4" fill="#0f172a" />
            </>
          )}

          {actor.kind === 'owl' && (
            <>
              <ellipse cx="0" cy="0" rx="11" ry="14" fill="#64748b" />
              <ellipse cx="0" cy="3" rx="7.5" ry="9" fill="#e2e8f0" />
              <circle cx="-4" cy="-5" r="3.5" fill="#fef08a" />
              <circle cx="4" cy="-5" r="3.5" fill="#fef08a" />
              <circle cx="-4" cy="-5" r="1.5" fill="#0f172a" />
              <circle cx="4" cy="-5" r="1.5" fill="#0f172a" />
              <polygon points="-2,-1 2,-1 0,3" fill="#f97316" />
            </>
          )}

          {actor.kind === 'bear' && (
            <>
              <ellipse cx="-10" cy="18" rx="6" ry="9" fill="#e2e8f0" />
              <ellipse cx="10" cy="18" rx="6" ry="9" fill="#e2e8f0" />
              <ellipse cx="0" cy="4" rx="22" ry="16" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="18" cy="-8" r="11" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="13" cy="-17" r="3.8" fill="#f8fafc" />
              <circle cx="23" cy="-17" r="3.8" fill="#f8fafc" />
              <circle cx="21" cy="-9" r="1.6" fill="#0f172a" />
              <circle cx="28" cy="-6" r="2.1" fill="#0f172a" />
            </>
          )}

          {actor.kind === 'squirrel' && (
            <>
              <path d="M-6 2 Q-20 -18 -8 -24" stroke="#b45309" strokeWidth="7" strokeLinecap="round" fill="none" />
              <ellipse cx="0" cy="2" rx="8" ry="10" fill="#c26925" />
              <circle cx="4" cy="-8" r="6" fill="#c26925" />
              <circle cx="6" cy="-9" r="1.3" fill="#0f172a" />
            </>
          )}

          {actor.kind === 'crab' && (
            <>
              <ellipse cx="0" cy="0" rx="13" ry="8" fill="#ef4444" />
              <circle cx="-13" cy="-9" r="4.5" fill="#dc2626" />
              <circle cx="13" cy="-9" r="4.5" fill="#dc2626" />
              <circle cx="-4" cy="-5" r="1.6" fill="#0f172a" />
              <circle cx="4" cy="-5" r="1.6" fill="#0f172a" />
            </>
          )}

          {actor.kind === 'frog' && (
            <>
              <ellipse cx="0" cy="2" rx="12" ry="8" fill="#22c55e" />
              <circle cx="-6" cy="-7" r="4" fill="#22c55e" />
              <circle cx="6" cy="-7" r="4" fill="#22c55e" />
              <circle cx="-6" cy="-8" r="1.6" fill="#0f172a" />
              <circle cx="6" cy="-8" r="1.6" fill="#0f172a" />
            </>
          )}

          {actor.kind === 'butterfly' && (
            <>
              <ellipse cx="-7" cy="-4" rx="7" ry="5" fill="#f472b6" transform="rotate(-24 -7 -4)" />
              <ellipse cx="7" cy="-4" rx="7" ry="5" fill="#fbbf24" transform="rotate(24 7 -4)" />
              <ellipse cx="-5" cy="4" rx="5" ry="4" fill="#fbcfe8" />
              <ellipse cx="5" cy="4" rx="5" ry="4" fill="#fde68a" />
              <line x1="0" y1="-8" x2="0" y2="8" stroke="#334155" strokeWidth="1.8" />
            </>
          )}
        </g>
      </g>
    </g>
  );
}

// ============================================================
// Discreet Camouflaged Hidden Gift (NO glow, NO bouncing pulse!)
// ============================================================
function HiddenGift({
  chapter,
  season,
  found,
  onFind,
}: {
  chapter: StoryChapter;
  season: SeasonId;
  found: boolean;
  onFind: (e: React.MouseEvent) => void;
}) {
  if (found) return null;
  const g = chapter.hiddenGift;
  const theme = SEASON_BASE[season];

  return (
    <g
      transform={`translate(${g.x}, ${g.y}) scale(${g.scale}) rotate(${g.rotation})`}
      className="cursor-pointer transition-opacity duration-300 hover:opacity-100"
      style={{ opacity: 0.72 }}
      onClick={onFind}
      role="button"
      tabIndex={0}
      aria-label="یک چیز پنهان"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onFind(e as unknown as React.MouseEvent);
        }
      }}
    >
      {g.variant === 'letter' ? (
        <g>
          <rect x="-11" y="-6" width="22" height="14" rx="2" fill={theme.hiddenTint} stroke="rgba(0,0,0,0.16)" strokeWidth="1" />
          <path d="M-11 -5 L0 3 L11 -5" fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth="1" />
          <circle cx="0" cy="3" r="2.2" fill={theme.hiddenRibbon} />
        </g>
      ) : (
        <g>
          <rect x="-10" y="-4" width="20" height="14" rx="2" fill={theme.hiddenTint} stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
          <rect x="-11" y="-8" width="22" height="5" rx="1.5" fill={theme.hiddenTint} stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
          <rect x="-1.8" y="-8" width="3.6" height="18" fill={theme.hiddenRibbon} />
        </g>
      )}
    </g>
  );
}

interface SpeechBubbleState {
  key: number;
  text: string;
  /** 0..100 horizontal % mapped from SVG viewBox 960 */
  leftPct: number;
  /** px offset from bottom of stage */
  bottomPx: number;
}

interface SpilledNoteState {
  key: number;
  note: GratitudeNote | null;
  originOffsetX: number;
}

export function SeasonalSleepOverlay({
  mode,
  notes,
  folders,
  seasonPreference,
  onChangeSeasonPreference,
  onExit,
}: SeasonalSleepOverlayProps) {
  const [now, setNow] = useState(() => new Date());
  const [chapterIndex, setChapterIndex] = useState(0);
  const [phase, setPhase] = useState<'enter' | 'act' | 'exit'>('enter');
  const [progress, setProgress] = useState(0);
  const [hoppingId, setHoppingId] = useState<string | null>(null);
  const [shakingTree, setShakingTree] = useState<'left' | 'right' | null>(null);
  const [lanternBright, setLanternBright] = useState(false);
  const [droppingFruitKey, setDroppingFruitKey] = useState(0);
  const [speech, setSpeech] = useState<SpeechBubbleState | null>(null);
  const [spilled, setSpilled] = useState<SpilledNoteState | null>(null);
  const [giftFoundInChapter, setGiftFoundInChapter] = useState(false);

  const lineIndexRef = useRef<Record<string, number>>({});
  const lastNoteIdRef = useRef<string | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const spilledRef = useRef<boolean>(false);

  useEffect(() => {
    spilledRef.current = spilled !== null;
  }, [spilled]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);

  const activeSeason: SeasonId = useMemo(
    () => (seasonPreference === 'auto' ? getCurrentPersianSeason(now) : seasonPreference),
    [seasonPreference, now]
  );

  // Reset to Chapter 1 when the user switches season so the full 30-chapter story unfolds smoothly
  useEffect(() => {
    setChapterIndex(0);
    setGiftFoundInChapter(false);
    setSpeech(null);
    setPhase('enter');
    setProgress(0);
  }, [activeSeason]);

  const chapters = SEASONAL_STORIES[activeSeason];
  const chapter = chapters[chapterIndex % chapters.length];
  const baseTheme = SEASON_BASE[activeSeason];
  const darkSky = isDarkWeather(chapter.weather);

  const bgGradient = darkSky
    ? baseTheme.bgNight
    : chapter.weather === 'sunset'
      ? baseTheme.bgSunset
      : chapter.weather === 'blizzard' || chapter.weather === 'fog'
        ? baseTheme.bgBlizzard
        : baseTheme.bgDay;

  const ink = darkSky ? '#f1f5f9' : baseTheme.inkDay;
  const inkMuted = darkSky ? 'rgba(226, 232, 240, 0.8)' : baseTheme.inkMutedDay;
  const glassBg = darkSky ? 'rgba(15, 23, 42, 0.5)' : baseTheme.glassBgDay;
  const glassBorder = darkSky ? 'rgba(255, 255, 255, 0.16)' : baseTheme.glassBorderDay;

  const folderMap = useMemo(() => {
    const map = new Map<string, string>();
    folders.forEach((f) => map.set(f.id, f.name));
    return map;
  }, [folders]);

  const clockText = new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);

  // Seamless continuous storybook engine: enter -> act -> exit -> next chapter automatically
  useEffect(() => {
    const durationMs = chapter.durationSec * 1000;
    const enterMs = 1500;
    const exitStartMs = durationMs - 1700;
    const startTs = performance.now();

    setPhase('enter');
    setGiftFoundInChapter(false);

    const tAct = window.setTimeout(() => setPhase('act'), 60);
    const tExit = window.setTimeout(() => setPhase('exit'), exitStartMs);
    const tNext = window.setTimeout(() => {
      setChapterIndex((prev) => (prev + 1) % chapters.length);
    }, durationMs);

    const progInterval = window.setInterval(() => {
      const elapsed = performance.now() - startTs;
      setProgress(Math.min(100, (elapsed / durationMs) * 100));
    }, 120);

    // Occasional gentle ambient dialogue from one of the active actors so the world talks on its own
    const tAmbient = window.setTimeout(() => {
      const a = chapter.actors[0];
      if (!a || spilledRef.current) return;
      const text = a.lines[0];
      if (!text) return;
      setSpeech((curr) =>
        curr
          ? curr
          : {
              key: Date.now(),
              text,
              leftPct: Math.min(82, Math.max(18, (a.x / 960) * 100)),
              bottomPx: a.kind === 'person' ? 140 : 108,
            }
      );
      speechTimerRef.current = window.setTimeout(() => setSpeech(null), 3200);
    }, enterMs + 1400);

    return () => {
      window.clearTimeout(tAct);
      window.clearTimeout(tExit);
      window.clearTimeout(tNext);
      window.clearTimeout(tAmbient);
      window.clearInterval(progInterval);
    };
  }, [chapter, chapters.length]);

  const showBubble = useCallback((id: string, lines: string[], svgX: number, bottomPx = 128) => {
    if (!lines.length) return;
    const idx = lineIndexRef.current[id] ?? 0;
    const text = lines[idx % lines.length];
    lineIndexRef.current[id] = idx + 1;
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    setSpeech({
      key: Date.now(),
      text,
      leftPct: Math.min(82, Math.max(18, (svgX / 960) * 100)),
      bottomPx,
    });
    speechTimerRef.current = window.setTimeout(() => setSpeech(null), 3100);
  }, []);

  const pickRandomNote = useCallback((): GratitudeNote | null => {
    if (notes.length === 0) return null;
    if (notes.length === 1) {
      lastNoteIdRef.current = notes[0].id;
      return notes[0];
    }
    const candidates = notes.filter((n) => n.id !== lastNoteIdRef.current);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? notes[0];
    lastNoteIdRef.current = chosen.id;
    return chosen;
  }, [notes]);

  const handleFindHiddenGift = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const offset = Math.round(((chapter.hiddenGift.x - 480) / 480) * 240);
      setGiftFoundInChapter(true);
      setSpeech(null);
      setSpilled({
        key: Date.now(),
        note: pickRandomNote(),
        originOffsetX: offset,
      });
    },
    [chapter.hiddenGift.x, pickRandomNote]
  );

  const handleTapActor = useCallback(
    (actor: StoryActor, e: React.MouseEvent) => {
      e.stopPropagation();
      setHoppingId(actor.id);
      window.setTimeout(() => setHoppingId((curr) => (curr === actor.id ? null : curr)), 650);
      showBubble(actor.id, actor.lines, actor.x, actor.kind === 'person' ? 142 : 108);
    },
    [showBubble]
  );

  const handleTapProp = useCallback(
    (prop: StoryProp, e: React.MouseEvent) => {
      e.stopPropagation();
      if (prop.kind === 'lantern') setLanternBright((p) => !p);
      showBubble(prop.id, prop.lines, prop.x, 118);
    },
    [showBubble]
  );

  const handleTapEnv = useCallback(
    (part: 'leftTree' | 'rightTree' | 'lake' | 'sky', svgX: number, e: React.MouseEvent) => {
      e.stopPropagation();
      if (part === 'leftTree' || part === 'rightTree') {
        const side = part === 'leftTree' ? 'left' : 'right';
        setShakingTree(side);
        if (side === 'left') setDroppingFruitKey(Date.now());
        window.setTimeout(() => setShakingTree((curr) => (curr === side ? null : curr)), 620);
      }
      showBubble(`${chapter.id}-${part}`, chapter.envLines[part], svgX, part === 'sky' ? 235 : 155);
    },
    [chapter, showBubble]
  );

  const spilledWords = useMemo(() => {
    if (!spilled) return [];
    const text =
      spilled.note?.text ??
      'هنوز یادداشت شکرگزاری ثبت نکرده‌ای؛ هر وقت بنویسی توی هدیه‌های پنهان اینجا پیداش می‌کنی.';
    return text.split(/\s+/).filter(Boolean);
  }, [spilled]);

  const seasonButtons: { id: SeasonPreference; label: string }[] = [
    { id: 'auto', label: 'فصل الان' },
    { id: 'spring', label: 'بهار' },
    { id: 'summer', label: 'تابستان' },
    { id: 'autumn', label: 'پاییز' },
    { id: 'winter', label: 'زمستان' },
  ];

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (mode === 'sleep') {
      onExit();
      return;
    }
    // In play mode tapping the sky talks about the sky/weather according to the current storyline!
    handleTapEnv('sky', Math.round((e.clientX / window.innerWidth) * 960), e);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden animate-sleep-in"
      style={{
        background: bgGradient,
        color: ink,
        transition: 'background 1.8s ease, color 1s ease',
      }}
      onClick={handleBackgroundClick}
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'play' ? 'داستان پیوسته فصل‌ها' : 'حالت اسلیپ فصلی'}
    >
      {/* Silky Ambient Aurora / Glow Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-24 -right-20 h-[420px] w-[420px] rounded-full blur-3xl animate-aurora-a"
          style={{ backgroundColor: darkSky ? 'rgba(56, 189, 248, 0.16)' : baseTheme.orbA }}
        />
        <div
          className="absolute top-1/4 -left-24 h-[460px] w-[460px] rounded-full blur-3xl animate-aurora-b"
          style={{ backgroundColor: darkSky ? 'rgba(139, 92, 246, 0.16)' : baseTheme.orbB }}
        />
        <div
          className="absolute bottom-20 left-1/3 h-[340px] w-[380px] rounded-full blur-3xl animate-aurora-a"
          style={{ backgroundColor: darkSky ? 'rgba(45, 212, 191, 0.12)' : baseTheme.orbC }}
        />
      </div>

      {/* Special Atmospheric Layers: Rainbow / Aurora / Night Stars */}
      {chapter.weather === 'rainbow' && (
        <svg viewBox="0 0 960 320" className="pointer-events-none fixed inset-x-0 top-16 mx-auto w-full max-w-5xl opacity-55" aria-hidden="true">
          <path d="M120 300 A360 220 0 0 1 840 300" fill="none" stroke="#f87171" strokeWidth="14" />
          <path d="M134 300 A346 206 0 0 1 826 300" fill="none" stroke="#fbbf24" strokeWidth="14" />
          <path d="M148 300 A332 192 0 0 1 812 300" fill="none" stroke="#34d399" strokeWidth="14" />
          <path d="M162 300 A318 178 0 0 1 798 300" fill="none" stroke="#60a5fa" strokeWidth="14" />
          <path d="M176 300 A304 164 0 0 1 784 300" fill="none" stroke="#a78bfa" strokeWidth="14" />
        </svg>
      )}
      {chapter.weather === 'aurora' && (
        <div className="pointer-events-none fixed inset-x-0 top-8 h-56 overflow-hidden" aria-hidden="true">
          <div className="mx-auto h-36 w-3/4 rounded-full blur-3xl animate-aurora-ribbon" style={{ background: 'linear-gradient(90deg, rgba(45,212,191,0.55), rgba(56,189,248,0.4), rgba(167,139,250,0.45))' }} />
        </div>
      )}
      {darkSky && (
        <svg viewBox="0 0 960 320" className="pointer-events-none fixed inset-x-0 top-0 mx-auto w-full max-w-6xl" aria-hidden="true">
          <circle cx="810" cy="76" r="24" fill="#fef3c7" opacity="0.9" />
          <circle cx="800" cy="70" r="22" fill={activeSeason === 'autumn' ? '#241c2c' : '#0f2036'} />
          {[
            [110, 56], [180, 92], [250, 42], [320, 110], [410, 60],
            [520, 88], [605, 48], [690, 95], [750, 130], [880, 120],
            [140, 140], [460, 132], [650, 145],
          ].map(([sx, sy], idx) => (
            <circle
              key={idx}
              cx={sx}
              cy={sy}
              r={idx % 3 === 0 ? 2.4 : 1.6}
              fill="#ffffff"
              className="animate-star-twinkle"
              style={{ animationDelay: `${idx * 240}ms` }}
            />
          ))}
          <line x1="680" y1="36" x2="730" y2="16" stroke="rgba(255,255,255,0.9)" strokeWidth="2" strokeLinecap="round" className="animate-shooting-star" />
        </svg>
      )}

      <WeatherCanvas season={activeSeason} weather={chapter.weather} />
      {(baseTheme.isFrozen || chapter.weather === 'blizzard') && (
        <FrostCorners intensity={chapter.weather === 'blizzard' ? 1.25 : 0.85} />
      )}

      {/* Top Glass Bar: ONLY Season Switcher + Exit (No manual scene skip buttons!) */}
      <div
        className="relative z-20 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex flex-wrap items-center gap-1 rounded-2xl border p-1 backdrop-blur-xl shadow-sm"
          style={{
            backgroundColor: glassBg,
            borderColor: glassBorder,
          }}
        >
          {seasonButtons.map((btn) => {
            const active = seasonPreference === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onChangeSeasonPreference(btn.id)}
                className="min-h-[34px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: active ? baseTheme.accent : 'transparent',
                  color: active ? '#ffffff' : inkMuted,
                }}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onExit}
          className="flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold shadow-sm transition-transform active:scale-95"
          style={{
            backgroundColor: baseTheme.accent,
            color: '#ffffff',
          }}
        >
          <X className="h-3.5 w-3.5" />
          <span>خروج</span>
        </button>
      </div>

      {/* Center Sky: Quiet Clock + Continuous Story Whisper OR Spilled Gratitude Words */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 text-center">
        {!spilled ? (
          <div className="pointer-events-none flex flex-col items-center">
            <p className="text-xs font-medium opacity-80" style={{ color: inkMuted }}>
              {SEASON_LABELS[activeSeason]} · {formatJalaliFull(now)}
            </p>
            <p
              className="mt-1.5 text-5xl font-semibold tracking-tight tabular-nums sm:text-7xl"
              style={{
                color: ink,
                textShadow: darkSky
                  ? '0 8px 32px rgba(0, 0, 0, 0.5)'
                  : '0 8px 32px rgba(255, 255, 255, 0.72)',
              }}
            >
              {toPersianDigits(clockText)}
            </p>

            {/* Subtle continuous chapter whisper + delicate auto-progress hairline */}
            <div className="mt-3 flex flex-col items-center gap-1.5">
              <p className="text-xs font-semibold sm:text-sm" style={{ color: ink }}>
                {toPersianDigits(chapterIndex + 1)} از {toPersianDigits(chapters.length)} · {chapter.title}
              </p>
              <div
                className="h-[2.5px] w-40 overflow-hidden rounded-full"
                style={{ backgroundColor: darkSky ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{ width: `${progress}%`, backgroundColor: baseTheme.accent }}
                />
              </div>
              <p className="mt-0.5 max-w-md text-[11px] opacity-75" style={{ color: inkMuted }}>
                {mode === 'play'
                  ? 'روی همه چیز بزن تا با هم حرف بزنن · یه هدیه هم جایی قایم شده'
                  : 'یه هدیه جایی پنهانه · برای خروج آسمان را لمس کن'}
              </p>
            </div>
          </div>
        ) : (
          <div
            key={spilled.key}
            className="flex max-w-2xl flex-col items-center gap-4 px-2"
            onClick={(e) => e.stopPropagation()}
          >
            {spilled.note && (
              <p
                className="text-xs font-semibold opacity-90 animate-fade-rise"
                style={{ color: darkSky ? '#7dd3fc' : baseTheme.accent }}
              >
                {folderMap.get(spilled.note.folderId) ?? 'دفتر شکرگزاری'} ·{' '}
                {formatJalaliFull(spilled.note.dateKey)}
              </p>
            )}
            <p
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-lg font-semibold leading-relaxed sm:text-2xl"
              dir="rtl"
              style={{
                color: ink,
                textShadow: darkSky
                  ? '0 2px 20px rgba(0, 0, 0, 0.55)'
                  : '0 2px 24px rgba(255, 255, 255, 0.85)',
              }}
            >
              {spilledWords.map((word, idx) => {
                const seed = ((idx * 37 + (spilled.key % 97)) % 100) / 100;
                const spreadX = spilled.originOffsetX + (seed - 0.5) * 180;
                const spreadY = 140 + ((idx * 23) % 70);
                const rot = (seed - 0.5) * 56;
                return (
                  <span
                    key={`${spilled.key}-${idx}`}
                    className="animate-word-spill"
                    style={
                      {
                        '--spill-x': `${Math.round(spreadX)}px`,
                        '--spill-y': `${Math.round(spreadY)}px`,
                        '--spill-r': `${Math.round(rot)}deg`,
                        animationDelay: `${Math.min(idx * 38, 650)}ms`,
                      } as React.CSSProperties
                    }
                  >
                    {word}
                  </span>
                );
              })}
            </p>
            <div className="flex items-center gap-2 pt-1 animate-fade-rise">
              {notes.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSpilled({
                      key: Date.now(),
                      note: pickRandomNote(),
                      originOffsetX: (Math.random() - 0.5) * 200,
                    })
                  }
                  className="flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold backdrop-blur-xl transition-transform active:scale-95"
                  style={{
                    backgroundColor: glassBg,
                    borderColor: glassBorder,
                    color: ink,
                  }}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>یکی دیگه</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSpilled(null)}
                className="flex min-h-[34px] items-center gap-1 rounded-xl px-3.5 text-xs font-semibold transition-transform active:scale-95"
                style={{
                  backgroundColor: baseTheme.accent,
                  color: '#ffffff',
                }}
              >
                <span>جمع کردن</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Continuous Storybook Stage */}
      <div className="relative z-10 flex w-full items-end justify-center pb-2 sm:pb-4">
        {/* Crisp RTL Story Speech Bubble positioned cleanly above the tapped character/prop */}
        {speech && !spilled && (
          <div
            key={speech.key}
            className="pointer-events-none absolute z-30 max-w-[230px] rounded-2xl border px-3.5 py-2 text-center text-xs font-semibold leading-snug shadow-lg backdrop-blur-xl animate-speech-appear"
            dir="rtl"
            style={{
              left: `${speech.leftPct}%`,
              bottom: `clamp(96px, ${speech.bottomPx}px, 260px)`,
              backgroundColor: darkSky ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255, 255, 255, 0.92)',
              borderColor: darkSky ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.1)',
              color: darkSky ? '#f8fafc' : '#0f172a',
            }}
          >
            {speech.text}
          </div>
        )}

        <svg
          viewBox="0 0 960 320"
          className="block h-auto w-full max-w-6xl select-none overflow-visible"
          role="img"
          aria-label={chapter.title}
        >
          {/* Smoothly morphing 3-layer misty horizon hills */}
          <path d="M-120 220 Q200 130 500 202 T1080 185 L1080 360 L-120 360 Z" fill={baseTheme.hillFar} style={{ transition: 'fill 1.4s ease' }} />
          <path d="M-120 250 Q240 182 540 236 T1080 218 L1080 360 L-120 360 Z" fill={baseTheme.hillMid} style={{ transition: 'fill 1.4s ease' }} />
          <path d="M-120 280 Q280 230 620 274 T1080 254 L1080 360 L-120 360 Z" fill={baseTheme.hillNear} style={{ transition: 'fill 1.4s ease' }} />

          {/* Dynamic Evolving Lake */}
          <StoryLake state={chapter.lakeState} onTap={(e) => handleTapEnv('lake', 480, e)} />

          {/* Left Interactive Seasonal Tree */}
          <g
            transform="translate(152, 272)"
            className="cursor-pointer"
            onClick={(e) => handleTapEnv('leftTree', 152, e)}
            role="button"
            aria-label="تکان دادن درخت"
          >
            <g className={shakingTree === 'left' ? 'animate-tree-shake' : 'animate-tree-sway'}>
              <path d="M-13 0 Q-8 -65 -5 -134 L5 -134 Q8 -65 13 0 Z" fill={baseTheme.trunk} />
              <path d="M-2 -82 Q-34 -105 -56 -130" stroke={baseTheme.trunk} strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M3 -95 Q36 -115 60 -136" stroke={baseTheme.trunk} strokeWidth="5.5" strokeLinecap="round" fill="none" />
              {activeSeason === 'winter' ? (
                <g>
                  <path d="M-50 -126 Q-20 -116 -2 -90" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.95" />
                  <path d="M54 -132 Q26 -122 6 -100" stroke="white" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.95" />
                  <ellipse cx="0" cy="-150" rx="46" ry="21" fill="rgba(255,255,255,0.85)" />
                  <ellipse cx="-32" cy="-136" rx="22" ry="11" fill="rgba(255,255,255,0.78)" />
                  <ellipse cx="32" cy="-138" rx="22" ry="11" fill="rgba(255,255,255,0.78)" />
                </g>
              ) : (
                <g>
                  <circle cx="0" cy="-158" r="54" fill={baseTheme.canopyMain} />
                  <circle cx="-44" cy="-134" r="38" fill={baseTheme.canopyAlt} />
                  <circle cx="44" cy="-136" r="40" fill={baseTheme.canopyAlt} />
                  <circle cx="-18" cy="-180" r="28" fill={baseTheme.canopyAlt} />
                  <circle cx="24" cy="-176" r="30" fill={baseTheme.canopyMain} />
                </g>
              )}
            </g>
            {droppingFruitKey > 0 && (
              <circle
                key={droppingFruitKey}
                cx="14"
                cy="-120"
                r="6"
                fill={activeSeason === 'winter' ? '#ffffff' : baseTheme.fruitColor}
                className="animate-fruit-drop"
              />
            )}
          </g>

          {/* Right Interactive Tree */}
          <g
            transform="translate(808, 276)"
            className="cursor-pointer"
            onClick={(e) => handleTapEnv('rightTree', 808, e)}
            role="button"
            aria-label="تکان دادن درخت سمت راست"
          >
            <g className={shakingTree === 'right' ? 'animate-tree-shake' : 'animate-tree-sway'}>
              <path d="M-8 0 L-3 -80 L3 -80 L8 0 Z" fill={baseTheme.trunk} />
              {activeSeason === 'winter' ? (
                <ellipse cx="0" cy="-90" rx="30" ry="14" fill="rgba(255,255,255,0.85)" />
              ) : (
                <>
                  <circle cx="0" cy="-96" r="36" fill={baseTheme.canopyMain} />
                  <circle cx="-26" cy="-82" r="24" fill={baseTheme.canopyAlt} />
                  <circle cx="24" cy="-82" r="26" fill={baseTheme.canopyAlt} />
                </>
              )}
            </g>
          </g>

          {/* Chapter Interactive Props */}
          {chapter.props.map((prop) => (
            <RenderProp
              key={`${chapter.id}-${prop.id}`}
              prop={prop}
              season={activeSeason}
              lanternBright={lanternBright}
              onTap={handleTapProp}
            />
          ))}

          {/* Discreet Camouflaged Hidden Gift tucked into the scenery! */}
          <HiddenGift
            chapter={chapter}
            season={activeSeason}
            found={giftFoundInChapter}
            onFind={handleFindHiddenGift}
          />

          {/* Living Story Actors entering, acting, talking, and leaving continuously */}
          {chapter.actors.map((actor) => (
            <RenderActor
              key={`${chapter.id}-${actor.id}`}
              actor={actor}
              season={activeSeason}
              phase={phase}
              isHopping={hoppingId === actor.id}
              onTap={handleTapActor}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
