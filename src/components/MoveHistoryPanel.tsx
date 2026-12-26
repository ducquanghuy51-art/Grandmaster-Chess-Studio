import React, { useEffect, useRef } from 'react';
import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  FileCode2,
  RotateCcw,
} from 'lucide-react';
import type { BoardTheme } from '../themes/boardThemes';
import type { MoveRecord } from '../types/chess';

interface MoveHistoryPanelProps {
  history: MoveRecord[];
  currentPly: number;
  canUndo: boolean;
  canRedo: boolean;
  isViewingHistory: boolean;
  theme: BoardTheme;
  onGoToPly: (ply: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSmartUndo: () => void;
  onOpenFenPgn: () => void;
  isAiMode: boolean;
}

function formatThinkTime(ms: number): string {
  if (ms < 1000) return `${(ms / 1000).toFixed(1)}s`;
  const secs = ms / 1000;
  if (secs < 60) return `${secs.toFixed(1)}s`;
  const mins = Math.floor(secs / 60);
  const rem = Math.floor(secs % 60);
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export const MoveHistoryPanel: React.FC<MoveHistoryPanelProps> = ({
  history,
  currentPly,
  canUndo,
  canRedo,
  isViewingHistory,
  theme,
  onGoToPly,
  onUndo,
  onRedo,
  onSmartUndo,
  onOpenFenPgn,
  isAiMode,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom when new moves are appended
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (currentPly === history.length) {
      el.scrollTop = el.scrollHeight;
    }
  }, [history.length, currentPly]);

  // Pair half-moves into rows: [White Move, Black Move?]
  const rows: Array<{ moveNumber: number; white: MoveRecord; black?: MoveRecord }> = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: history[i],
      black: history[i + 1],
    });
  }

  return (
    <section
      className="flex flex-col rounded-xl overflow-hidden flex-1 min-h-[240px]"
      style={{
        backgroundColor: theme.surfaceBg,
        border: `1px solid ${theme.borderSubtle}`,
      }}
      aria-label="Lịch sử nước đi"
    >
      {/* Panel Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: `1px solid ${theme.borderSubtle}` }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <h2 className="text-sm font-semibold whitespace-nowrap" style={{ color: theme.textPrimary }}>
            Biên bản
          </h2>
          <span className="text-xs font-mono-tabular whitespace-nowrap shrink-0" style={{ color: theme.textMuted }}>
            ({history.length})
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isAiMode && canUndo && (
            <button
              type="button"
              onClick={onSmartUndo}
              title="Đi lại lượt của bạn (lùi cặp nước)"
              aria-label="Đi lại lượt của bạn"
              className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: theme.accentSoft,
                color: theme.accent,
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đi lại</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenFenPgn}
            title="Xuất hoặc Nhập biên bản chuẩn FEN / PGN"
            aria-label="Xuất hoặc Nhập biên bản FEN và PGN"
            className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: theme.surfaceElevated,
              color: theme.textSecondary,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>FEN/PGN</span>
          </button>
        </div>
      </div>

      {/* Column Headings */}
      <div
        className="grid grid-cols-[42px_1fr_1fr] px-3 py-1.5 text-[11px] font-medium"
        style={{
          color: theme.textMuted,
          backgroundColor: theme.surfaceElevated,
          borderBottom: `1px solid ${theme.borderSubtle}`,
        }}
      >
        <span>Lượt</span>
        <span>Quân Trắng</span>
        <span>Quân Đen</span>
      </div>

      {/* Scrollable Move Table */}
      <div
        ref={scrollRef}
        className="chess-scroll flex-1 overflow-y-auto px-2 py-1.5 space-y-0.5 max-h-[300px] lg:max-h-[340px]"
      >
        {rows.length === 0 ? (
          <div className="py-10 px-4 text-center space-y-1">
            <p className="text-xs font-medium" style={{ color: theme.textSecondary }}>
              Chưa có nước đi nào
            </p>
            <p className="text-[11px]" style={{ color: theme.textMuted }}>
              Chạm hoặc kéo một quân cờ để mở màn ván đấu chuẩn FIDE.
            </p>
          </div>
        ) : (
          rows.map((row) => (
            <div
              key={row.moveNumber}
              className="grid grid-cols-[42px_1fr_1fr] items-center gap-1 py-0.5 px-1 rounded-md text-xs"
            >
              <span className="font-mono-tabular text-[11px] pl-1" style={{ color: theme.textMuted }}>
                {row.moveNumber}.
              </span>

              {/* White Move Button */}
              <button
                type="button"
                onClick={() => onGoToPly(row.white.ply)}
                aria-label={`Nước ${row.moveNumber} Trắng ${row.white.san}`}
                aria-current={currentPly === row.white.ply ? 'step' : undefined}
                className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-md text-left transition-colors cursor-pointer"
                style={{
                  backgroundColor:
                    currentPly === row.white.ply ? theme.accent : 'transparent',
                  color:
                    currentPly === row.white.ply ? theme.accentText : theme.textPrimary,
                }}
              >
                <span className="font-mono-tabular font-semibold">{row.white.san}</span>
                <span
                  className="text-[10px] font-mono-tabular opacity-75"
                  style={{
                    color:
                      currentPly === row.white.ply ? theme.accentText : theme.textMuted,
                  }}
                >
                  {formatThinkTime(row.white.thinkTimeMs)}
                </span>
              </button>

              {/* Black Move Button */}
              {row.black ? (
                <button
                  type="button"
                  onClick={() => onGoToPly(row.black!.ply)}
                  aria-label={`Nước ${row.moveNumber} Đen ${row.black.san}`}
                  aria-current={currentPly === row.black.ply ? 'step' : undefined}
                  className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-md text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      currentPly === row.black.ply ? theme.accent : 'transparent',
                    color:
                      currentPly === row.black.ply ? theme.accentText : theme.textPrimary,
                  }}
                >
                  <span className="font-mono-tabular font-semibold">{row.black.san}</span>
                  <span
                    className="text-[10px] font-mono-tabular opacity-75"
                    style={{
                      color:
                        currentPly === row.black.ply ? theme.accentText : theme.textMuted,
                    }}
                  >
                    {formatThinkTime(row.black.thinkTimeMs)}
                  </span>
                </button>
              ) : (
                <span className="px-2 py-1.5 text-[11px]" style={{ color: theme.textMuted }}>
                  —
                </span>
              )}
            </div>
          ))
        )}
      </div>

      {/* Time-Travel Notice when inspecting past ply */}
      {isViewingHistory && (
        <div
          className="px-3 py-1.5 flex items-center justify-between gap-2 text-[11px]"
          style={{
            backgroundColor: theme.accentSoft,
            color: theme.textPrimary,
            borderTop: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <span className="truncate">
            Đang xem nước {currentPly}/{history.length} · Đi tiếp để rẽ nhánh
          </span>
          <button
            type="button"
            onClick={() => onGoToPly(history.length)}
            className="font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: theme.accent }}
          >
            Hiện tại
          </button>
        </div>
      )}

      {/* Time-Travel Transport Bar */}
      <div
        className="grid grid-cols-4 gap-1 p-2"
        style={{
          backgroundColor: theme.surfaceElevated,
          borderTop: `1px solid ${theme.borderSubtle}`,
        }}
      >
        <button
          type="button"
          onClick={() => onGoToPly(0)}
          disabled={!canUndo}
          aria-label="Về thế cờ ban đầu"
          title="Về thế cờ ban đầu (Home)"
          className="flex items-center justify-center h-9 rounded-md transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.surfaceBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <ChevronFirst className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Lùi một nước"
          title="Lùi 1 nước (Mũi tên Trái)"
          className="flex items-center justify-center h-9 rounded-md transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.surfaceBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Tiến một nước"
          title="Tiến 1 nước (Mũi tên Phải)"
          className="flex items-center justify-center h-9 rounded-md transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.surfaceBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onGoToPly(history.length)}
          disabled={!canRedo}
          aria-label="Tới nước mới nhất"
          title="Tới nước mới nhất (End)"
          className="flex items-center justify-center h-9 rounded-md transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          style={{
            backgroundColor: theme.surfaceBg,
            color: theme.textPrimary,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <ChevronLast className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
