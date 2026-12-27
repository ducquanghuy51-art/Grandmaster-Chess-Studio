import type { BoardTheme } from './themes/boardThemes';
import type { StudioColors } from './components/StudioUI';
export function studioColors(t: BoardTheme): StudioColors {
  return { surface:t.surfaceBg, elevated:t.surfaceElevated, border:t.borderSubtle, accent:t.accent,
    accentSoft:t.accentSoft, ink:t.accentText, text:t.textPrimary, secondary:t.textSecondary, muted:t.textMuted };
}
