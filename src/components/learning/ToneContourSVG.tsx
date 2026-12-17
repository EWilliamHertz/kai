'use client';

import { motion } from 'framer-motion';
import { useId } from 'react';
import { TONE_BY_NUMBER, type ToneNumber } from '@/lib/tones';

interface Point {
  x: number;
  y: number;
}

const VIEW_WIDTH = 260;
const VIEW_HEIGHT = 132;

function geometry(compact: boolean) {
  return {
    xStart: compact ? 18 : 36,
    xEnd: compact ? 242 : 246,
    top: compact ? 22 : 24,
    bottom: compact ? 110 : 108,
  };
}

/** Converts 5-level pitch numbers (1 = low, 5 = high) into SVG points and a smooth path. */
export function contourGeometry(levels: readonly number[], compact = false): { points: Point[]; path: string } {
  const { xStart, xEnd, top, bottom } = geometry(compact);
  const yFor = (level: number) => top + (5 - level) * ((bottom - top) / 4);
  const count = levels.length;
  const points: Point[] = levels.map((level, index) => {
    const x =
      count <= 1
        ? (xStart + xEnd) / 2
        : count === 2
          ? index === 0
            ? xStart
            : xEnd
          : xStart + ((xEnd - xStart) * index) / (count - 1);
    return { x, y: yFor(level) };
  });

  if (points.length === 0) return { points, path: '' };
  if (points.length === 1) return { points, path: `M ${points[0].x} ${points[0].y}` };

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  if (points.length === 2) {
    path += ` L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;
    return { points, path };
  }

  // Horizontal tangents give the curves a natural pitch-track shape (dip, rise, fall).
  for (let index = 0; index < points.length - 1; index += 1) {
    const from = points[index];
    const to = points[index + 1];
    const dx = (to.x - from.x) / 3;
    path += ` C ${(from.x + dx).toFixed(2)} ${from.y.toFixed(2)}, ${(to.x - dx).toFixed(2)} ${to.y.toFixed(2)}, ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
  }
  return { points, path };
}

export interface ToneContourSVGProps {
  tone: ToneNumber;
  playing?: boolean;
  /** Increment this number to replay the Framer Motion path drawing. */
  cycle?: number;
  compact?: boolean;
  className?: string;
}

/** Framer Motion SVG of a tone's five-level pitch contour (55, 35, 214, 51, neutral). */
export function ToneContourSVG({ tone, playing = false, cycle = 0, compact = false, className = '' }: ToneContourSVGProps) {
  const info = TONE_BY_NUMBER[tone];
  const rawId = useId();
  const gradientId = `contour-${rawId.replace(/[^a-zA-Z0-9]/g, '')}-${tone}`;
  const { points, path } = contourGeometry(info.levels, compact);
  const { top, bottom, xEnd } = geometry(compact);
  const yFor = (level: number) => top + (5 - level) * ((bottom - top) / 4);
  const lastLevel = info.levels[info.levels.length - 1] ?? 3;
  const endPoint = points[points.length - 1] ?? { x: xEnd, y: yFor(lastLevel) };
  const guides = [5, 4, 3, 2, 1];

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      className={`overflow-visible ${className}`}
      role="img"
      aria-label={`${info.label} (${info.name}) pitch contour ${info.code}`}
    >
      <title>{`${info.label}: ${info.name}, pitch contour ${info.code}`}</title>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={info.color} stopOpacity="0.6" />
          <stop offset="45%" stopColor={info.color} stopOpacity="1" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="1" />
        </linearGradient>
      </defs>

      {!compact &&
        guides.map((level) => {
          const y = yFor(level);
          return (
            <g key={level}>
              <line
                x1={geometry(false).xStart - 2}
                x2={xEnd + 2}
                y1={y}
                y2={y}
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <text
                x={22}
                y={y + 3}
                textAnchor="end"
                fontSize="9"
                fill="rgba(255,255,255,0.38)"
                fontFamily="var(--font-jetbrains), ui-monospace, monospace"
              >
                {level}
              </text>
            </g>
          );
        })}

      <path
        d={path}
        fill="none"
        stroke={info.color}
        strokeOpacity="0.26"
        strokeWidth={compact ? 3 : 3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={tone === 5 ? '2 8' : undefined}
      />

      {cycle > 0 && (
        <motion.path
          key={cycle}
          d={path}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={compact ? 4 : 5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 1, opacity: 1 }}
          animate={{ pathLength: [0, 1], opacity: 1 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${info.color}66)` }}
        />
      )}

      {cycle > 0 && (
        <motion.circle
          key={`dot-${cycle}`}
          cx={endPoint.x}
          cy={endPoint.y}
          r={compact ? 3 : 4.5}
          fill="#FDE68A"
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: [0, 1.15, 1], opacity: 1 }}
          transition={{ delay: 0.58, duration: 0.35, ease: 'easeOut' }}
        />
      )}

      {playing && (
        <circle cx={endPoint.x} cy={endPoint.y} r={compact ? 5 : 7} fill={info.color} opacity="0.25">
          <animate attributeName="r" values={compact ? '4;8;4' : '6;11;6'} dur="1.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.35;0.05;0.35" dur="1.2s" repeatCount="indefinite" />
        </circle>
      )}
    </svg>
  );
}
