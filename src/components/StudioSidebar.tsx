import React, { useState } from 'react';
import type { Color } from 'chess.js';
import {
  Clock,
  Palette,
  RefreshCw,
  RotateCw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AI_DIFFICULTIES,
  TIME_CONTROLS,
  TIME_CONTROL_LIST,
  type AIDifficultyId,
  type GameMode,
  type PieceStyleId,
  type StudioPreferences,
  type ThemeId,
  type TimeControlId,
} from '../types/chess';
import { THEME_LIST, type BoardTheme } from '../themes/boardThemes';
import { LUXURY_COLOR_DUOS, normalizeHex } from '../utils/colorContrast';
import { ChessPieceSvg, PIECE_STYLE_OPTIONS } from './ChessPieceSvg';
import { ColorWheelPicker } from './ColorWheelPicker';

interface StudioSidebarProps {
  prefs: StudioPreferences;
  theme: BoardTheme;
  onUpdatePrefs: (patch: Partial<StudioPreferences>) => void;
  onSetPieceColor: (side: 'white' | 'black', hex: string) => void;
  onResetColors: () => void;
  onNewGame: (opts?: {
    mode?: GameMode;
    difficulty?: AIDifficultyId;
    playerColor?: Color;
    timeControl?: TimeControlId;
  }) => void;
  onFlipBoard: () => void;
}

const DIFFICULTY_ORDER: AIDifficultyId[] = ['beginner', 'club', 'master', 'grandmaster'];

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  prefs,
  theme,
  onUpdatePrefs,
  onSetPieceColor,
  onResetColors,
  onNewGame,
  onFlipBoard,
}) => {
  const [activeTab, setActiveTab] = useState<'match' | 'appearance'>('match');

  return (
    <aside
      className="flex flex-col rounded-xl overflow-hidden"
      style={{
        backgroundColor: theme.surfaceBg,
        border: `1px solid ${theme.borderSubtle}`,
      }}
      aria-label="Bảng điều khiển và tùy biến"
    >
      {/* Clean 2-Tab Switch: Match Controls vs Appearance Studio */}
      <div
        className="grid grid-cols-2 p-1.5 gap-1"
        style={{
          backgroundColor: theme.surfaceElevated,
          borderBottom: `1px solid ${theme.borderSubtle}`,
        }}
        role="tablist"
        aria-label="Chế độ bảng điều khiển"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'match'}
          onClick={() => setActiveTab('match')}
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          style={{
            backgroundColor: activeTab === 'match' ? theme.surfaceBg : 'transparent',
            color: activeTab === 'match' ? theme.textPrimary : theme.textMuted,
            border: activeTab === 'match' ? `1px solid ${theme.borderSubtle}` : '1px solid transparent',
          }}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
          <span>Trận đấu</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'appearance'}
          onClick={() => setActiveTab('appearance')}
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          style={{
            backgroundColor: activeTab === 'appearance' ? theme.surfaceBg : 'transparent',
            color: activeTab === 'appearance' ? theme.textPrimary : theme.textMuted,
            border:
              activeTab === 'appearance' ? `1px solid ${theme.borderSubtle}` : '1px solid transparent',
          }}
        >
          <Palette className="w-3.5 h-3.5 shrink-0" />
          <span>Giao diện &amp; Màu</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-4 space-y-4 overflow-y-auto chess-scroll">
        {activeTab === 'match' ? (
          <>
            {/* 1. Shared: Game Mode Selector (Fixed Top Position) */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                Chế độ chơi
              </h3>
              <div
                className="grid grid-cols-2 gap-1.5 p-1 rounded-lg"
                style={{ backgroundColor: theme.surfaceElevated }}
              >
                <button
                  type="button"
                  onClick={() => onNewGame({ mode: 'ai' })}
                  aria-pressed={prefs.gameMode === 'ai'}
                  className="py-2 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: prefs.gameMode === 'ai' ? theme.accent : 'transparent',
                    color: prefs.gameMode === 'ai' ? theme.accentText : theme.textSecondary,
                  }}
                >
                  Đấu với AI
                </button>
                <button
                  type="button"
                  onClick={() => onNewGame({ mode: 'pvp' })}
                  aria-pressed={prefs.gameMode === 'pvp'}
                  className="py-2 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: prefs.gameMode === 'pvp' ? theme.accent : 'transparent',
                    color: prefs.gameMode === 'pvp' ? theme.accentText : theme.textSecondary,
                  }}
                >
                  2 Người chơi
                </button>
              </div>
            </div>

            {/* 2. Shared: Primary Match Actions (Always Locked at Same Y Position) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onNewGame()}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                }}
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>Ván mới</span>
              </button>

              <button
                type="button"
                onClick={onFlipBoard}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  color: theme.textPrimary,
                  border: `1px solid ${theme.borderSubtle}`,
                }}
              >
                <RotateCw className="w-3.5 h-3.5 shrink-0" />
                <span>Xoay bàn</span>
              </button>
            </div>

            {/* 2b. Shared: FIDE Tournament Time Control (Blitz / Rapid / Bullet / Unlimited) */}
            <div
              className="pt-3.5 space-y-2"
              style={{ borderTop: `1px solid ${theme.borderSubtle}` }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accent }} />
                  <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                    Đồng hồ thi đấu
                  </h3>
                </div>
                <span className="text-[11px] font-mono-tabular" style={{ color: theme.accent }}>
                  {TIME_CONTROLS[prefs.timeControl]?.label ?? 'Không giới hạn'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Chọn chuẩn thời gian thi đấu FIDE">
                {TIME_CONTROL_LIST.map((tc) => {
                  const active = prefs.timeControl === tc.id;
                  return (
                    <button
                      key={tc.id}
                      type="button"
                      onClick={() => onNewGame({ timeControl: tc.id })}
                      aria-pressed={active}
                      title={tc.label}
                      className="flex flex-col items-center justify-center py-1.5 px-1.5 rounded-lg transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentSoft : theme.surfaceElevated,
                        border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      <span
                        className="text-xs font-mono-tabular font-bold leading-tight whitespace-nowrap"
                        style={{ color: active ? theme.accent : theme.textPrimary }}
                      >
                        {tc.shortLabel}
                      </span>
                      <span
                        className="text-[10px] leading-tight whitespace-nowrap"
                        style={{ color: theme.textMuted }}
                      >
                        {tc.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Shared: Audio Controls (Always Locked at Same Y Position) */}
            <div
              className="pt-3.5 space-y-2.5"
              style={{ borderTop: `1px solid ${theme.borderSubtle}` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                  Âm thanh Web Audio
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.soundEnabled}
                  aria-label={prefs.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
                  onClick={() => onUpdatePrefs({ soundEnabled: !prefs.soundEnabled })}
                  className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  style={{ color: prefs.soundEnabled ? theme.accent : theme.textMuted }}
                >
                  {prefs.soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span
                    className="relative inline-flex items-center w-9 h-5 rounded-full transition-colors duration-200"
                    style={{
                      backgroundColor: prefs.soundEnabled ? theme.accent : theme.surfaceElevated,
                      border: `1px solid ${prefs.soundEnabled ? theme.accent : theme.borderStrong}`,
                    }}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full transition-transform duration-200"
                      style={{
                        backgroundColor: prefs.soundEnabled ? theme.accentText : theme.textMuted,
                        transform: prefs.soundEnabled ? 'translateX(17px)' : 'translateX(2px)',
                      }}
                    />
                  </span>
                </button>
              </div>

              <div className={`space-y-1 transition-opacity duration-150 ${prefs.soundEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                <div className="flex items-center justify-between text-[11px]" style={{ color: theme.textMuted }}>
                  <span>Âm lượng</span>
                  <span className="font-mono-tabular">{Math.round(prefs.soundVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  disabled={!prefs.soundEnabled}
                  value={Math.round(prefs.soundVolume * 100)}
                  aria-label="Chỉnh âm lượng"
                  onChange={(e) => onUpdatePrefs({ soundVolume: Number(e.target.value) / 100 })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            {/* 4. Shared: Board Display Options (Always Locked at Same Y Position) */}
            <div
              className="pt-3.5 space-y-2"
              style={{ borderTop: `1px solid ${theme.borderSubtle}` }}
            >
              <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                <span style={{ color: theme.textSecondary }}>Tia chiếu tướng (Check Ray)</span>
                <input
                  type="checkbox"
                  checked={prefs.showCheckRay}
                  onChange={(e) => onUpdatePrefs({ showCheckRay: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs cursor-pointer">
                <span style={{ color: theme.textSecondary }}>Hiển thị tọa độ (a-h, 1-8)</span>
                <input
                  type="checkbox"
                  checked={prefs.showCoordinates}
                  onChange={(e) => onUpdatePrefs({ showCoordinates: e.target.checked })}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>
            </div>

            {/* 5. AI-Only Settings Placed Strictly AT THE BOTTOM with Gentle Crossfade (Zero Height Snap) */}
            <div
              className="pt-3.5 grid"
              style={{ borderTop: `1px solid ${theme.borderSubtle}` }}
            >
              <div
                className={`col-start-1 row-start-1 space-y-3 transition-all duration-300 ease-out ${
                  prefs.gameMode === 'ai'
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-1 pointer-events-none select-none'
                }`}
                aria-hidden={prefs.gameMode !== 'ai'}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                      Trình độ Stockfish 19
                    </h3>
                    <span className="text-[11px] font-mono-tabular" style={{ color: theme.accent }}>
                      {AI_DIFFICULTIES[prefs.difficulty].eloLabel}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {DIFFICULTY_ORDER.map((diffId) => {
                      const cfg = AI_DIFFICULTIES[diffId];
                      const active = prefs.difficulty === diffId;
                      return (
                        <button
                          key={diffId}
                          type="button"
                          tabIndex={prefs.gameMode === 'ai' ? 0 : -1}
                          onClick={() => onUpdatePrefs({ difficulty: diffId })}
                          aria-pressed={active}
                          className="flex flex-col items-start px-3 py-2 rounded-lg text-left transition-colors cursor-pointer"
                          style={{
                            backgroundColor: active ? theme.accentSoft : theme.surfaceElevated,
                            border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                          }}
                        >
                          <span
                            className="text-xs font-semibold whitespace-nowrap"
                            style={{ color: active ? theme.accent : theme.textPrimary }}
                          >
                            {cfg.label}
                          </span>
                          <span
                            className="text-[11px] font-mono-tabular"
                            style={{ color: theme.textMuted }}
                          >
                            {cfg.eloLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                    Chọn phe của bạn
                  </h3>
                  <div
                    className="grid grid-cols-2 gap-1.5 p-1 rounded-lg"
                    style={{ backgroundColor: theme.surfaceElevated }}
                  >
                    <button
                      type="button"
                      tabIndex={prefs.gameMode === 'ai' ? 0 : -1}
                      onClick={() => onNewGame({ playerColor: 'w' })}
                      aria-pressed={prefs.playerColor === 'w'}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: prefs.playerColor === 'w' ? theme.accent : 'transparent',
                        color: prefs.playerColor === 'w' ? theme.accentText : theme.textSecondary,
                      }}
                    >
                      <span
                        className="w-3 h-3 rounded-full border"
                        style={{
                          backgroundColor: prefs.pieceColors.white,
                          borderColor: theme.borderStrong,
                        }}
                      />
                      <span>Quân Trắng</span>
                    </button>
                    <button
                      type="button"
                      tabIndex={prefs.gameMode === 'ai' ? 0 : -1}
                      onClick={() => onNewGame({ playerColor: 'b' })}
                      aria-pressed={prefs.playerColor === 'b'}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: prefs.playerColor === 'b' ? theme.accent : 'transparent',
                        color: prefs.playerColor === 'b' ? theme.accentText : theme.textSecondary,
                      }}
                    >
                      <span
                        className="w-3 h-3 rounded-full border"
                        style={{
                          backgroundColor: prefs.pieceColors.black,
                          borderColor: theme.borderStrong,
                        }}
                      />
                      <span>Quân Đen</span>
                    </button>
                  </div>
                </div>
              </div>

              <div
                className={`col-start-1 row-start-1 flex flex-col justify-start transition-all duration-300 ease-out ${
                  prefs.gameMode === 'pvp'
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 -translate-y-1 pointer-events-none select-none'
                }`}
                aria-hidden={prefs.gameMode !== 'pvp'}
              >
                <div
                  className="p-3 rounded-lg space-y-1.5"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                >
                  <p className="text-xs font-semibold" style={{ color: theme.textPrimary }}>
                    Chế độ 2 Người chơi (Pass &amp; Play)
                  </p>
                  <p className="text-[11px] leading-relaxed" style={{ color: theme.textMuted }}>
                    Hai người chơi luân phiên đi quân Trắng và Đen trên cùng thiết bị theo chuẩn FIDE. Bấm phím F để xoay nhanh góc nhìn bàn cờ.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* 4 Studio Themes Switcher */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                Chủ đề bàn cờ
              </h3>
              <div className="grid grid-cols-1 gap-1.5">
                {THEME_LIST.map((t) => {
                  const active = prefs.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onUpdatePrefs({ theme: t.id as ThemeId })}
                      aria-pressed={active}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentSoft : theme.surfaceElevated,
                        border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      <div className="min-w-0">
                        <div
                          className="text-xs font-semibold truncate"
                          style={{ color: active ? theme.accent : theme.textPrimary }}
                        >
                          {t.name}
                        </div>
                        <div className="text-[11px] truncate" style={{ color: theme.textMuted }}>
                          {t.viName}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                        {t.previewSwatches.map((hex, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-sm border"
                            style={{
                              backgroundColor: hex,
                              borderColor: theme.borderStrong,
                            }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Sculpted SVG Piece Sets */}
            <div
              className="pt-4 space-y-2"
              style={{ borderTop: `1px solid ${theme.borderSubtle}` }}
            >
              <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                Nghệ thuật điêu khắc quân cờ
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {PIECE_STYLE_OPTIONS.map((opt) => {
                  const active = prefs.pieceStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdatePrefs({ pieceStyle: opt.id as PieceStyleId })}
                      aria-pressed={active}
                      title={opt.description}
                      className="flex flex-col items-center gap-1 p-2 rounded-lg transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentSoft : theme.surfaceElevated,
                        border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      <div className="w-9 h-9">
                        <ChessPieceSvg
                          type="n"
                          customColor={prefs.pieceColors.white}
                          styleId={opt.id}
                        />
                      </div>
                      <span
                        className="text-[11px] font-semibold text-center leading-tight whitespace-nowrap"
                        style={{ color: active ? theme.accent : theme.textPrimary }}
                      >
                        {opt.id === 'staunton'
                          ? 'Staunton'
                          : opt.id === 'modern-flat'
                            ? 'Art Deco'
                            : 'Baroque'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Luxury Curated Duos & Full-Spectrum Custom Color Studio */}
            <div
              className="pt-4 space-y-3.5"
              style={{ borderTop: `1px solid ${theme.borderSubtle}` }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                  Bộ phối màu quý phái
                </h3>
                <button
                  type="button"
                  onClick={onResetColors}
                  className="text-[11px] font-medium underline cursor-pointer"
                  style={{ color: theme.textMuted }}
                >
                  Mặc định
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Bộ phối màu quân cờ tuyển chọn">
                {LUXURY_COLOR_DUOS.map((duo) => {
                  const active =
                    normalizeHex(prefs.pieceColors.white) === normalizeHex(duo.white) &&
                    normalizeHex(prefs.pieceColors.black) === normalizeHex(duo.black);
                  return (
                    <button
                      key={duo.id}
                      type="button"
                      onClick={() =>
                        onUpdatePrefs({
                          pieceColors: { white: duo.white, black: duo.black },
                        })
                      }
                      aria-pressed={active}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentSoft : theme.surfaceElevated,
                        border: `1px solid ${active ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      <span className="flex items-center shrink-0" aria-hidden="true">
                        <span
                          className="w-3.5 h-3.5 rounded-full border"
                          style={{
                            backgroundColor: duo.white,
                            borderColor: theme.borderStrong,
                          }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border -ml-1.5"
                          style={{
                            backgroundColor: duo.black,
                            borderColor: theme.borderStrong,
                          }}
                        />
                      </span>
                      <span
                        className="text-[10.5px] font-medium truncate"
                        style={{ color: active ? theme.accent : theme.textPrimary }}
                      >
                        {duo.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ borderTop: `1px solid ${theme.borderSubtle}` }} className="pt-3">
                <ColorWheelPicker
                  label="Quân Trắng"
                  color={prefs.pieceColors.white}
                  onChange={(hex) => onSetPieceColor('white', hex)}
                  theme={theme}
                  side="white"
                />
              </div>

              <div style={{ borderTop: `1px solid ${theme.borderSubtle}` }} className="pt-3">
                <ColorWheelPicker
                  label="Quân Đen"
                  color={prefs.pieceColors.black}
                  onChange={(hex) => onSetPieceColor('black', hex)}
                  theme={theme}
                  side="black"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
