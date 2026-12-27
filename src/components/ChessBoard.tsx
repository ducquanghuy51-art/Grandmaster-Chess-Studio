import React, { useMemo, useState } from 'react';
import type { Color, Move, PieceSymbol, Square } from 'chess.js';
import type {
  BoardPiece,
  CheckInfo,
  CoachAnalysis,
  MoveRecord,
  PieceColorConfig,
  PieceStyleId,
} from '../types/chess';
import type { BoardTheme } from '../themes/boardThemes';
import { ChessPieceSvg } from './ChessPieceSvg';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

const PIECE_VI: Record<PieceSymbol, string> = {
  k: 'Vua',
  q: 'Hậu',
  r: 'Xe',
  b: 'Tượng',
  n: 'Mã',
  p: 'Tốt',
};

interface ChessBoardProps {
  pieces: BoardPiece[];
  turn: Color;
  flipped: boolean;
  theme: BoardTheme;
  pieceStyle: PieceStyleId;
  pieceColors: PieceColorConfig;
  selectedSquare: Square | null;
  legalMoves: Move[];
  lastMove: MoveRecord | null;
  checkInfo: CheckInfo;
  showCheckRay: boolean;
  showCoordinates: boolean;
  coachMode: boolean;
  coachAnalysis: CoachAnalysis | null;
  pendingPromotion: { from: Square; to: Square; color: Color } | null;
  disabled: boolean;
  onSquareClick: (square: Square) => void;
  onPieceDrop: (from: Square, to: Square) => void;
  onSelectPromotion: (piece: PieceSymbol) => void;
  onCancelPromotion: () => void;
}

function squareToBoardCoords(sq: Square, flipped: boolean): { col: number; row: number } {
  const fileIdx = FILES.indexOf(sq[0] as (typeof FILES)[number]);
  const rankIdx = 8 - parseInt(sq[1], 10); // 0 = rank 8, 7 = rank 1
  return {
    col: flipped ? 7 - fileIdx : fileIdx,
    row: flipped ? 7 - rankIdx : rankIdx,
  };
}

function squareCenterSvg(sq: Square, flipped: boolean): { x: number; y: number } {
  const { col, row } = squareToBoardCoords(sq, flipped);
  return {
    x: col * 100 + 50,
    y: row * 100 + 50,
  };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  pieces,
  flipped,
  theme,
  pieceStyle,
  pieceColors,
  selectedSquare,
  legalMoves,
  lastMove,
  checkInfo,
  showCheckRay,
  showCoordinates,
  coachMode,
  coachAnalysis,
  pendingPromotion,
  disabled,
  onSquareClick,
  onPieceDrop,
  onSelectPromotion,
  onCancelPromotion,
}) => {
  const [dragFrom, setDragFrom] = useState<Square | null>(null);
  const [dragOver, setDragOver] = useState<Square | null>(null);

  const pieceMap = useMemo(() => {
    const map = new Map<Square, BoardPiece>();
    for (const p of pieces) {
      map.set(p.square, p);
    }
    return map;
  }, [pieces]);

  const legalMoveMap = useMemo(() => {
    const map = new Map<Square, Move>();
    for (const m of legalMoves) {
      map.set(m.to, m);
    }
    return map;
  }, [legalMoves]);

  const displayRanks = flipped ? [...RANKS].reverse() : [...RANKS];
  const displayFiles = flipped ? [...FILES].reverse() : [...FILES];

  const renderArrow = (
    fromSq: Square,
    toSq: Square,
    color: string,
    key: string,
    dashed = false,
    opacity = 0.82
  ) => {
    const start = squareCenterSvg(fromSq, flipped);
    const end = squareCenterSvg(toSq, flipped);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return null;
    const ux = dx / dist;
    const uy = dy / dist;
    // Start slightly outside piece center and stop cleanly before target piece head
    const sx = start.x + ux * 24;
    const sy = start.y + uy * 24;
    const tipInset = dashed ? 22 : 14;
    const ex = end.x - ux * (tipInset + 18);
    const ey = end.y - uy * (tipInset + 18);

    const headLen = 24;
    const headWidth = 17;
    const tipX = end.x - ux * tipInset;
    const tipY = end.y - uy * tipInset;
    const leftX = tipX - ux * headLen - uy * headWidth;
    const leftY = tipY - uy * headLen + ux * headWidth;
    const rightX = tipX - ux * headLen + uy * headWidth;
    const rightY = tipY - uy * headLen - ux * headWidth;

    return (
      <g key={key} opacity={opacity}>
        <line
          x1={sx}
          y1={sy}
          x2={ex}
          y2={ey}
          stroke={color}
          strokeWidth={dashed ? 11 : 13}
          strokeLinecap="round"
          strokeDasharray={dashed ? '14 10' : undefined}
          className={dashed ? 'animate-ray-flow' : undefined}
        />
        <polygon points={`${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`} fill={color} />
      </g>
    );
  };

  return (
    <div
      className="relative aspect-square w-full select-none rounded-xl p-2 sm:p-3 transition-colors duration-200"
      style={{
        backgroundColor: theme.boardFrameBg,
        border: `1.5px solid ${theme.boardFrameBorder}`,
        boxShadow: theme.isDark
          ? '0 20px 50px -15px rgba(0, 0, 0, 0.7)'
          : '0 18px 42px -18px rgba(30, 41, 59, 0.25)',
      }}
      onContextMenu={(event) => event.preventDefault()}
      data-testid="chess-board"
    >
      {/* Floating Check Banner anchored above top rim so all 64 squares stay 100% unobstructed */}
      {checkInfo.inCheck && (
        <div
          key={`check-banner-${lastMove?.ply ?? 0}`}
          className="animate-check-banner pointer-events-none absolute -top-4 left-1/2 z-30 flex items-center gap-2 px-4 py-1 rounded-lg"
          style={{
            backgroundColor: 'rgba(185, 28, 28, 0.96)',
            border: '1px solid rgba(254, 202, 202, 0.72)',
            boxShadow: '0 8px 24px rgba(185, 28, 28, 0.55)',
            color: '#FEF2F2',
          }}
          role="status"
          aria-live="assertive"
        >
          <span className="font-display text-xs sm:text-sm font-bold tracking-wider whitespace-nowrap">
            CHIẾU TƯỚNG!
          </span>
          <span className="text-[11px] opacity-90 font-semibold whitespace-nowrap">CHECK!</span>
        </div>
      )}

      {/* 8x8 Board Grid */}
      <div
        className="relative w-full h-full grid grid-cols-8 grid-rows-8 rounded-lg overflow-hidden"
        style={{
          boxShadow: `inset 0 0 0 1px ${theme.borderStrong}`,
        }}
      >
        {displayRanks.map((rank, rIdx) =>
          displayFiles.map((file, fIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileOriginal = FILES.indexOf(file);
            const rankOriginal = parseInt(rank, 10);
            const isLight = (fileOriginal + rankOriginal) % 2 === 1;
            const piece = pieceMap.get(sq);
            const isSelected = selectedSquare === sq;
            const legalMove = legalMoveMap.get(sq);
            const isLastFrom = lastMove?.from === sq;
            const isLastTo = lastMove?.to === sq;
            const isCheckedKing = checkInfo.inCheck && checkInfo.kingSquare === sq;
            const isDragTarget = dragOver === sq;

            const squareLabel = piece
              ? `Ô ${sq} - ${PIECE_VI[piece.type]} ${piece.color === 'w' ? 'Trắng' : 'Đen'}`
              : `Ô ${sq} - Trống`;

            return (
              <button
                key={sq}
                type="button"
                data-square={sq}
                aria-label={squareLabel}
                onClick={() => {
                  if (!disabled) onSquareClick(sq);
                }}
                onDragOver={(e) => {
                  if (disabled) return;
                  e.preventDefault();
                  if (dragOver !== sq) setDragOver(sq);
                }}
                onDragLeave={() => {
                  if (dragOver === sq) setDragOver(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(null);
                  const fromSq = (e.dataTransfer.getData('text/plain') as Square) || dragFrom;
                  setDragFrom(null);
                  if (!disabled && fromSq && fromSq !== sq) {
                    onPieceDrop(fromSq, sq);
                  }
                }}
                className="relative flex items-center justify-center p-0 m-0 border-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-400 cursor-pointer transition-colors duration-150"
                style={{
                  backgroundColor: isLight ? theme.lightSquare : theme.darkSquare,
                  backgroundImage: isLight ? theme.lightSquareTexture : theme.darkSquareTexture,
                }}
              >
                {/* Last move subtle tint */}
                {(isLastFrom || isLastTo) && (
                  <span
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: isLastTo ? theme.lastMoveTo : theme.lastMoveFrom,
                    }}
                  />
                )}

                {/* Selected square tint */}
                {isSelected && (
                  <span
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundColor: theme.selectedSquare }}
                  />
                )}

                {/* Drag hover ring */}
                {isDragTarget && (
                  <span
                    className="pointer-events-none absolute inset-0.5 rounded-sm"
                    style={{ border: `2px solid ${theme.accent}` }}
                  />
                )}

                {/* Checked King pulsing red radial glow halo */}
                {isCheckedKing && (
                  <span
                    className="animate-check-pulse pointer-events-none absolute inset-0 z-10"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(239,68,68,0.68) 0%, rgba(220,38,38,0.34) 62%, rgba(185,28,28,0) 100%)',
                    }}
                  />
                )}

                {/* Capture impact burst on latest capture target */}
                {isLastTo && lastMove?.captured && (
                  <span
                    key={`cap-${lastMove.ply}`}
                    className="animate-capture-flash pointer-events-none absolute inset-2 rounded-full border-2 z-10"
                    style={{ borderColor: theme.accent }}
                  />
                )}

                {/* Legal move dot or capture ring */}
                {legalMove && !piece && (
                  <span
                    className="pointer-events-none z-20 w-[28%] h-[28%] rounded-full"
                    style={{ backgroundColor: theme.legalDot }}
                  />
                )}
                {legalMove && piece && (
                  <span
                    className="pointer-events-none absolute inset-[6%] z-20 rounded-full border-[3.5px]"
                    style={{ borderColor: theme.legalCaptureRing }}
                  />
                )}

                {/* Piece SVG */}
                {piece && (
                  <div
                    draggable={!disabled && !window.matchMedia('(pointer: coarse)').matches}
                    onDragStart={(e) => {
                      if (disabled) return;
                      setDragFrom(sq);
                      e.dataTransfer.setData('text/plain', sq);
                      e.dataTransfer.effectAllowed = 'move';
                      onSquareClick(sq);
                    }}
                    onDragEnd={() => {
                      setDragFrom(null);
                      setDragOver(null);
                    }}
                    key={isCheckedKing ? `king-chk-${lastMove?.ply ?? 0}` : `${piece.color}-${piece.type}-${sq}`}
                    className={`relative z-20 w-[86%] h-[86%] transition-transform duration-150 ease-out hover:scale-[1.06] ${
                      isSelected ? 'scale-[1.08]' : ''
                    } ${isCheckedKing ? 'animate-king-shake' : ''}`}
                  >
                    <ChessPieceSvg
                      type={piece.type}
                      customColor={piece.color === 'w' ? pieceColors.white : pieceColors.black}
                      styleId={pieceStyle}
                    />
                  </div>
                )}

                {/* Coordinates (Ranks on left edge, Files on bottom edge) */}
                {showCoordinates && fIdx === 0 && (
                  <span
                    className="pointer-events-none absolute top-0.5 left-1 text-[10px] sm:text-[11px] font-semibold font-mono-tabular leading-none z-10 opacity-80"
                    style={{ color: isLight ? theme.coordOnLight : theme.coordOnDark }}
                  >
                    {rank}
                  </span>
                )}
                {showCoordinates && rIdx === 7 && (
                  <span
                    className="pointer-events-none absolute bottom-0.5 right-1 text-[10px] sm:text-[11px] font-semibold font-mono-tabular leading-none z-10 opacity-80"
                    style={{ color: isLight ? theme.coordOnLight : theme.coordOnDark }}
                  >
                    {file}
                  </span>
                )}
              </button>
            );
          })
        )}

        {/* Vector Overlay for Check Rays & Coach Mode Best-Move Arrow */}
        <svg
          viewBox="0 0 800 800"
          className="pointer-events-none absolute inset-0 w-full h-full z-25"
          aria-hidden="true"
        >
          {/* Check Ray Arrow(s) from attacker(s) to checked King */}
          {showCheckRay &&
            checkInfo.inCheck &&
            checkInfo.kingSquare &&
            checkInfo.attackerSquares.map((attackerSq) =>
              renderArrow(
                attackerSq,
                checkInfo.kingSquare!,
                'rgba(239, 68, 68, 0.78)',
                `check-ray-${attackerSq}`,
                true,
                0.85
              )
            )}

          {/* Coach Mode Best Move Arrow */}
          {coachMode &&
            coachAnalysis?.bestMove &&
            renderArrow(
              coachAnalysis.bestMove.from,
              coachAnalysis.bestMove.to,
              theme.coachArrowColor,
              `coach-arrow-${coachAnalysis.bestMove.from}-${coachAnalysis.bestMove.to}`,
              false,
              0.78
            )}
        </svg>

        {/* Pawn Promotion Picker Modal */}
        {pendingPromotion && (
          <div
            className="absolute inset-0 z-40 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(10, 12, 18, 0.72)' }}
            role="dialog"
            aria-modal="true"
            aria-label="Chọn quân phong cấp"
          >
            <div
              className="w-full max-w-xs rounded-xl p-4 space-y-3 text-center"
              style={{
                backgroundColor: theme.surfaceBg,
                border: `1px solid ${theme.borderStrong}`,
                boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
              }}
            >
              <h3 className="font-display text-sm font-bold" style={{ color: theme.textPrimary }}>
                Chọn Quân Phong Cấp
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((pType) => (
                  <button
                    key={pType}
                    type="button"
                    onClick={() => onSelectPromotion(pType)}
                    aria-label={`Phong cấp thành ${PIECE_VI[pType]}`}
                    className="flex flex-col items-center gap-1 p-2 rounded-lg transition-transform hover:scale-105 cursor-pointer"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      border: `1px solid ${theme.borderSubtle}`,
                    }}
                  >
                    <div className="w-11 h-11">
                      <ChessPieceSvg
                        type={pType}
                        customColor={
                          pendingPromotion.color === 'w' ? pieceColors.white : pieceColors.black
                        }
                        styleId={pieceStyle}
                      />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: theme.textSecondary }}>
                      {PIECE_VI[pType]}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onCancelPromotion}
                className="text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
                style={{ color: theme.textMuted }}
              >
                Hủy nước đi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
