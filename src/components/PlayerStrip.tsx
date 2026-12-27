import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import type { BoardTheme } from '../themes/boardThemes';
import type { PieceStyleId } from '../types/chess';
import { formatClockMs, formatElapsedMs } from '../engine/clockUtils';
import { ChessPieceSvg } from './ChessPieceSvg';
import { StudioPlayerBar, studioTimeState } from './StudioUI';
import { studioColors } from '../studioColors';

interface PlayerStripProps {
  name: string; subtitle: string; color: Color; pieceColor: string; capturedColor: string;
  capturedPieces: PieceSymbol[]; materialAdvantage: number; pieceStyle: PieceStyleId;
  isActiveTurn: boolean; isThinking?: boolean; lastMoveThinkMs?: number; elapsedMs: number; status?: string; extra?: React.ReactNode; clockMs?: number | null; clockIncrementSec?: number; theme: BoardTheme;
}
export function PlayerStrip({ name, subtitle, color, pieceColor, capturedColor, capturedPieces, materialAdvantage,
  pieceStyle, isActiveTurn, isThinking, lastMoveThinkMs, elapsedMs, status, extra, clockMs = null, clockIncrementSec, theme }: PlayerStripProps) {
  const clock = clockMs === null ? formatElapsedMs(elapsedMs) : formatClockMs(clockMs);
  return <StudioPlayerBar colors={studioColors(theme)} name={name} subtitle={subtitle} active={isActiveTurn} thinking={isThinking}
    testId={'player-bar-' + color} clock={clock} increment={clockMs === null ? 0 : clockIncrementSec}
    timeState={studioTimeState(clockMs)} clockKind={clockMs === null ? 'elapsed' : undefined} status={status} extra={extra}
    clockLabel={(clockMs === null ? 'Thời gian đã dùng ' : 'Đồng hồ ') + (color === 'w' ? 'Trắng' : 'Đen') + ': ' + clock}
    badge={<div className="su-chess-badge"><ChessPieceSvg type="k" customColor={pieceColor} styleId={pieceStyle}/></div>}
    details={capturedPieces.length ? <>
      {capturedPieces.map((p, i) => <span className="su-captured-piece" key={i}><ChessPieceSvg type={p} customColor={capturedColor} styleId={pieceStyle}/></span>)}
      {materialAdvantage > 0 && <b>+{materialAdvantage}</b>}
    </> : <span>{clockMs === null && lastMoveThinkMs && lastMoveThinkMs > 0 ? 'Nước trước ' + (lastMoveThinkMs / 1000).toFixed(1) + 's' : color === 'w' ? 'Quân Tiên' : 'Quân Hậu'}</span>}/>;
}
