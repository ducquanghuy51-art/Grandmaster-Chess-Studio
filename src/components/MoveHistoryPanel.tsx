import React from 'react';
import type { BoardTheme } from '../themes/boardThemes';
import type { MoveRecord } from '../types/chess';
import { StudioHistory } from './StudioHistory';

interface MoveHistoryPanelProps {
  history: MoveRecord[]; currentPly: number; canUndo: boolean; canRedo: boolean; isViewingHistory: boolean;
  theme: BoardTheme; onGoToPly: (ply: number) => void; onUndo: () => void; onRedo: () => void;
  onSmartUndo: () => void; onOpenFenPgn: () => void; isAiMode: boolean;
}
export function MoveHistoryPanel({ history, currentPly, canUndo, canRedo, onGoToPly, onUndo, onRedo,
  onSmartUndo, onOpenFenPgn, isAiMode }: MoveHistoryPanelProps) {
  return <StudioHistory moves={history.map(m => ({ ply: m.ply, label: m.san, durationMs: m.thinkTimeMs }))}
    current={currentPly} sides={['Quân Trắng', 'Quân Đen']} canBack={canUndo} canForward={canRedo}
    onJump={onGoToPly} onBack={onUndo} onForward={onRedo} onUndoTurn={isAiMode ? onSmartUndo : undefined} onFile={onOpenFenPgn}/>;
}
