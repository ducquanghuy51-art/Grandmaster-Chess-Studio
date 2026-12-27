import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import { Play } from 'lucide-react';
import {
  AI_DIFFICULTIES,
  type AIDifficultyId,
  type StudioPreferences,
  type ThemeId,
} from '../types/chess';
import { THEME_LIST, type BoardTheme } from '../themes/boardThemes';
import { ChessPieceSvg } from './ChessPieceSvg';
import type { MatchRecord } from '../engine/matchRecords';

interface TitleScreenProps {
  prefs: StudioPreferences;
  theme: BoardTheme;
  onUpdatePrefs: (patch: Partial<StudioPreferences>) => void;
  onStartGame: () => void;
  onResumeGame?: () => void;
  records: MatchRecord[];
}

const PREVIEW_BOARD: Array<Array<{ type: PieceSymbol; color: Color } | null>> = [
  [
    { type: 'r', color: 'b' },
    null,
    { type: 'b', color: 'b' },
    { type: 'q', color: 'b' },
    { type: 'k', color: 'b' },
    { type: 'b', color: 'b' },
    { type: 'n', color: 'b' },
    { type: 'r', color: 'b' },
  ],
  [
    { type: 'p', color: 'b' },
    { type: 'p', color: 'b' },
    { type: 'p', color: 'b' },
    { type: 'p', color: 'b' },
    null,
    { type: 'p', color: 'b' },
    { type: 'p', color: 'b' },
    { type: 'p', color: 'b' },
  ],
  [null, null, { type: 'n', color: 'b' }, null, null, null, null, null],
  [null, { type: 'b', color: 'w' }, null, null, { type: 'p', color: 'b' }, null, null, null],
  [null, null, null, null, { type: 'p', color: 'w' }, null, null, null],
  [null, null, null, null, null, { type: 'n', color: 'w' }, null, null],
  [
    { type: 'p', color: 'w' },
    { type: 'p', color: 'w' },
    { type: 'p', color: 'w' },
    { type: 'p', color: 'w' },
    null,
    { type: 'p', color: 'w' },
    { type: 'p', color: 'w' },
    { type: 'p', color: 'w' },
  ],
  [
    { type: 'r', color: 'w' },
    { type: 'n', color: 'w' },
    { type: 'b', color: 'w' },
    { type: 'q', color: 'w' },
    { type: 'k', color: 'w' },
    null,
    null,
    { type: 'r', color: 'w' },
  ],
];

const DIFFICULTY_IDS: AIDifficultyId[] = ['beginner', 'club', 'master', 'grandmaster'];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  prefs,
  theme,
  onUpdatePrefs,
  onStartGame,
  onResumeGame,
  records,
}) => {
  return (
    <main
      className="title-screen w-full flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-16 transition-colors duration-300"
      style={{
        backgroundColor: theme.pageBg,
        backgroundImage: theme.pageGradient,
        color: theme.textPrimary,
      }}
    >
      {/* Main Two-Column Asymmetric Centerpiece Showcase */}
      <div className="flex-1 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center py-4">
        {/* Left Region: Bespoke SVG Title Emblem + Quick Match Config + Primary Start CTA */}
        <div className="lg:col-span-6 space-y-7">
          {/* Custom Inline SVG Emblem + Display Title Lockup */}
          <div className="space-y-4">
            <svg
              viewBox="0 0 360 88"
              className="w-full max-w-[340px] h-auto"
              role="img"
              aria-label="Grandmaster Chess Studio"
            >
              {/* Diegetic Crown & Shield Crest */}
              <g transform="translate(2, 6)">
                <path
                  d="M34 4 L62 16 V42 C62 58 49 69 34 75 C19 69 6 58 6 42 V16 L34 4 Z"
                  fill={theme.surfaceElevated}
                  stroke={theme.accent}
                  strokeWidth="2"
                />
                <path
                  d="M34 15 V26 M28.5 20.5 H39.5"
                  stroke={theme.accent}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M21 48 L24 31 L34 38 L44 31 L47 48 Z"
                  fill={theme.accent}
                  opacity="0.92"
                />
                <rect x="20" y="51" width="28" height="4.5" rx="2" fill={theme.accent} />
              </g>
              {/* Title Typography inside lockup */}
              <text
                x="82"
                y="40"
                fill={theme.textPrimary}
                fontFamily="Cinzel, Georgia, serif"
                fontWeight="700"
                fontSize="26"
                letterSpacing="1.6"
              >
                GRANDMASTER
              </text>
              <line
                x1="82"
                y1="50"
                x2="318"
                y2="50"
                stroke={theme.accent}
                strokeWidth="1.2"
                opacity="0.55"
              />
              <text
                x="82"
                y="70"
                fill={theme.accent}
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fontSize="14"
                letterSpacing="4.2"
              >
                CHESS STUDIO
              </text>
            </svg>

            <h1 className="sr-only">Grandmaster Chess Studio</h1>
            <p
              className="text-sm sm:text-base max-w-lg leading-relaxed"
              style={{ color: theme.textSecondary, textWrap: 'balance' }}
            >
              Đấu trường Cờ Vua chuẩn FIDE tích hợp Stockfish 19 WASM (&gt;3000 Elo), nhận diện khai cuộc ECO &amp; tàn cuộc kinh điển, phân tích chiến thuật thời gian thực và xưởng tùy biến bàn cờ toàn phổ màu.
            </p>
          </div>

          {/* Concise Pre-Game Configuration: Board Style First, Mode & Difficulty Below (Zero Layout Jump) */}
          <div className="space-y-4 max-w-lg">
            {/* 1. Instant Theme Preview Switcher (Always Top & Fixed) */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
                Phong cách bàn cờ
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {THEME_LIST.map((t) => {
                  const active = prefs.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onUpdatePrefs({ theme: t.id as ThemeId })}
                      aria-pressed={active}
                      className="flex flex-col gap-1.5 px-2.5 py-2 rounded-lg text-left transition-colors duration-200 cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentSoft : theme.surfaceBg,
                        border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      <div className="flex items-center gap-1" aria-hidden="true">
                        {t.previewSwatches.map((hex, i) => (
                          <span
                            key={i}
                            className="w-3.5 h-3.5 rounded-sm border"
                            style={{
                              backgroundColor: hex,
                              borderColor: theme.borderStrong,
                            }}
                          />
                        ))}
                      </div>
                      <span
                        className="text-[11px] font-semibold truncate"
                        style={{ color: active ? theme.accent : theme.textPrimary }}
                      >
                        {t.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Mode & Side Row (Smooth Crossfade on Secondary Slot) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
                  Chế độ đấu
                </span>
                <div
                  className="grid grid-cols-2 p-1 rounded-lg gap-1"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onUpdatePrefs({ gameMode: 'ai' })}
                    aria-pressed={prefs.gameMode === 'ai'}
                    className="py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer"
                    style={{
                      backgroundColor: prefs.gameMode === 'ai' ? theme.accent : 'transparent',
                      color: prefs.gameMode === 'ai' ? theme.accentText : theme.textSecondary,
                    }}
                  >
                    Đấu AI
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdatePrefs({ gameMode: 'pvp' })}
                    aria-pressed={prefs.gameMode === 'pvp'}
                    className="py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer"
                    style={{
                      backgroundColor: prefs.gameMode === 'pvp' ? theme.accent : 'transparent',
                      color: prefs.gameMode === 'pvp' ? theme.accentText : theme.textSecondary,
                    }}
                  >
                    2 Người
                  </button>
                </div>
              </div>

              {/* Overlapping Fixed-Height Secondary Slot (Zero Jump + Soft Fade) */}
              <div className="grid">
                <div
                  className={`col-start-1 row-start-1 space-y-1.5 transition-all duration-300 ease-out ${
                    prefs.gameMode === 'ai'
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-0.5 pointer-events-none select-none'
                  }`}
                  aria-hidden={prefs.gameMode !== 'ai'}
                >
                  <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
                    Cầm quân
                  </span>
                  <div
                    className="grid grid-cols-2 p-1 rounded-lg gap-1"
                    style={{
                      backgroundColor: theme.surfaceBg,
                      border: `1px solid ${theme.borderSubtle}`,
                    }}
                  >
                    <button
                      type="button"
                      tabIndex={prefs.gameMode === 'ai' ? 0 : -1}
                      onClick={() => onUpdatePrefs({ playerColor: 'w' })}
                      aria-pressed={prefs.playerColor === 'w'}
                      className="py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer"
                      style={{
                        backgroundColor: prefs.playerColor === 'w' ? theme.accent : 'transparent',
                        color: prefs.playerColor === 'w' ? theme.accentText : theme.textSecondary,
                      }}
                    >
                      Trắng
                    </button>
                    <button
                      type="button"
                      tabIndex={prefs.gameMode === 'ai' ? 0 : -1}
                      onClick={() => onUpdatePrefs({ playerColor: 'b' })}
                      aria-pressed={prefs.playerColor === 'b'}
                      className="py-1.5 px-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer"
                      style={{
                        backgroundColor: prefs.playerColor === 'b' ? theme.accent : 'transparent',
                        color: prefs.playerColor === 'b' ? theme.accentText : theme.textSecondary,
                      }}
                    >
                      Đen
                    </button>
                  </div>
                </div>

                <div
                  className={`col-start-1 row-start-1 space-y-1.5 transition-all duration-300 ease-out ${
                    prefs.gameMode === 'pvp'
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 -translate-y-0.5 pointer-events-none select-none'
                  }`}
                  aria-hidden={prefs.gameMode !== 'pvp'}
                >
                  <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
                    Thể thức
                  </span>
                  <div
                    className="h-[38px] px-3 rounded-lg flex items-center text-xs font-medium"
                    style={{
                      backgroundColor: theme.surfaceBg,
                      border: `1px solid ${theme.borderSubtle}`,
                      color: theme.textSecondary,
                    }}
                  >
                    Pass &amp; Play trực tiếp
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Bottom Slot: AI Elo Tier Selector vs 2-Player Info (Overlapping Grid = 0px Jump + Soft 300ms Crossfade) */}
            <div className="grid">
              <div
                className={`col-start-1 row-start-1 space-y-1.5 transition-all duration-300 ease-out ${
                  prefs.gameMode === 'ai'
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-1 pointer-events-none select-none'
                }`}
                aria-hidden={prefs.gameMode !== 'ai'}
              >
                <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
                  Cấp độ Stockfish 19
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DIFFICULTY_IDS.map((id) => {
                    const cfg = AI_DIFFICULTIES[id];
                    const active = prefs.difficulty === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        tabIndex={prefs.gameMode === 'ai' ? 0 : -1}
                        onClick={() => onUpdatePrefs({ difficulty: id })}
                        aria-pressed={active}
                        className="px-2.5 py-2 rounded-lg text-left transition-colors duration-200 cursor-pointer"
                        style={{
                          backgroundColor: active ? theme.accentSoft : theme.surfaceBg,
                          border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                        }}
                      >
                        <div
                          className="text-xs font-semibold whitespace-nowrap"
                          style={{ color: active ? theme.accent : theme.textPrimary }}
                        >
                          {cfg.label}
                        </div>
                        <div className="text-[11px] font-mono-tabular" style={{ color: theme.textMuted }}>
                          {cfg.eloLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`col-start-1 row-start-1 flex flex-col justify-center space-y-1.5 transition-all duration-300 ease-out ${
                  prefs.gameMode === 'pvp'
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 -translate-y-1 pointer-events-none select-none'
                }`}
                aria-hidden={prefs.gameMode !== 'pvp'}
              >
                <span className="text-xs font-medium" style={{ color: theme.textMuted }}>
                  Chế độ đối kháng trực tiếp
                </span>
                <div
                  className="px-3.5 py-2.5 rounded-lg flex items-center text-xs leading-relaxed"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    border: `1px solid ${theme.borderSubtle}`,
                    color: theme.textSecondary,
                  }}
                >
                  Hai người chơi luân phiên đi quân Trắng &amp; Đen trên cùng thiết bị theo luật FIDE, hỗ trợ xoay bàn nhanh (F) và cố vấn Stockfish 19.
                </div>
              </div>
            </div>
          </div>

          {records.length > 0 && (
            <details className="rounded-xl p-3 text-sm max-w-lg"
              style={{ backgroundColor: theme.surfaceBg, border: `1px solid ${theme.borderSubtle}` }}>
              <summary className="cursor-pointer font-semibold" style={{ color: theme.textPrimary }}>
                Kỷ lục · {records.length} ván
              </summary>
              <p className="mt-2" style={{ color: theme.textSecondary }}>
                Đấu AI · {records.filter(r => r.result === 'win').length} thắng ·{' '}
                {records.filter(r => r.result === 'draw' && r.mode === 'ai').length} hòa ·{' '}
                {records.filter(r => r.result === 'loss').length} thua
              </p>
              <ul className="mt-2 space-y-1">
                {records.slice(0, 5).map(r => (
                  <li key={r.id} style={{ color: theme.textMuted }}>
                    {new Date(r.completedAt).toLocaleDateString('vi-VN')} ·{' '}
                    {{ win: 'Thắng', draw: 'Hòa', loss: 'Thua', white: 'Trắng thắng', black: 'Đen thắng' }[r.result]}
                    {' · '}{r.mode === 'ai' ? 'Đấu AI' : 'Hai người'}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {/* Primary Action CTA */}
          <div className="pt-1 flex flex-wrap items-center gap-3">
            {onResumeGame && (
              <button type="button" onClick={onResumeGame}
                className="px-4 py-3 rounded-xl text-sm font-semibold"
                style={{ backgroundColor: theme.surfaceElevated, color: theme.textPrimary,
                  border: `1px solid ${theme.borderStrong}` }}>
                Tiếp tục ván đã lưu
              </button>
            )}
            <button
              type="button"
              data-start="true"
              onClick={onStartGame}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold tracking-wide transition-transform hover:scale-[1.02] active:scale-[0.99] whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
                boxShadow: `0 12px 32px -8px ${theme.accent}`,
              }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Bắt đầu ván đấu</span>
            </button>
          </div>
        </div>

        {/* Right Region: Live Themed Chessboard Showcase Centerpiece (Ruy Lopez Position) */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div
            className="w-full max-w-[440px] aspect-square rounded-2xl p-3 sm:p-4 transition-all duration-300"
            style={{
              backgroundColor: theme.boardFrameBg,
              border: `1.5px solid ${theme.boardFrameBorder}`,
              boxShadow: theme.isDark
                ? '0 28px 70px -18px rgba(0,0,0,0.75)'
                : '0 24px 60px -18px rgba(15,23,42,0.22)',
            }}
            aria-label="Xem trước bàn cờ thế trận Ruy Lopez"
          >
            <div className="w-full h-full grid grid-cols-8 grid-rows-8 rounded-lg overflow-hidden">
              {PREVIEW_BOARD.map((row, rIdx) =>
                row.map((cell, fIdx) => {
                  const isLight = (rIdx + fIdx) % 2 === 0;
                  const isHighlight = (rIdx === 3 && fIdx === 1) || (rIdx === 7 && fIdx === 5);
                  return (
                    <div
                      key={`preview-${rIdx}-${fIdx}`}
                      className="relative flex items-center justify-center"
                      style={{
                        backgroundColor: isLight ? theme.lightSquare : theme.darkSquare,
                        backgroundImage: isLight
                          ? theme.lightSquareTexture
                          : theme.darkSquareTexture,
                      }}
                    >
                      {isHighlight && (
                        <span
                          className="absolute inset-0"
                          style={{ backgroundColor: theme.lastMoveTo }}
                        />
                      )}
                      {cell && (
                        <div className="relative z-10 w-[86%] h-[86%]">
                          <ChessPieceSvg
                            type={cell.type}
                            customColor={
                              cell.color === 'w' ? prefs.pieceColors.white : prefs.pieceColors.black
                            }
                            styleId={prefs.pieceStyle}
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Flat Borderless Control Hint Line in Bottom Safe Margin */}
      <footer className="w-full max-w-6xl mx-auto pt-4 flex flex-wrap items-center justify-between gap-3 text-xs" style={{ color: theme.textMuted }}>
        <span>Enter / Space Bắt đầu · Mũi tên Trái / Phải Du hành lịch sử · F Xoay bàn · M Âm thanh · Esc Tạm dừng</span>
        <span>Chuẩn FIDE · 100% SVG &amp; Web Audio</span>
      </footer>
    </main>
  );
};
