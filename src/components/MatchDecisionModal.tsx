import React, { useEffect, useRef } from 'react';
import { Flag, Handshake } from 'lucide-react';
import type { BoardTheme } from '../themes/boardThemes';

export function MatchDecisionModal({ kind, theme, onCancel, onConfirm }: {
  kind: 'draw' | 'resign'; theme: BoardTheme; onCancel: () => void; onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    return () => { if (el.open) el.close(); };
  }, []);
  const draw = kind === 'draw';
  return <dialog ref={dialog} className="match-decision" aria-labelledby="decision-title"
    onCancel={e => { e.preventDefault(); onCancel(); }}
    style={{ background:theme.surfaceBg, color:theme.textPrimary, borderColor:theme.borderStrong }}>
    <div className="decision-icon" style={{ color:theme.accent, background:theme.accentSoft }}>{draw ? <Handshake/> : <Flag/>}</div>
    <h2 id="decision-title">{draw ? 'Đồng ý hòa cờ?' : 'Xác nhận nhận thua?'}</h2>
    <p style={{ color:theme.textSecondary }}>{draw
      ? 'Ván đấu sẽ kết thúc với kết quả hòa. Khi đấu AI, đề nghị hòa được chấp nhận ngay.'
      : 'Ván đấu sẽ kết thúc và bên còn lại được tính thắng.'}</p>
    <div className="decision-actions">
      <button type="button" autoFocus onClick={onCancel} style={{ borderColor:theme.borderSubtle }}>Quay lại</button>
      <button type="button" onClick={onConfirm} style={{ background:theme.accent, color:theme.accentText }}>{draw ? 'Xác nhận hòa' : 'Nhận thua'}</button>
    </div>
  </dialog>;
}
