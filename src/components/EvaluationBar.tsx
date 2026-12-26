import React from 'react';
import type { BoardTheme } from '../themes/boardThemes';
import type { CoachAnalysis } from '../types/chess';
import { computePieceVisualPalette } from '../utils/colorContrast';

interface EvaluationBarProps {
  analysis: CoachAnalysis | null;
  active: boolean;
  flipped: boolean;
  theme: BoardTheme;
  whiteColor: string;
  blackColor: string;
}

function formatEvalLabel(analysis: CoachAnalysis | null): string {
  if (!analysis) return '0.0';
  if (analysis.mateIn !== undefined) {
    return `M${Math.abs(analysis.mateIn)}`;
  }
  const pawns = analysis.evalCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

/**
 * Converts centipawns to White's visual bar share (4%..96%) using a smooth logistic curve.
 */
function evalToWhitePercent(analysis: CoachAnalysis | null): number {
  if (!analysis) return 50;
  if (analysis.mateIn !== undefined) {
    return analysis.mateIn > 0 ? 97 : 3;
  }
  const cp = Math.max(-1400, Math.min(1400, analysis.evalCp));
  const winProb = 1 / (1 + Math.exp(-cp / 340));
  return Math.max(4, Math.min(96, Math.round(winProb * 100)));
}

export const EvaluationBar: React.FC<EvaluationBarProps> = ({
  analysis,
  active,
  flipped,
  theme,
  whiteColor,
  blackColor,
}) => {
  const whitePct = active ? evalToWhitePercent(analysis) : 50;
  const label = active ? formatEvalLabel(analysis) : '—';
  const whiteAdvantage = analysis
    ? analysis.mateIn !== undefined
      ? analysis.mateIn > 0
      : analysis.evalCp >= 0
    : true;

  const topPct = flipped ? whitePct : 100 - whitePct;
  const topColor = flipped ? whiteColor : blackColor;
  const bottomColor = flipped ? blackColor : whiteColor;
  const labelAtBottom = flipped ? !whiteAdvantage : whiteAdvantage;
  const labelBgColor = labelAtBottom ? bottomColor : topColor;
  const labelIsOnLight = computePieceVisualPalette(labelBgColor).isLight;

  return (
    <div
      className={`relative flex flex-col w-7 sm:w-8 rounded-md overflow-hidden shrink-0 select-none self-stretch transition-opacity duration-200 ${
        active ? 'opacity-100' : 'opacity-25'
      }`}
      style={{
        backgroundColor: active ? bottomColor : theme.surfaceElevated,
        border: `1px solid ${active ? theme.borderStrong : theme.borderSubtle}`,
      }}
      role="meter"
      aria-label={active ? `Thanh đánh giá ưu thế: ${label}` : 'Thanh đánh giá ưu thế đang tắt'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={whitePct}
    >
      {/* Top half fill (animated smoothly via scaleY) */}
      <div
        className="w-full h-full origin-top transition-transform duration-300 ease-out"
        style={{
          backgroundColor: active ? topColor : theme.surfaceBg,
          transform: `scaleY(${topPct / 100})`,
        }}
      />

      {/* Midpoint equilibrium tick */}
      <div
        className="pointer-events-none absolute left-0 right-0 top-1/2 h-px"
        style={{ backgroundColor: theme.accent, opacity: active ? 0.7 : 0.35 }}
      />

      {/* Advantage numerical readout with automatic contrast */}
      <span
        className={`pointer-events-none absolute left-0 right-0 text-center text-[9px] sm:text-[10px] tracking-tight font-bold font-mono-tabular px-0.5 ${
          active ? (labelAtBottom ? 'bottom-1.5' : 'top-1.5') : 'top-1/2 -translate-y-1/2'
        }`}
        style={{
          color: active ? (labelIsOnLight ? '#111827' : '#F8FAFC') : theme.textMuted,
          textShadow: active
            ? labelIsOnLight
              ? '0 1px 1px rgba(255,255,255,0.35)'
              : '0 1px 2px rgba(0,0,0,0.55)'
            : undefined,
        }}
      >
        {label}
      </span>
    </div>
  );
};
