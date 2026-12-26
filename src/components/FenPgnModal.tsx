import React, { useRef, useState } from 'react';
import { Check, Copy, Download, FileCode2, Upload, X } from 'lucide-react';
import type { BoardTheme } from '../themes/boardThemes';

interface FenPgnModalProps {
  theme: BoardTheme;
  currentFen: string;
  currentPgn: string;
  onImportFen: (fen: string) => { ok: boolean; error?: string };
  onImportPgn: (pgn: string) => { ok: boolean; error?: string };
  onClose: () => void;
}

const CLASSIC_GM_SAMPLES: Array<{ label: string; subtitle: string; pgn: string }> = [
  {
    label: 'Kasparov vs Topalov (1999)',
    subtitle: 'Ván bất tử Wijk aan Zee · Phế Xe kinh điển',
    pgn: `[Event "Hoogovens Group A"]
[Site "Wijk aan Zee NED"]
[Date "1999.01.20"]
[White "Garry Kasparov"]
[Black "Veselin Topalov"]
[Result "1-0"]

1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 c6 6. f3 b5 7. Nge2 Nbd7 8. Bh6 Bxh6 9. Qxh6 Bb7 10. a3 e5 11. O-O-O Qe7 12. Kb1 a6 13. Nc1 O-O-O 14. Nb3 exd4 15. Rxd4 c5 16. Rd1 Nb6 17. g3 Kb8 18. Na5 Ba8 19. Bh3 d5 20. Qf4+ Ka7 21. Rhe1 d4 22. Nd5 Nbxd5 23. exd5 Qd6 24. Rxd4 cxd4 25. Re7+ Kb6 26. Qxd4+ Kxa5 27. b4+ Ka4 28. Qc3 Qxd5 29. Ra7 Bb7 30. Rxb7 Qc4 31. Qxf6 Kxa3 32. Qxa6+ Kxb4 33. c3+ Kxc3 34. Qa1+ Kd2 35. Qb2+ Kd1 36. Bf1 Rd2 37. Rd7 Rxd7 38. Bxc4 bxc4 39. Qxh8 Rd3 40. Qa8 c3 41. Qa4+ Ke1 42. f4 f5 43. Kc1 Rd2 44. Qa7 1-0`,
  },
  {
    label: 'Paul Morphy — Opera Game (1858)',
    subtitle: 'Tuyệt phẩm phát triển quân & chiếu hết tại Paris',
    pgn: `[Event "Paris Opera"]
[Site "Paris FRA"]
[Date "1858.10.21"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
];

export const FenPgnModal: React.FC<FenPgnModalProps> = ({
  theme,
  currentFen,
  currentPgn,
  onImportFen,
  onImportPgn,
  onClose,
}) => {
  const [tab, setTab] = useState<'export' | 'import'>('export');
  const [copiedField, setCopiedField] = useState<'fen' | 'pgn' | null>(null);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCopy = async (text: string, field: 'fen' | 'pgn') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    }
  };

  const handleDownloadPgn = () => {
    const blob = new Blob([currentPgn], { type: 'application/x-chess-pgn;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    a.href = url;
    a.download = `grandmaster-chess-${dateTag}.pgn`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSmartImport = (rawInput?: string) => {
    const text = (rawInput ?? importText).trim();
    if (!text) {
      setImportError('Vui lòng dán chuỗi FEN hoặc biên bản PGN.');
      return;
    }

    // Heuristic: single line with 7 slashes is almost certainly a FEN string
    const looksLikeFen = !text.includes('\n') && text.split('/').length === 8 && !text.includes('1.');
    const res = looksLikeFen ? onImportFen(text) : onImportPgn(text);

    if (res.ok) {
      setImportError(null);
      onClose();
      return;
    }

    // Fallback to the opposite parser in case heuristic guessed wrong
    const fallback = looksLikeFen ? onImportPgn(text) : onImportFen(text);
    if (fallback.ok) {
      setImportError(null);
      onClose();
      return;
    }

    setImportError(res.error ?? 'Dữ liệu FEN/PGN không hợp lệ.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportText(content);
      setImportError(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(8, 10, 16, 0.78)', backdropFilter: 'blur(6px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fen-pgn-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl"
        style={{
          backgroundColor: theme.surfaceBg,
          border: `1px solid ${theme.borderStrong}`,
          color: theme.textPrimary,
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: `1px solid ${theme.borderSubtle}` }}
        >
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
            <h2 id="fen-pgn-modal-title" className="font-display text-base font-bold">
              Biên bản chuẩn quốc tế FEN &amp; PGN
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại FEN và PGN"
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
            style={{
              backgroundColor: theme.surfaceElevated,
              color: theme.textSecondary,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Tab Switcher */}
        <div
          className="grid grid-cols-2 p-1.5 gap-1 mx-5 mt-4 rounded-xl"
          style={{
            backgroundColor: theme.surfaceElevated,
            border: `1px solid ${theme.borderSubtle}`,
          }}
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'export'}
            onClick={() => setTab('export')}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: tab === 'export' ? theme.accent : 'transparent',
              color: tab === 'export' ? theme.accentText : theme.textSecondary,
            }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất FEN / PGN</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'import'}
            onClick={() => setTab('import')}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: tab === 'import' ? theme.accent : 'transparent',
              color: tab === 'import' ? theme.accentText : theme.textSecondary,
            }}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Nhập FEN / PGN</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5 space-y-4">
          {tab === 'export' ? (
            <>
              {/* FEN Export */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                    Thế cờ hiện tại (FEN)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(currentFen, 'fen')}
                    className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    style={{
                      backgroundColor: copiedField === 'fen' ? theme.accent : theme.surfaceElevated,
                      color: copiedField === 'fen' ? theme.accentText : theme.textPrimary,
                      border: `1px solid ${copiedField === 'fen' ? theme.accent : theme.borderSubtle}`,
                    }}
                  >
                    {copiedField === 'fen' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Sao chép FEN</span>
                      </>
                    )}
                  </button>
                </div>
                <input
                  type="text"
                  readOnly
                  value={currentFen}
                  aria-label="Chuỗi FEN thế cờ hiện tại"
                  onFocus={(e) => e.currentTarget.select()}
                  className="w-full px-3 py-2 rounded-lg text-xs font-mono-tabular focus:outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                />
              </div>

              {/* PGN Export */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                    Biên bản ván đấu (PGN chuẩn FIDE)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(currentPgn, 'pgn')}
                      className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                      style={{
                        backgroundColor: copiedField === 'pgn' ? theme.accent : theme.surfaceElevated,
                        color: copiedField === 'pgn' ? theme.accentText : theme.textPrimary,
                        border: `1px solid ${copiedField === 'pgn' ? theme.accent : theme.borderSubtle}`,
                      }}
                    >
                      {copiedField === 'pgn' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép PGN</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPgn}
                      className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.accentText,
                      }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải .pgn</span>
                    </button>
                  </div>
                </div>
                <textarea
                  readOnly
                  rows={7}
                  value={currentPgn}
                  aria-label="Biên bản PGN ván đấu hiện tại"
                  onFocus={(e) => e.currentTarget.select()}
                  className="chess-scroll w-full px-3 py-2.5 rounded-lg text-xs font-mono-tabular leading-relaxed resize-none focus:outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                    border: `1px solid ${theme.borderSubtle}`,
                  }}
                />
              </div>
            </>
          ) : (
            <>
              {/* Import Textarea + File Picker */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                    Dán chuỗi FEN hoặc toàn bộ biên bản PGN
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    style={{
                      backgroundColor: theme.surfaceElevated,
                      color: theme.textPrimary,
                      border: `1px solid ${theme.borderSubtle}`,
                    }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Chọn file .pgn</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pgn,.txt,.fen"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                <textarea
                  rows={5}
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    if (importError) setImportError(null);
                  }}
                  placeholder="Ví dụ FEN: 1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1&#10;Hoặc dán PGN: 1. e4 e5 2. Nf3 Nc6 3. Bb5 a6..."
                  aria-label="Nhập chuỗi FEN hoặc biên bản PGN"
                  className="chess-scroll w-full px-3 py-2.5 rounded-lg text-xs font-mono-tabular leading-relaxed resize-none focus:outline-none"
                  style={{
                    backgroundColor: theme.surfaceElevated,
                    color: theme.textPrimary,
                    border: `1px solid ${importError ? '#EF4444' : theme.borderSubtle}`,
                  }}
                />

                {importError && (
                  <p className="text-xs font-medium" style={{ color: '#F87171' }} role="alert">
                    {importError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => handleSmartImport()}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-opacity cursor-pointer"
                  style={{
                    backgroundColor: theme.accent,
                    color: theme.accentText,
                  }}
                >
                  Tải lên bàn cờ &amp; Phân tích
                </button>
              </div>

              {/* 2 One-Click Famous Grandmaster PGN Samples */}
              <div
                className="pt-3 space-y-2"
                style={{ borderTop: `1px solid ${theme.borderSubtle}` }}
              >
                <span className="text-[11px] font-semibold" style={{ color: theme.textMuted }}>
                  Hoặc nạp nhanh ván đấu kinh điển của Đại kiện tướng:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CLASSIC_GM_SAMPLES.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => handleSmartImport(sample.pgn)}
                      className="p-2.5 rounded-lg text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        border: `1px solid ${theme.borderSubtle}`,
                      }}
                    >
                      <div className="text-xs font-semibold truncate" style={{ color: theme.accent }}>
                        {sample.label}
                      </div>
                      <div className="text-[11px] mt-0.5 line-clamp-1" style={{ color: theme.textMuted }}>
                        {sample.subtitle}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
