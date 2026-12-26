import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import { Clock } from 'lucide-react';
import type { BoardTheme } from '../themes/boardThemes';
import type { PieceStyleId } from '../types/chess';
import { formatClockMs, isLowTime } from '../engine/clockUtils';
import { ChessPieceSvg } from './ChessPieceSvg';

interface PlayerStripProps {
  name: string;
  subtitle: string;
  color: Color;
  pieceColor: string;
  capturedColor: string;
  capturedPieces: PieceSymbol[];
  materialAdvantage: number; // > 0 if this player is ahead
  pieceStyle: PieceStyleId;
  isActiveTurn: boolean;
  isThinking?: boolean;
  clockMs?: number | null; // null/undefined when unlimited time control
  clockIncrementSec?: number;
  theme: BoardTheme;
}

export const PlayerStrip: React.FC<PlayerStripProps> = ({
  name,
  subtitle,
  color,
  pieceColor,
  capturedColor,
  capturedPieces,
  materialAdvantage,
  pieceStyle,
  isActiveTurn,
  isThinking = false,
  clockMs = null,
  clockIncrementSec = 0,
  theme,
}) => {
  const hasClock = clockMs !== null && clockMs !== undefined;
  const lowTime = hasClock && isLowTime(clockMs);
  const flagged = hasClock && clockMs <= 0;

  return (
    <div
      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl transition-colors"
      style={{
        backgroundColor: theme.surfaceBg,
        border: `1px solid ${
          flagged
            ? '#EF4444'
            : isActiveTurn
              ? lowTime
                ? '#EF4444'
                : theme.accent
              : theme.borderSubtle
        }`,
      }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{
            backgroundColor: theme.surfaceElevated,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <div className="w-6 h-6">
            <ChessPieceSvg type="k" customColor={pieceColor} styleId={pieceStyle} />
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold truncate" style={{ color: theme.textPrimary }}>
              {name}
            </span>
            <span className="text-[11px] whitespace-nowrap" style={{ color: theme.textMuted }}>
              · {subtitle}
            </span>
          </div>

          {/* Captured pieces tray */}
          <div className="flex items-center gap-0.5 min-h-[18px] mt-0.5 flex-wrap">
            {capturedPieces.map((p, idx) => (
              <div key={`${color}-cap-${p}-${idx}`} className="w-4 h-4 -ml-0.5 first:ml-0">
                <ChessPieceSvg type={p} customColor={capturedColor} styleId={pieceStyle} />
              </div>
            ))}
            {materialAdvantage > 0 && (
              <span
                className="ml-1.5 text-[11px] font-mono-tabular font-semibold"
                style={{ color: theme.accent }}
              >
                +{materialAdvantage}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Side: Turn Readout + Live FIDE Tournament Clock */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="text-right hidden sm:block">
          {isThinking ? (
            <span className="text-xs font-semibold whitespace-nowrap" style={{ color: theme.accent }}>
              Đang tính toán...
            </span>
          ) : isActiveTurn ? (
            <span className="text-xs font-semibold whitespace-nowrap" style={{ color: theme.accent }}>
              Đến lượt đi
            </span>
          ) : (
            <span className="text-xs whitespace-nowrap" style={{ color: theme.textMuted }}>
              Đang chờ
            </span>
          )}
        </div>

        {hasClock ? (
          <div
            data-testid={`clock-${color}`}
            aria-label={`Đồng hồ ${color === 'w' ? 'Quân Trắng' : 'Quân Đen'}: ${formatClockMs(clockMs)}`}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono-tabular text-sm sm:text-base font-bold tracking-tight transition-colors ${
              lowTime && isActiveTurn ? 'animate-pulse' : ''
            }`}
            style={{
              backgroundColor: flagged
                ? 'rgba(220, 38, 38, 0.2)'
                : lowTime && isActiveTurn
                  ? 'rgba(220, 38, 38, 0.16)'
                  : isActiveTurn
                    ? theme.accentSoft
                    : theme.surfaceElevated,
              color: flagged || (lowTime && isActiveTurn)
                ? '#F87171'
                : isActiveTurn
                  ? theme.accent
                  : theme.textSecondary,
              border: `1px solid ${
                flagged || (lowTime && isActiveTurn)
                  ? 'rgba(239, 68, 68, 0.55)'
                  : isActiveTurn
                    ? theme.accent
                    : theme.borderSubtle
              }`,
            }}
          >
            <Clock className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
            <span>{formatClockMs(clockMs)}</span>
            {clockIncrementSec > 0 && (
              <span className="text-[10px] font-semibold opacity-75">+{clockIncrementSec}</span>
            )}
          </div>
        ) : (
          <div className="text-right sm:hidden">
            {isThinking ? (
              <span className="text-xs font-semibold whitespace-nowrap" style={{ color: theme.accent }}>
                Đang tính...
              </span>
            ) : isActiveTurn ? (
              <span className="text-xs font-semibold whitespace-nowrap" style={{ color: theme.accent }}>
                Đến lượt đi
              </span>
            ) : (
              <span className="text-xs whitespace-nowrap" style={{ color: theme.textMuted }}>
                Đang chờ
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
