import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CURATED_PIECE_SWATCHES,
  hexToHsl,
  hslToHex,
  normalizeHex,
} from '../utils/colorContrast';
import type { BoardTheme } from '../themes/boardThemes';

interface ColorWheelPickerProps {
  label: string;
  color: string;
  onChange: (hex: string) => void;
  theme: BoardTheme;
  side: 'white' | 'black';
}

const WHEEL_SIZE = 148;
const WHEEL_RADIUS = WHEEL_SIZE / 2;

const SWATCH_GROUPS = [
  { key: 'noble-light', label: 'Sắc sáng quý tộc' },
  { key: 'gemstone', label: 'Đá quý & kim loại cổ' },
  { key: 'precious-dark', label: 'Gỗ quý & hắc diện' },
] as const;

export const ColorWheelPicker: React.FC<ColorWheelPickerProps> = ({
  label,
  color,
  onChange,
  theme,
  side,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);
  const hsl = hexToHsl(color);
  const [hexDraft, setHexDraft] = useState(normalizeHex(color));
  const [showWheel, setShowWheel] = useState(false);

  const activeSwatchName = useMemo(() => {
    const norm = normalizeHex(color);
    return CURATED_PIECE_SWATCHES.find((sw) => normalizeHex(sw.hex) === norm)?.name ?? norm;
  }, [color]);

  useEffect(() => {
    setHexDraft(normalizeHex(color));
  }, [color]);

  // Render full-spectrum HSL wheel onto canvas when wheel is expanded
  useEffect(() => {
    if (!showWheel) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(WHEEL_SIZE, WHEEL_SIZE);
    const data = img.data;
    const lightness = Math.max(18, Math.min(84, hsl.l));

    for (let y = 0; y < WHEEL_SIZE; y++) {
      for (let x = 0; x < WHEEL_SIZE; x++) {
        const dx = x - WHEEL_RADIUS;
        const dy = y - WHEEL_RADIUS;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * WHEEL_SIZE + x) * 4;

        if (dist <= WHEEL_RADIUS - 1) {
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          const hue = (angle + 360) % 360;
          const sat = Math.min(100, (dist / (WHEEL_RADIUS - 1)) * 100);
          const hex = hslToHex({ h: hue, s: sat, l: lightness });
          data[idx] = parseInt(hex.slice(1, 3), 16);
          data[idx + 1] = parseInt(hex.slice(3, 5), 16);
          data[idx + 2] = parseInt(hex.slice(5, 7), 16);
          data[idx + 3] = 255;
        } else {
          data[idx + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [showWheel, hsl.l]);

  const pickFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * WHEEL_SIZE;
    const y = ((clientY - rect.top) / rect.height) * WHEEL_SIZE;
    const dx = x - WHEEL_RADIUS;
    const dy = y - WHEEL_RADIUS;
    const dist = Math.min(WHEEL_RADIUS - 1, Math.sqrt(dx * dx + dy * dy));
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const hue = (angle + 360) % 360;
    const sat = Math.round((dist / (WHEEL_RADIUS - 1)) * 100);
    const lightness = Math.max(12, Math.min(90, hsl.l));
    onChange(hslToHex({ h: hue, s: sat, l: lightness }));
  };

  // Marker position on the wheel
  const angleRad = (hsl.h * Math.PI) / 180;
  const markerDist = (hsl.s / 100) * (WHEEL_RADIUS - 4);
  const markerX = WHEEL_RADIUS + Math.cos(angleRad) * markerDist;
  const markerY = WHEEL_RADIUS + Math.sin(angleRad) * markerDist;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-4 h-4 rounded-full shrink-0 border"
            style={{
              backgroundColor: color,
              backgroundImage:
                'linear-gradient(140deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.22) 100%)',
              borderColor: theme.borderStrong,
            }}
            aria-hidden="true"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-xs font-semibold truncate" style={{ color: theme.textPrimary }}>
              {label}
            </div>
            <div className="text-[10px] truncate" style={{ color: theme.textMuted }}>
              {activeSwatchName}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowWheel((v) => !v)}
          aria-expanded={showWheel}
          aria-label={`Mở bánh xe màu toàn phổ cho ${label}`}
          className="text-[11px] font-medium px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: showWheel ? theme.accent : theme.surfaceElevated,
            color: showWheel ? theme.accentText : theme.textSecondary,
            border: `1px solid ${showWheel ? theme.accent : theme.borderSubtle}`,
          }}
        >
          {showWheel ? 'Đóng phổ' : 'Phổ HSL'}
        </button>
      </div>

      {/* 18 Curated Luxury Swatches in 3 Aristocratic Material Families */}
      <div className="space-y-2" role="group" aria-label={`Bảng màu quý phái ${label}`}>
        {SWATCH_GROUPS.map((group) => {
          const items = CURATED_PIECE_SWATCHES.filter((sw) => sw.family === group.key);
          return (
            <div key={`${side}-${group.key}`} className="space-y-1">
              <div className="text-[10px] font-medium" style={{ color: theme.textMuted }}>
                {group.label}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {items.map((sw) => {
                  const isActive = normalizeHex(color) === normalizeHex(sw.hex);
                  return (
                    <button
                      key={`${side}-${sw.id}`}
                      type="button"
                      onClick={() => onChange(sw.hex)}
                      title={`${sw.name} (${sw.hex})`}
                      aria-label={`Chọn màu ${sw.name} cho ${label}`}
                      aria-pressed={isActive}
                      className="h-6 w-full rounded-md transition-transform duration-150 hover:scale-105 focus-visible:outline-2 cursor-pointer"
                      style={{
                        backgroundColor: sw.hex,
                        backgroundImage:
                          'linear-gradient(145deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 52%, rgba(0,0,0,0.2) 100%)',
                        border: isActive
                          ? `2px solid ${theme.accent}`
                          : `1px solid ${theme.borderStrong}`,
                        boxShadow: isActive ? `0 0 0 2px ${theme.accentSoft}` : undefined,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Smoothly Expanding Full-Spectrum HSL Color Wheel + Lightness Slider + Hex Input */}
      <div
        className={`grid transition-all duration-300 ease-out ${
          showWheel ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          {showWheel && (
            <div
              className="mt-1 p-3 rounded-lg space-y-3"
              style={{
                backgroundColor: theme.surfaceElevated,
                border: `1px solid ${theme.borderSubtle}`,
              }}
            >
              <div className="flex flex-col items-center gap-2.5">
                <div className="relative" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
                  <canvas
                    ref={canvasRef}
                    width={WHEEL_SIZE}
                    height={WHEEL_SIZE}
                    className="rounded-full cursor-crosshair block touch-none"
                    style={{ boxShadow: `0 0 0 1px ${theme.borderStrong}` }}
                    onPointerDown={(e) => {
                      draggingRef.current = true;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      pickFromPointer(e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (draggingRef.current) {
                        pickFromPointer(e.clientX, e.clientY);
                      }
                    }}
                    onPointerUp={() => {
                      draggingRef.current = false;
                    }}
                  />
                  <span
                    className="pointer-events-none absolute w-3.5 h-3.5 rounded-full -translate-x-1/2 -translate-y-1/2 border-2 border-white"
                    style={{
                      left: markerX,
                      top: markerY,
                      backgroundColor: color,
                      boxShadow: '0 0 0 1.5px rgba(0,0,0,0.65)',
                    }}
                  />
                </div>

                {/* Lightness Slider */}
                <div className="w-full space-y-1">
                  <div className="flex items-center justify-between text-[11px]" style={{ color: theme.textMuted }}>
                    <span>Độ sáng (Lightness)</span>
                    <span className="font-mono-tabular">{hsl.l}%</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={96}
                    value={hsl.l}
                    aria-label={`Độ sáng màu ${label}`}
                    onChange={(e) => {
                      const nextL = Number(e.target.value);
                      onChange(hslToHex({ h: hsl.h, s: hsl.s, l: nextL }));
                    }}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Direct Hex + Native Color Input */}
                <div className="w-full flex items-center gap-2">
                  <label className="sr-only" htmlFor={`native-color-${side}`}>
                    Chọn mã màu trực tiếp cho {label}
                  </label>
                  <input
                    id={`native-color-${side}`}
                    type="color"
                    value={normalizeHex(color)}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
                  />
                  <input
                    type="text"
                    value={hexDraft}
                    aria-label={`Mã màu HEX cho ${label}`}
                    onChange={(e) => {
                      const v = e.target.value;
                      setHexDraft(v);
                      if (/^#?[0-9a-fA-F]{6}$/.test(v.trim())) {
                        onChange(normalizeHex(v));
                      }
                    }}
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono-tabular rounded-md focus:outline-none"
                    style={{
                      backgroundColor: theme.surfaceBg,
                      color: theme.textPrimary,
                      border: `1px solid ${theme.borderSubtle}`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
