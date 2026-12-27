import { StudioSetup, StudioStartActions, StudioRecordSummary } from './StudioUI';
import { studioColors } from '../studioColors';
import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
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

          <StudioSetup<ThemeId, Color, AIDifficultyId> colors={studioColors(theme)}
            themes={THEME_LIST.map(t => ({ id: t.id as ThemeId, label: t.name, swatches: t.previewSwatches }))}
            themeId={prefs.theme} onTheme={id => onUpdatePrefs({ theme: id })}
            mode={prefs.gameMode} onMode={gameMode => onUpdatePrefs({ gameMode })}
            sides={[{ id: 'w', label: 'Trắng' }, { id: 'b', label: 'Đen' }]}
            side={prefs.playerColor} onSide={playerColor => onUpdatePrefs({ playerColor })}
            difficulties={DIFFICULTY_IDS.map(id => ({ id, label: AI_DIFFICULTIES[id].label, detail: AI_DIFFICULTIES[id].eloLabel }))}
            difficulty={prefs.difficulty} onDifficulty={difficulty => onUpdatePrefs({ difficulty })} />
          <StudioRecordSummary colors={studioColors(theme)}
            wins={records.filter(r => r.mode === 'ai' && r.result === 'win').length}
            draws={records.filter(r => r.mode === 'ai' && r.result === 'draw').length}
            losses={records.filter(r => r.mode === 'ai' && r.result === 'loss').length}
            entries={records.slice(0, 5).map(r => ({ id: r.id,
              label: new Date(r.completedAt).toLocaleDateString('vi-VN'),
              detail: ({ win: 'Thắng', draw: 'Hòa', loss: 'Thua', white: 'Trắng thắng', black: 'Đen thắng' }[r.result]) + ' · ' + (r.mode === 'ai' ? 'Đấu AI' : 'Hai người') }))}
          />
          <StudioStartActions colors={studioColors(theme)} onResume={onResumeGame} onNew={onStartGame} />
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
