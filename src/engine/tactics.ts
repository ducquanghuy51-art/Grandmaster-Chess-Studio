import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import type { CheckInfo, TacticalMotif } from '../types/chess';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PIECE_VI_NAMES: Record<PieceSymbol, string> = {
  p: 'Tốt',
  n: 'Mã',
  b: 'Tượng',
  r: 'Xe',
  q: 'Hậu',
  k: 'Vua',
};

const CENTER_SQUARES = new Set<string>(['d4', 'e4', 'd5', 'e5']);
const EXTENDED_CENTER = new Set<string>(['c4', 'f4', 'c5', 'f5', 'c3', 'd3', 'e3', 'f3', 'c6', 'd6', 'e6', 'f6']);

const FILES = 'abcdefgh';

function squareToCoords(sq: Square): [number, number] {
  return [FILES.indexOf(sq[0]), parseInt(sq[1], 10) - 1];
}

function coordsToSquare(file: number, rank: number): Square | null {
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
  return `${FILES[file]}${rank + 1}` as Square;
}

/**
 * Finds the checked King's square and every enemy piece currently delivering check.
 * Used both for the glowing Check Ray SVG overlay and tactical analysis.
 */
export function getCheckInfo(chess: Chess): CheckInfo {
  if (!chess.inCheck()) {
    return {
      inCheck: false,
      kingSquare: null,
      attackerSquares: [],
      checkedColor: null,
    };
  }

  const checkedColor = chess.turn();
  const attackerColor: Color = checkedColor === 'w' ? 'b' : 'w';
  const board = chess.board();
  let kingSquare: Square | null = null;

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const cell = board[r][f];
      if (cell && cell.type === 'k' && cell.color === checkedColor) {
        kingSquare = cell.square;
        break;
      }
    }
    if (kingSquare) break;
  }

  if (!kingSquare) {
    return { inCheck: true, kingSquare: null, attackerSquares: [], checkedColor };
  }

  const [kf, kr] = squareToCoords(kingSquare);
  const attackers: Square[] = [];

  // 1. Check knight attackers
  const knightOffsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [df, dr] of knightOffsets) {
    const sq = coordsToSquare(kf + df, kr + dr);
    if (!sq) continue;
    const p = chess.get(sq);
    if (p && p.color === attackerColor && p.type === 'n') {
      attackers.push(sq);
    }
  }

  // 2. Check pawn attackers
  const pawnDir = attackerColor === 'w' ? -1 : 1; // White pawn sits below king (kr - 1)
  for (const df of [-1, 1]) {
    const sq = coordsToSquare(kf + df, kr + pawnDir);
    if (!sq) continue;
    const p = chess.get(sq);
    if (p && p.color === attackerColor && p.type === 'p') {
      attackers.push(sq);
    }
  }

  // 3. Check sliding attackers (rook/queen orthogonal, bishop/queen diagonal)
  const orthoDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [df, dr] of orthoDirs) {
    for (let step = 1; step < 8; step++) {
      const sq = coordsToSquare(kf + df * step, kr + dr * step);
      if (!sq) break;
      const p = chess.get(sq);
      if (!p) continue;
      if (p.color === attackerColor && (p.type === 'r' || p.type === 'q')) {
        attackers.push(sq);
      }
      break;
    }
  }

  const diagDirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const [df, dr] of diagDirs) {
    for (let step = 1; step < 8; step++) {
      const sq = coordsToSquare(kf + df * step, kr + dr * step);
      if (!sq) break;
      const p = chess.get(sq);
      if (!p) continue;
      if (p.color === attackerColor && (p.type === 'b' || p.type === 'q')) {
        attackers.push(sq);
      }
      break;
    }
  }

  return {
    inCheck: true,
    kingSquare,
    attackerSquares: attackers,
    checkedColor,
  };
}

/**
 * Returns all enemy squares directly attacked by the piece at `square`.
 */
function getAttackedEnemyPieces(
  chess: Chess,
  square: Square,
  moverColor: Color
): Array<{ square: Square; type: PieceSymbol; value: number }> {
  const piece = chess.get(square);
  if (!piece || piece.color !== moverColor) return [];
  const enemyColor: Color = moverColor === 'w' ? 'b' : 'w';
  const [f, r] = squareToCoords(square);
  const targets: Array<{ square: Square; type: PieceSymbol; value: number }> = [];

  const checkTarget = (sq: Square | null) => {
    if (!sq) return false;
    const p = chess.get(sq);
    if (!p) return false;
    if (p.color === enemyColor) {
      targets.push({ square: sq, type: p.type, value: PIECE_VALUES[p.type] });
    }
    return true; // occupied
  };

  if (piece.type === 'n') {
    for (const [df, dr] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      checkTarget(coordsToSquare(f + df, r + dr));
    }
  } else if (piece.type === 'p') {
    const dir = moverColor === 'w' ? 1 : -1;
    checkTarget(coordsToSquare(f - 1, r + dir));
    checkTarget(coordsToSquare(f + 1, r + dir));
  } else if (piece.type === 'k') {
    for (let df = -1; df <= 1; df++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (df !== 0 || dr !== 0) checkTarget(coordsToSquare(f + df, r + dr));
      }
    }
  } else {
    const dirs: Array<[number, number]> = [];
    if (piece.type === 'r' || piece.type === 'q') {
      dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    }
    if (piece.type === 'b' || piece.type === 'q') {
      dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    }
    for (const [df, dr] of dirs) {
      for (let step = 1; step < 8; step++) {
        const sq = coordsToSquare(f + df * step, r + dr * step);
        if (!sq) break;
        if (checkTarget(sq)) break;
      }
    }
  }

  return targets;
}

/**
 * Checks if a sliding piece on `square` pins or skewers an enemy piece against a piece behind it.
 */
function detectPinOrSkewer(
  chess: Chess,
  square: Square,
  moverColor: Color
): { kind: 'pin' | 'skewer'; front: PieceSymbol; back: PieceSymbol; frontSq: Square; backSq: Square } | null {
  const piece = chess.get(square);
  if (!piece || (piece.type !== 'b' && piece.type !== 'r' && piece.type !== 'q')) return null;

  const enemyColor: Color = moverColor === 'w' ? 'b' : 'w';
  const [f, r] = squareToCoords(square);
  const dirs: Array<[number, number]> = [];
  if (piece.type === 'r' || piece.type === 'q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
  if (piece.type === 'b' || piece.type === 'q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);

  for (const [df, dr] of dirs) {
    let firstEnemy: { sq: Square; type: PieceSymbol } | null = null;
    for (let step = 1; step < 8; step++) {
      const sq = coordsToSquare(f + df * step, r + dr * step);
      if (!sq) break;
      const p = chess.get(sq);
      if (!p) continue;
      if (p.color === moverColor) break;

      if (!firstEnemy) {
        firstEnemy = { sq, type: p.type };
      } else {
        const frontVal = PIECE_VALUES[firstEnemy.type];
        const backVal = PIECE_VALUES[p.type];
        // Pin: front piece is worth less than back piece (e.g., Knight pinned to King/Queen)
        if (backVal > frontVal && backVal >= 500) {
          return {
            kind: 'pin',
            front: firstEnemy.type,
            back: p.type,
            frontSq: firstEnemy.sq,
            backSq: sq,
          };
        }
        // Skewer: front piece is high value (King/Queen/Rook) and back piece is valuable
        if (frontVal > backVal && frontVal >= 500 && backVal >= 300) {
          return {
            kind: 'skewer',
            front: firstEnemy.type,
            back: p.type,
            frontSq: firstEnemy.sq,
            backSq: sq,
          };
        }
        break;
      }
    }
  }
  return null;
}

/**
 * Checks whether moving a piece from `from` uncovered a slider attack onto an enemy King or Queen/Rook.
 */
function detectDiscoveredAttack(
  beforeChess: Chess,
  afterChess: Chess,
  from: Square,
  moverColor: Color
): { target: PieceSymbol; targetSq: Square } | null {
  const enemyColor: Color = moverColor === 'w' ? 'b' : 'w';
  const [ff, fr] = squareToCoords(from);
  const allDirs: Array<[number, number, Array<PieceSymbol>]> = [
    [1, 0, ['r', 'q']],
    [-1, 0, ['r', 'q']],
    [0, 1, ['r', 'q']],
    [0, -1, ['r', 'q']],
    [1, 1, ['b', 'q']],
    [1, -1, ['b', 'q']],
    [-1, 1, ['b', 'q']],
    [-1, -1, ['b', 'q']],
  ];

  for (const [df, dr, validSliders] of allDirs) {
    // Look backward along (-df, -dr) for our own slider
    let hasSliderBehind = false;
    for (let step = 1; step < 8; step++) {
      const sq = coordsToSquare(ff - df * step, fr - dr * step);
      if (!sq) break;
      const p = afterChess.get(sq);
      if (!p) continue;
      if (p.color === moverColor && validSliders.includes(p.type)) {
        hasSliderBehind = true;
      }
      break;
    }
    if (!hasSliderBehind) continue;

    // Look forward along (df, dr) for an enemy high-value target
    for (let step = 1; step < 8; step++) {
      const sq = coordsToSquare(ff + df * step, fr + dr * step);
      if (!sq) break;
      const p = afterChess.get(sq);
      if (!p) continue;
      if (p.color === enemyColor && PIECE_VALUES[p.type] >= 500) {
        // Confirm before move it was blocked by `from`
        if (beforeChess.get(from)?.color === moverColor) {
          return { target: p.type, targetSq: sq };
        }
      }
      break;
    }
  }
  return null;
}

/**
 * Analyzes a candidate move from a given FEN and returns a clear Vietnamese + English
 * Grandmaster tactical explanation for Coach Mode.
 */
export function explainMoveTactics(
  fen: string,
  moveSpec: { from: Square; to: Square; promotion?: PieceSymbol }
): TacticalMotif {
  const before = new Chess(fen);
  const after = new Chess(fen);
  const moverColor = before.turn();

  let applied = null;
  try {
    applied = after.move({
      from: moveSpec.from,
      to: moveSpec.to,
      ...(moveSpec.promotion ? { promotion: moveSpec.promotion } : {}),
    });
  } catch {
    applied = null;
  }

  if (!applied) {
    return {
      id: 'positional',
      titleVi: 'Cải thiện thế trận',
      titleEn: 'Positional Play',
      explanation: 'Nâng cao vị trí hoạt động của quân và duy trì cấu trúc vững chắc.',
    };
  }

  // 1. Checkmate
  if (after.isCheckmate()) {
    return {
      id: 'checkmate',
      titleVi: 'Chiếu hết trực tiếp',
      titleEn: 'Checkmate',
      explanation: `Nước ${applied.san} kết thúc ván đấu ngay lập tức không có đường đỡ.`,
    };
  }

  // 2. Promotion
  if (applied.promotion) {
    return {
      id: 'promotion',
      titleVi: 'Phong cấp',
      titleEn: 'Promotion',
      explanation: `Đưa Tốt tới hàng cuối và phong ${PIECE_VI_NAMES[applied.promotion]}, tạo ưu thế vật chất áp đảo.`,
    };
  }

  // 3. Discovered Attack
  const discovered = detectDiscoveredAttack(before, after, applied.from, moverColor);
  if (discovered) {
    return {
      id: 'discovered-attack',
      titleVi: 'Tấn công mở',
      titleEn: 'Discovered Attack',
      explanation: `Di chuyển ${PIECE_VI_NAMES[applied.piece]} mở đường cho quân tuyến sau đánh thẳng vào ${PIECE_VI_NAMES[discovered.target]} tại ${discovered.targetSq}.`,
    };
  }

  // 4. Fork (piece now attacks >= 2 valuable enemy pieces worth >= 300, or King + piece)
  const attacked = getAttackedEnemyPieces(after, applied.to, moverColor);
  const valuableTargets = attacked.filter(
    (t) => t.value >= 300 && (t.value > PIECE_VALUES[applied.piece] || t.type === 'k' || applied.piece === 'n' || applied.piece === 'p')
  );
  if (valuableTargets.length >= 2) {
    const t1 = valuableTargets[0];
    const t2 = valuableTargets[1];
    return {
      id: 'fork',
      titleVi: 'Chĩa đôi',
      titleEn: 'Fork',
      explanation: `${PIECE_VI_NAMES[applied.piece]} tại ${applied.to} tấn công đồng thời ${PIECE_VI_NAMES[t1.type]} (${t1.square}) và ${PIECE_VI_NAMES[t2.type]} (${t2.square}).`,
    };
  }

  // 5. Pin / Skewer
  const lineMotif = detectPinOrSkewer(after, applied.to, moverColor);
  if (lineMotif) {
    if (lineMotif.kind === 'pin') {
      return {
        id: 'pin',
        titleVi: 'Ghim quân',
        titleEn: 'Pin',
        explanation: `${PIECE_VI_NAMES[applied.piece]} tại ${applied.to} ghim chặt ${PIECE_VI_NAMES[lineMotif.front]} (${lineMotif.frontSq}) vào ${PIECE_VI_NAMES[lineMotif.back]} phía sau (${lineMotif.backSq}).`,
      };
    }
    return {
      id: 'skewer',
      titleVi: 'Đòn Xiên',
      titleEn: 'Skewer',
      explanation: `Đánh vào ${PIECE_VI_NAMES[lineMotif.front]} (${lineMotif.frontSq}) để bắt ${PIECE_VI_NAMES[lineMotif.back]} (${lineMotif.backSq}) nằm phía sau khi đối phương né tránh.`,
    };
  }

  // 6. Check
  if (after.inCheck()) {
    return {
      id: 'check',
      titleVi: 'Chiếu tướng tạo nhịp',
      titleEn: 'Tactical Check',
      explanation: `Nước ${applied.san} buộc Vua đối phương phải đối phó ngay, giúp bạn giữ thế chủ động.`,
    };
  }

  // 7. Castling
  if (applied.flags.includes('k') || applied.flags.includes('q')) {
    return {
      id: 'castling',
      titleVi: 'Nhập thành & An toàn Vua',
      titleEn: 'King Safety',
      explanation: 'Đưa Vua vào nơi ẩn nấp an toàn đồng thời kích hoạt Xe tham gia trung tâm.',
    };
  }

  // 8. Material Capture
  if (applied.captured) {
    return {
      id: 'capture',
      titleVi: 'Ăn quân giành lợi thế',
      titleEn: 'Material Gain',
      explanation: `Bắt ${PIECE_VI_NAMES[applied.captured]} tại ${applied.to} bằng ${PIECE_VI_NAMES[applied.piece]} để gia tăng áp lực lực lượng.`,
    };
  }

  // 9. Center Control
  if (CENTER_SQUARES.has(applied.to)) {
    return {
      id: 'center-control',
      titleVi: 'Kiểm soát trung tâm',
      titleEn: 'Center Control',
      explanation: `Chiếm lĩnh ô trung tâm chiến lược ${applied.to}, mở rộng không gian cho toàn đội hình.`,
    };
  }

  // 10. Piece Development (minor piece leaving back rank)
  const backRank = moverColor === 'w' ? '1' : '8';
  if ((applied.piece === 'n' || applied.piece === 'b') && applied.from[1] === backRank) {
    return {
      id: 'development',
      titleVi: 'Phát triển quân nhẹ',
      titleEn: 'Piece Development',
      explanation: `Đưa ${PIECE_VI_NAMES[applied.piece]} rời hàng cuối lên ${applied.to}, nhanh chóng kết nối Xe và kiểm soát ${EXTENDED_CENTER.has(applied.to) ? 'khu vực trung tâm' : 'đường chéo quan trọng'}.`,
    };
  }

  return {
    id: 'positional',
    titleVi: 'Cải thiện thế trận',
    titleEn: 'Positional Play',
    explanation: `Điều ${PIECE_VI_NAMES[applied.piece]} tới ${applied.to} tối ưu hóa sự phối hợp quân và chuẩn bị kế hoạch trung cuộc.`,
  };
}
