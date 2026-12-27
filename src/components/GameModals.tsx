import React from 'react';
import { Home, RefreshCw, Trophy, Eye } from 'lucide-react';
import type { BoardTheme } from '../themes/boardThemes';
import type { GameEndInfo, OpeningInfo } from '../types/chess';

interface GameOverModalProps {
  theme: BoardTheme;
  gameEnd: GameEndInfo;
  moveCount: number;
  opening: OpeningInfo | null;
  onPlayAgain: () => void;
  onReviewBoard: () => void;
  onBackToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  theme,
  gameEnd,
  moveCount,
  opening,
  onPlayAgain,
  onReviewBoard,
  onBackToTitle,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(8, 10, 15, 0.8)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 space-y-5 text-center"
        style={{
          backgroundColor: theme.surfaceBg,
          border: `1.5px solid ${theme.borderStrong}`,
          boxShadow: '0 28px 70px rgba(0,0,0,0.72)',
        }}
      >
        <div
          className="mx-auto w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: theme.accentSoft,
            border: `1px solid ${theme.accent}`,
            color: theme.accent,
          }}
        >
          <Trophy className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h2
            id="gameover-modal-title"
            className="font-display text-2xl font-bold"
            style={{ color: theme.textPrimary }}
          >
            {gameEnd.headline}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: theme.textSecondary }}>
            {gameEnd.subtitle}
          </p>
        </div>

        {/* Clean Summary Metrics */}
        <div
          className="grid grid-cols-2 gap-3 p-3.5 rounded-xl text-left"
          style={{
            backgroundColor: theme.surfaceElevated,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <div>
            <div className="text-[11px]" style={{ color: theme.textMuted }}>
              Tổng số nước
            </div>
            <div className="text-base font-bold font-mono-tabular" style={{ color: theme.textPrimary }}>
              {Math.ceil(moveCount / 2)} lượt ({moveCount} nước)
            </div>
          </div>
          <div>
            <div className="text-[11px]" style={{ color: theme.textMuted }}>
              Khai cuộc
            </div>
            <div className="text-sm font-semibold truncate" style={{ color: theme.textPrimary }}>
              {opening ? `${opening.eco} · ${opening.name}` : 'Tự do'}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Chơi ván mới</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onReviewBoard}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: theme.surfaceElevated,
                color: theme.textPrimary,
                border: `1px solid ${theme.borderSubtle}`,
              }}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Xem lại bàn cờ</span>
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: theme.surfaceElevated,
                color: theme.textSecondary,
                border: `1px solid ${theme.borderSubtle}`,
              }}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Màn hình chính</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
