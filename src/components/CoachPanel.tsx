import React, { useMemo, useState } from 'react';
import { BookOpen, Compass, Flag, RefreshCw, Search } from 'lucide-react';
import type { BoardTheme } from '../themes/boardThemes';
import type {
  CoachAnalysis,
  EndgameInfo,
  EndgamePreset,
  EngineSource,
  GamePhase,
  OpeningInfo,
} from '../types/chess';
import { OPENING_CATALOG, type OpeningCatalogEntry } from '../engine/openings';
import { ENDGAME_CATEGORIES, ENDGAME_PRESETS, type EndgameCategory } from '../engine/endgames';

interface CoachPanelProps {
  phase: GamePhase;
  opening: OpeningInfo | null;
  endgame: EndgameInfo | null;
  activeEndgameId: string | null;
  activePresetGoal?: string | null;
  coachMode: boolean;
  coachAnalysis: CoachAnalysis | null;
  analyzing: boolean;
  engineSource: EngineSource;
  theme: BoardTheme;
  onToggleCoach: () => void;
  onRequestHint: () => void;
  onLoadOpening: (entry: OpeningCatalogEntry) => void;
  onStartEndgame: (preset: EndgamePreset) => void;
}

const PHASE_LABELS: Record<GamePhase, string> = {
  opening: 'Khai cuộc',
  middlegame: 'Trung cuộc',
  endgame: 'Tàn cuộc',
};

const ECO_GROUPS = ['Tất cả', 'A', 'B', 'C', 'D', 'E'] as const;

function formatScoreText(analysis: CoachAnalysis | null): string {
  if (!analysis) return 'Cân bằng (0.0)';
  if (analysis.mateIn !== undefined) {
    return analysis.mateIn > 0
      ? `Trắng chiếu hết trong ${analysis.mateIn} nước`
      : `Đen chiếu hết trong ${Math.abs(analysis.mateIn)} nước`;
  }
  const pawns = analysis.evalCp / 100;
  if (Math.abs(pawns) < 0.25) return 'Thế cờ cân bằng (0.0)';
  if (pawns > 0) return `Ưu thế Trắng (+${pawns.toFixed(1)})`;
  return `Ưu thế Đen (${pawns.toFixed(1)})`;
}

export const CoachPanel: React.FC<CoachPanelProps> = ({
  phase,
  opening,
  endgame,
  activeEndgameId,
  activePresetGoal,
  coachMode,
  coachAnalysis,
  analyzing,
  engineSource,
  theme,
  onToggleCoach,
  onRequestHint,
  onLoadOpening,
  onStartEndgame,
}) => {
  const [libraryTab, setLibraryTab] = useState<'live' | 'openings' | 'endgames'>('live');
  const [ecoGroup, setEcoGroup] = useState<(typeof ECO_GROUPS)[number]>('Tất cả');
  const [endgameCat, setEndgameCat] = useState<'Tất cả' | EndgameCategory>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  const isEndgame = phase === 'endgame' && endgame !== null;

  const filteredOpenings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return OPENING_CATALOG.filter((o) => {
      if (ecoGroup !== 'Tất cả' && !o.eco.startsWith(ecoGroup)) return false;
      if (!q) return true;
      return (
        o.eco.toLowerCase().includes(q) ||
        o.name.toLowerCase().includes(q) ||
        o.viName.toLowerCase().includes(q)
      );
    });
  }, [ecoGroup, searchQuery]);

  const filteredEndgames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ENDGAME_PRESETS.filter((e) => {
      if (endgameCat !== 'Tất cả' && e.category !== endgameCat) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.viName.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    });
  }, [endgameCat, searchQuery]);

  return (
    <div className="space-y-3.5">
      {/* 1. Unified Paired Knowledge Hub: Live Phase | 60+ Openings | 42 Endgames */}
      <section
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: theme.surfaceBg,
          border: `1px solid ${theme.borderSubtle}`,
        }}
        aria-label="Thư viện Khai cuộc ECO và Tàn cuộc FIDE"
      >
        {/* Paired 3-Tab Header */}
        <div
          className="grid grid-cols-3 p-1.5 gap-1"
          style={{
            backgroundColor: theme.surfaceElevated,
            borderBottom: `1px solid ${theme.borderSubtle}`,
          }}
          role="tablist"
          aria-label="Chuyển đổi Trực tiếp, Khai cuộc và Tàn cuộc"
        >
          <button
            type="button"
            role="tab"
            aria-selected={libraryTab === 'live'}
            onClick={() => setLibraryTab('live')}
            className="py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: libraryTab === 'live' ? theme.surfaceBg : 'transparent',
              color: libraryTab === 'live' ? theme.textPrimary : theme.textMuted,
              border: libraryTab === 'live' ? `1px solid ${theme.borderSubtle}` : '1px solid transparent',
            }}
          >
            Trực tiếp
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={libraryTab === 'openings'}
            onClick={() => {
              setLibraryTab('openings');
              setSearchQuery('');
            }}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: libraryTab === 'openings' ? theme.surfaceBg : 'transparent',
              color: libraryTab === 'openings' ? theme.textPrimary : theme.textMuted,
              border:
                libraryTab === 'openings' ? `1px solid ${theme.borderSubtle}` : '1px solid transparent',
            }}
          >
            <BookOpen className="w-3 h-3 shrink-0" />
            <span>Khai cuộc ({OPENING_CATALOG.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={libraryTab === 'endgames'}
            onClick={() => {
              setLibraryTab('endgames');
              setSearchQuery('');
            }}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: libraryTab === 'endgames' ? theme.surfaceBg : 'transparent',
              color: libraryTab === 'endgames' ? theme.textPrimary : theme.textMuted,
              border:
                libraryTab === 'endgames' ? `1px solid ${theme.borderSubtle}` : '1px solid transparent',
            }}
          >
            <Flag className="w-3 h-3 shrink-0" />
            <span>Tàn cuộc ({ENDGAME_PRESETS.length})</span>
          </button>
        </div>

        {/* Paired Tab Content */}
        <div className="p-3.5">
          {libraryTab === 'live' && (
            <div className="space-y-2">
              <div
                className="flex items-center justify-between gap-2 text-[11px]"
                style={{ color: theme.textMuted }}
              >
                <span className="flex items-center gap-1.5 font-medium">
                  {isEndgame ? (
                    <Flag className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  ) : (
                    <BookOpen className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  )}
                  <span>
                    {isEndgame
                      ? 'Nhận diện Tàn cuộc FIDE'
                      : phase === 'middlegame'
                        ? 'Giai đoạn Trung cuộc'
                        : 'Nhận diện Khai cuộc ECO'}
                  </span>
                </span>
                <span className="font-mono-tabular font-semibold" style={{ color: theme.accent }}>
                  {isEndgame
                    ? endgame.code
                    : opening
                      ? `${opening.eco} · ${PHASE_LABELS[phase]}`
                      : PHASE_LABELS[phase]}
                </span>
              </div>

              {isEndgame ? (
                <div className="space-y-1">
                  <p className="text-sm font-semibold leading-snug" style={{ color: theme.textPrimary }}>
                    {endgame.viName}
                  </p>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>
                    {endgame.name}
                  </p>
                  <p className="text-[11px] leading-relaxed" style={{ color: theme.textMuted }}>
                    {activePresetGoal ? activePresetGoal : endgame.principle}
                  </p>
                  <p className="text-[11px] leading-relaxed font-medium" style={{ color: theme.accent }}>
                    Nguyên tắc: {endgame.keyTip}
                  </p>
                </div>
              ) : opening ? (
                <div>
                  <p className="text-sm font-semibold leading-snug" style={{ color: theme.textPrimary }}>
                    {opening.name}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: theme.textSecondary }}>
                    {opening.viName}
                  </p>
                  <p className="text-[11px] mt-1 leading-relaxed" style={{ color: theme.textMuted }}>
                    {opening.description}
                  </p>
                </div>
              ) : (
                <p className="text-xs leading-relaxed" style={{ color: theme.textMuted }}>
                  Tự động nhận diện 60+ khai cuộc chuẩn ECO và 18 nhóm tàn cuộc FIDE. Chuyển sang tab Khai cuộc hoặc Tàn cuộc ngay bên trên để chọn thế cờ luyện tập.
                </p>
              )}
            </div>
          )}

          {libraryTab === 'openings' && (
            <div className="space-y-2.5">
              {/* Search + ECO Group Filter */}
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: theme.textMuted }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm Sicilian, Ruy Lopez, C60..."
                  aria-label="Tìm kiếm khai cuộc ECO"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg focus:outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                />
              </div>

              <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="Lọc nhóm mã ECO">
                {ECO_GROUPS.map((grp) => {
                  const active = ecoGroup === grp;
                  return (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setEcoGroup(grp)}
                      aria-pressed={active}
                      className="px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accent : theme.surfaceElevated,
                        color: active ? theme.accentText : theme.textSecondary,
                      }}
                    >
                      {grp === 'Tất cả' ? 'Tất cả' : `Nhóm ${grp}`}
                    </button>
                  );
                })}
              </div>

              <div className="chess-scroll max-h-[210px] overflow-y-auto space-y-1.5 pr-1">
                {filteredOpenings.map((entry) => {
                  const isCurrent = opening?.eco === entry.eco && opening?.name === entry.name;
                  return (
                    <button
                      key={`${entry.eco}-${entry.name}`}
                      type="button"
                      onClick={() => {
                        onLoadOpening(entry);
                        setLibraryTab('live');
                      }}
                      className="w-full p-2.5 rounded-lg text-left transition-colors space-y-0.5 cursor-pointer"
                      style={{
                        backgroundColor: isCurrent ? theme.accentSoft : theme.surfaceElevated,
                        border: `1px solid ${isCurrent ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-semibold truncate"
                          style={{ color: isCurrent ? theme.accent : theme.textPrimary }}
                        >
                          {entry.name}
                        </span>
                        <span className="text-[10px] font-mono-tabular shrink-0" style={{ color: theme.accent }}>
                          {entry.eco}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate" style={{ color: theme.textSecondary }}>
                          {entry.viName}
                        </span>
                        <span className="font-mono-tabular text-[10px] shrink-0" style={{ color: theme.textMuted }}>
                          {entry.moves.slice(0, 4).join(' ')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {libraryTab === 'endgames' && (
            <div className="space-y-2.5">
              {/* Search + Category Filter */}
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: theme.textMuted }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm Lucena, Philidor, Đối Vua..."
                  aria-label="Tìm kiếm thế cờ tàn cuộc"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg focus:outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                />
              </div>

              <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="Lọc nhóm tàn cuộc">
                {(['Tất cả', ...ENDGAME_CATEGORIES] as const).map((cat) => {
                  const active = endgameCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setEndgameCat(cat)}
                      aria-pressed={active}
                      className="px-2 py-1 rounded-md text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accent : theme.surfaceElevated,
                        color: active ? theme.accentText : theme.textSecondary,
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="chess-scroll max-h-[210px] overflow-y-auto space-y-1.5 pr-1">
                {filteredEndgames.map((preset) => {
                  const isCurrent = activeEndgameId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onStartEndgame(preset);
                        setLibraryTab('live');
                      }}
                      className="w-full p-2.5 rounded-lg text-left transition-colors space-y-0.5 cursor-pointer"
                      style={{
                        backgroundColor: isCurrent ? theme.accentSoft : theme.surfaceElevated,
                        border: `1px solid ${isCurrent ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-semibold truncate"
                          style={{ color: isCurrent ? theme.accent : theme.textPrimary }}
                        >
                          {preset.viName}
                        </span>
                        <span className="text-[10px] whitespace-nowrap shrink-0" style={{ color: theme.textMuted }}>
                          {preset.category}
                        </span>
                      </div>
                      <p className="text-[11px] line-clamp-2 leading-snug" style={{ color: theme.textSecondary }}>
                        {preset.goal}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Sleek Zero-Jump Stockfish 19 Coach Analysis Card */}
      <section
        className="rounded-xl p-3.5 space-y-2.5"
        style={{
          backgroundColor: theme.surfaceBg,
          border: `1px solid ${theme.borderSubtle}`,
        }}
        aria-label="Phân tích chiến thuật Stockfish 19"
      >
        {/* Ultra-Clean Header with Sleek Sliding Switch (Zero Width Jump) */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Compass className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accent }} />
            <h2 className="text-xs font-semibold truncate" style={{ color: theme.textPrimary }}>
              Gợi ý Stockfish 19
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRequestHint}
              aria-label="Phân tích lại nước đi tốt nhất"
              title="Phân tích lại nước đi tốt nhất"
              className={`flex items-center justify-center w-6 h-6 rounded-md transition-opacity cursor-pointer ${
                coachMode ? 'opacity-85 hover:opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              style={{
                backgroundColor: theme.surfaceElevated,
                color: theme.accent,
                border: `1px solid ${theme.borderSubtle}`,
              }}
            >
              <RefreshCw className={`w-3 h-3 ${analyzing ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={coachMode}
              aria-label={coachMode ? 'Tắt gợi ý chiến thuật' : 'Bật gợi ý chiến thuật'}
              onClick={onToggleCoach}
              className="relative inline-flex items-center w-9 h-5 rounded-full transition-colors duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
              style={{
                backgroundColor: coachMode ? theme.accent : theme.surfaceElevated,
                border: `1px solid ${coachMode ? theme.accent : theme.borderStrong}`,
              }}
            >
              <span
                className="w-3.5 h-3.5 rounded-full transition-transform duration-200"
                style={{
                  backgroundColor: coachMode ? theme.accentText : theme.textMuted,
                  transform: coachMode ? 'translateX(17px)' : 'translateX(2px)',
                }}
              />
            </button>
          </div>
        </div>

        {/* Fixed-Height Analysis Footprint: ZERO Vertical Layout Jump when Toggling */}
        <div
          className="rounded-lg p-3 h-[96px] flex flex-col justify-between transition-opacity duration-200"
          style={{
            backgroundColor: theme.surfaceElevated,
            border: `1px solid ${theme.borderSubtle}`,
          }}
        >
          {coachMode ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono-tabular font-semibold truncate" style={{ color: theme.textPrimary }}>
                  {analyzing ? 'Stockfish đang tính toán...' : formatScoreText(coachAnalysis)}
                </span>
                {coachAnalysis?.bestMove && !analyzing && (
                  <span
                    className="font-mono-tabular font-bold whitespace-nowrap shrink-0"
                    style={{ color: theme.coachArrowColor }}
                  >
                    Đề xuất: {coachAnalysis.bestMove.san}
                  </span>
                )}
              </div>

              <div className="min-h-[34px]">
                {coachAnalysis?.motif && !analyzing ? (
                  <p className="text-[11px] leading-snug line-clamp-2" style={{ color: theme.textSecondary }}>
                    <span className="font-semibold" style={{ color: theme.accent }}>
                      {coachAnalysis.motif.titleVi} ({coachAnalysis.motif.titleEn}):
                    </span>{' '}
                    {coachAnalysis.motif.explanation}
                  </p>
                ) : (
                  <p className="text-[11px]" style={{ color: theme.textMuted }}>
                    Đang quét chiến thuật Ghim, Chĩa đôi, Xiên và nước đi tối ưu...
                  </p>
                )}
              </div>

              <p className="text-[10px] font-mono-tabular" style={{ color: theme.textMuted }}>
                {!analyzing && coachAnalysis && coachAnalysis.depth > 0
                  ? `${engineSource === 'stockfish-19-wasm' ? 'Stockfish 19 NNUE' : 'Engine cục bộ'} · Độ sâu ${coachAnalysis.depth} ply`
                  : 'Stockfish 19 NNUE · Sẵn sàng'}
              </p>
            </>
          ) : (
            <div className="h-full flex flex-col justify-center">
              <p className="text-xs font-medium" style={{ color: theme.textSecondary }}>
                Chế độ gợi ý đang tắt
              </p>
              <p className="text-[11px] mt-1 leading-snug" style={{ color: theme.textMuted }}>
                Gạt công tắc phía trên để hiện thanh ưu thế, mũi tên nước đi tốt nhất và phân tích đòn chiến thuật.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
