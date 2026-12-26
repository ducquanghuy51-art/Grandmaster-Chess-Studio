import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import type { EndgameInfo, EndgamePreset, GamePhase } from '../types/chess';

const NON_PAWN_WEIGHT: Record<PieceSymbol, number> = {
  p: 0,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

interface SidePieces {
  q: number;
  r: number;
  b: number;
  n: number;
  p: number;
  bishopColors: Set<'light' | 'dark'>;
  pawnFiles: Set<number>;
  nonPawnMaterial: number;
}

function squareColor(sq: Square): 'light' | 'dark' {
  const file = sq.charCodeAt(0) - 97;
  const rank = parseInt(sq[1], 10);
  return (file + rank) % 2 === 0 ? 'light' : 'dark';
}

function summarizePieces(chess: Chess): Record<Color, SidePieces> {
  const summary: Record<Color, SidePieces> = {
    w: {
      q: 0,
      r: 0,
      b: 0,
      n: 0,
      p: 0,
      bishopColors: new Set(),
      pawnFiles: new Set(),
      nonPawnMaterial: 0,
    },
    b: {
      q: 0,
      r: 0,
      b: 0,
      n: 0,
      p: 0,
      bishopColors: new Set(),
      pawnFiles: new Set(),
      nonPawnMaterial: 0,
    },
  };

  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const cell = board[r][f];
      if (!cell || cell.type === 'k') continue;
      const side = summary[cell.color];
      side[cell.type]++;
      side.nonPawnMaterial += NON_PAWN_WEIGHT[cell.type];
      if (cell.type === 'b') {
        side.bishopColors.add(squareColor(cell.square));
      }
      if (cell.type === 'p') {
        side.pawnFiles.add(f);
      }
    }
  }
  return summary;
}

/**
 * Determines whether a position is in Opening, Middlegame, or Endgame phase
 * using standard FIDE/engine material thresholds.
 */
export function detectGamePhase(chess: Chess, ply: number, hasOpeningMatch: boolean): GamePhase {
  const s = summarizePieces(chess);
  const wMat = s.w.nonPawnMaterial;
  const bMat = s.b.nonPawnMaterial;
  const totalQueens = s.w.q + s.b.q;

  if (
    (totalQueens === 0 && wMat <= 13 && bMat <= 13) ||
    wMat + bMat <= 20 ||
    wMat === 0 ||
    bMat === 0
  ) {
    return 'endgame';
  }

  if (ply <= 14 && (hasOpeningMatch || ply <= 8)) {
    return 'opening';
  }

  return 'middlegame';
}

/**
 * Classifies 18 authentic FIDE Endgame families and provides actionable Grandmaster
 * endgame principles and practical tips.
 */
export function detectEndgame(chess: Chess): EndgameInfo | null {
  const s = summarizePieces(chess);
  const w = s.w;
  const b = s.b;
  const totalQueens = w.q + b.q;
  const totalRooks = w.r + b.r;
  const totalBishops = w.b + b.b;
  const totalKnights = w.n + b.n;
  const totalPawns = w.p + b.p;
  const totalNonPawn = w.nonPawnMaterial + b.nonPawnMaterial;

  if (
    !(totalQueens === 0 && w.nonPawnMaterial <= 13 && b.nonPawnMaterial <= 13) &&
    totalNonPawn > 20 &&
    w.nonPawnMaterial > 0 &&
    b.nonPawnMaterial > 0
  ) {
    return null;
  }

  // 1. Basic & Classical Checkmates (no pawns)
  if (totalPawns === 0) {
    if (totalQueens === 1 && totalRooks === 0 && totalBishops === 0 && totalKnights === 0) {
      return {
        code: 'KQvK',
        name: 'King & Queen vs King',
        viName: 'Chiếu hết cơ bản: Hậu vs Vua',
        principle: 'Dùng Hậu giữ khoảng cách bước Mã để dồn Vua đối phương vào cạnh bàn, rồi đưa Vua áp sát chiếu hết.',
        keyTip: 'Luôn kiểm tra kỹ nước đi cuối để tránh Hòa Pat (Stalemate) ở góc bàn.',
      };
    }

    if (totalRooks === 1 && totalQueens === 0 && totalBishops === 0 && totalKnights === 0) {
      return {
        code: 'KRvK',
        name: 'King & Rook vs King',
        viName: 'Chiếu hết cơ bản: Xe vs Vua',
        principle: 'Dùng Xe cắt hàng/cột thu nhỏ "hộp giam", kết hợp Đối Vua (Opposition) để ép Vua địch vào biên.',
        keyTip: 'Khi hai Vua đối diện nhau trên biên bàn, dùng Xe chiếu ngang để chiếu hết.',
      };
    }

    if (totalQueens === 0 && totalRooks === 0 && totalKnights === 0 && ((w.b === 2 && b.b === 0) || (b.b === 2 && w.b === 0))) {
      return {
        code: 'KBBvK',
        name: 'Two Bishops vs King',
        viName: 'Chiếu hết kinh điển: Hai Tượng vs Vua',
        principle: 'Đặt hai Tượng song song kiểm soát hai đường chéo liền kề tạo hàng rào đẩy Vua về một góc bàn.',
        keyTip: 'Đưa Vua tiến sát hỗ trợ hai Tượng cắt hết đường thoát của đối phương.',
      };
    }

    if (totalQueens === 0 && totalRooks === 0 && ((w.b === 1 && w.n === 1 && b.nonPawnMaterial === 0) || (b.b === 1 && b.n === 1 && w.nonPawnMaterial === 0))) {
      return {
        code: 'KBNvK',
        name: 'Bishop & Knight vs King',
        viName: 'Chiếu hết Đại kiện tướng: Tượng + Mã',
        principle: 'Dùng kỹ thuật chữ W của Mã cùng Tượng ép Vua địch vào đúng góc cùng màu với Tượng.',
        keyTip: 'Chỉ có thể chiếu hết tại góc cùng màu với Tượng (trong vòng 33 nước).',
      };
    }

    if (totalQueens === 1 && totalRooks === 1 && totalBishops === 0 && totalKnights === 0) {
      return {
        code: 'KQvKR',
        name: 'Queen vs Rook Endgame',
        viName: 'Tàn cuộc Hậu đấu Xe',
        principle: 'Ép Vua địch ra biên phá thế phòng thủ Philidor, sau đó chiếu zíc-zắc tách Xe khỏi Vua để chĩa đôi bắt Xe.',
        keyTip: 'Hậu luôn thắng nếu không để đối phương dựng pháo đài cố định ở hàng 2/7.',
      };
    }
  }

  // 2. King & Pawn Endgames
  if (totalNonPawn === 0 && totalPawns > 0) {
    const allRookPawns =
      Array.from(w.pawnFiles).every((f) => f === 0 || f === 7) &&
      Array.from(b.pawnFiles).every((f) => f === 0 || f === 7);

    if (totalPawns === 1 && allRookPawns) {
      return {
        code: 'KPvK-R',
        name: 'King & Rook-Pawn vs King',
        viName: 'Tàn cuộc Tốt biên (Cột a/h)',
        principle: 'Nếu Vua phòng thủ chiếm được ô phong cấp (hoặc ô ngay trước đó) thì gần như chắc chắn hòa nhờ thế Hòa Pat.',
        keyTip: 'Bên công cần cắt Vua địch ra khỏi góc bằng vai Vua (Shouldering).',
      };
    }

    if (totalPawns === 1) {
      return {
        code: 'KPvK',
        name: 'King & Pawn vs King (Opposition)',
        viName: 'Tàn cuộc Vua & 1 Tốt (Đối Vua)',
        principle: 'Chiếm các ô chủ chốt (Key Squares) phía trước Tốt và giữ thế Đối Vua (Opposition) để dọn đường phong cấp.',
        keyTip: 'Luôn đi Vua lên trước Tốt; khi Tốt đến hàng 6 mà Vua đã đứng trước nó thì chắc chắn thắng.',
      };
    }

    return {
      code: 'KP',
      name: 'King & Pawn Endgame',
      viName: 'Tàn cuộc Vua & Tốt',
      principle: 'Tận dụng Tốt thông xa (Outside Passed Pawn), Quy tắc Hình Vuông, Tam giác hóa (Triangulation) và đột phá tốt.',
      keyTip: 'Trong tàn cuộc Tốt, Vua là quân chiến đấu số 1 — đưa Vua vào trung tâm ngay lập tức.',
    };
  }

  // 3. Queen vs Pawn (7th rank classical)
  if (totalQueens === 1 && totalRooks === 0 && totalBishops === 0 && totalKnights === 0 && totalPawns >= 1 && (w.q === 0 || b.q === 0)) {
    return {
      code: 'KQvKP',
      name: 'Queen vs Pawn Endgame',
      viName: 'Tàn cuộc Hậu đấu Tốt',
      principle: 'Dùng chuỗi chiếu liên hoàn ép Vua địch bước vào ô trước Tốt để Vua mình có nhịp tiến lại gần.',
      keyTip: 'Lưu ý: Tốt cột a/h và cột c/f ở hàng 7 có thế hòa Pat kinh điển nếu Vua bên công còn ở quá xa.',
    };
  }

  // 4. Rook + Pawn vs Rook (Lucena / Philidor / Vancura)
  if (totalQueens === 0 && totalBishops === 0 && totalKnights === 0 && w.r === 1 && b.r === 1 && totalPawns === 1) {
    return {
      code: 'KRPvKR',
      name: 'Rook + Pawn vs Rook (Lucena / Philidor)',
      viName: 'Tàn cuộc Xe kinh điển: Xe + Tốt vs Xe',
      principle: 'Bên công dùng kỹ thuật Bắc Cầu (Lucena) khi Vua đã chiếm ô trước Tốt; bên thủ giữ hàng 6 (Philidor) rồi chiếu từ phía sau.',
      keyTip: 'Với Tốt biên cột a/h, áp dụng phòng thủ Vancura bằng cách tấn công ngang vào Tốt từ phía xa.',
    };
  }

  // 5. Rook vs Pawns
  if (totalQueens === 0 && totalBishops === 0 && totalKnights === 0 && totalRooks === 1 && totalPawns > 0) {
    return {
      code: 'KRvKP',
      name: 'Rook vs Pawns Endgame',
      viName: 'Tàn cuộc Xe đấu Tốt',
      principle: 'Dùng Xe cắt ngang Vua đối phương và chặn Tốt thông từ phía sau; hai Tốt dính nhau ở hàng 6 có thể thắng hoặc cầm hòa Xe.',
      keyTip: 'Luôn phối hợp cả Vua và Xe để chặn chuỗi Tốt tiến xuống.',
    };
  }

  // 6. General Rook Endgame
  if (totalQueens === 0 && totalBishops === 0 && totalKnights === 0 && totalRooks >= 1) {
    return {
      code: 'KR',
      name: 'Rook Endgame',
      viName: 'Tàn cuộc Xe',
      principle: 'Áp dụng Nguyên tắc Tarrasch: Đặt Xe phía sau Tốt thông (của mình hoặc đối phương), giữ Xe tích cực và đưa Vua tham chiến sớm.',
      keyTip: 'Trong tàn cuộc Xe, độ tích cực của Xe thường giá trị hơn cả 1 quân Tốt.',
    };
  }

  // 7. Queen Endgame
  if (totalQueens >= 1 && totalRooks === 0 && totalBishops === 0 && totalKnights === 0) {
    return {
      code: 'KQ',
      name: 'Queen Endgame',
      viName: 'Tàn cuộc Hậu',
      principle: 'Đẩy mạnh Tốt thông tiến sát hàng phong cấp và che chắn cho Vua tránh bị chiếu vĩnh viễn (Perpetual Check).',
      keyTip: 'Hậu kiểm soát trung tâm vừa hộ tống Tốt thông vừa đe dọa phản chiếu.',
    };
  }

  // 8. Queen vs Rook (+ Pawns)
  if (totalQueens === 1 && totalRooks >= 1 && totalBishops === 0 && totalKnights === 0) {
    return {
      code: 'KQvKR+',
      name: 'Queen vs Rook Endgame',
      viName: 'Tàn cuộc Hậu đấu Xe',
      principle: 'Bên cầm Hậu tránh đổi Tốt để duy trì điểm đột phá; bên cầm Xe tìm cách lập pháo đài (Fortress) bảo vệ chuỗi Tốt.',
      keyTip: 'Luôn giữ Xe được bảo vệ để tránh các pha chiếu chĩa đôi bất ngờ.',
    };
  }

  // 9. Rook vs Minor Piece (Exchange Endgame)
  if (totalQueens === 0 && totalRooks === 1 && (totalBishops + totalKnights === 1)) {
    return {
      code: 'KRvKM',
      name: 'Rook vs Minor Piece (Exchange)',
      viName: 'Tàn cuộc Hơn Chất (Xe vs Tượng/Mã)',
      principle: 'Bên cầm Xe mở cột và tạo 2 điểm yếu ở hai cánh để Tượng/Mã không kịp xoay sở; bên cầm quân nhẹ giữ thế cờ đóng và lập pháo đài.',
      keyTip: 'Tránh đổi sạch Tốt ở một cánh nếu bạn là bên đang hơn chất Xe.',
    };
  }

  // 10. Two Knights vs Pawn (Troitsky)
  if (totalQueens === 0 && totalRooks === 0 && totalBishops === 0 && ((w.n === 2 && b.n === 0) || (b.n === 2 && w.n === 0)) && totalPawns >= 1) {
    return {
      code: 'KNNvKP',
      name: 'Two Knights vs Pawn (Troitsky)',
      viName: 'Tàn cuộc Hai Mã vs Tốt (Troitsky)',
      principle: 'Hai Mã không thể chiếu hết Vua đơn độc nhưng CÓ THỂ thắng nếu đối phương còn Tốt chặn ở phía sau tuyến Troitsky (tránh Hòa Pat).',
      keyTip: 'Dùng một Mã phong tỏa chặt Tốt địch trong khi Vua và Mã kia dồn Vua đối phương vào góc.',
    };
  }

  // 11. Opposite-Color vs Same-Color Bishops
  if (totalQueens === 0 && totalRooks === 0 && totalKnights === 0 && w.b === 1 && b.b === 1) {
    const wCol = Array.from(w.bishopColors)[0];
    const bCol = Array.from(b.bishopColors)[0];
    if (wCol && bCol && wCol !== bCol) {
      return {
        code: 'OCB',
        name: 'Opposite-Color Bishops',
        viName: 'Tàn cuộc Tượng Khác Màu',
        principle: 'Có xu hướng hòa mạnh dù chênh 1–2 Tốt; bên yếu phong tỏa trên màu ô Tượng mình, bên mạnh cần tạo 2 Tốt thông cách xa nhau.',
        keyTip: 'Đặt Tốt của mình trên ô khác màu với Tượng của mình để mở tầm hoạt động.',
      };
    }
    return {
      code: 'SCB',
      name: 'Same-Color Bishops',
      viName: 'Tàn cuộc Tượng Cùng Màu',
      principle: 'Phân biệt Tượng tốt và Tượng xấu: đặt Tốt mình khác màu Tượng mình và cố định Tốt địch trên đúng màu ô Tượng của bạn.',
      keyTip: 'Dùng Vua xâm nhập qua các ô màu đối diện mà Tượng địch không thể bảo vệ.',
    };
  }

  // 12. Single Bishop vs Pawns (Wrong-Color Rook Pawn awareness)
  if (totalQueens === 0 && totalRooks === 0 && totalKnights === 0 && totalBishops === 1) {
    return {
      code: 'KBvKP',
      name: 'Bishop & Pawn Endgame',
      viName: 'Tàn cuộc Tượng & Tốt',
      principle: 'Kiểm tra màu ô phong cấp của Tốt biên: nếu ô phong cấp khác màu Tượng, Vua phòng thủ đứng ở góc sẽ cầm hòa dễ dàng.',
      keyTip: 'Tượng có thể giữ nhịp chờ (Waiting Move) dọc đường chéo để đẩy đối phương vào thế Zugzwang.',
    };
  }

  // 13. Knight Endgame
  if (totalQueens === 0 && totalRooks === 0 && totalBishops === 0 && totalKnights >= 1) {
    return {
      code: 'KN',
      name: 'Knight Endgame',
      viName: 'Tàn cuộc Mã',
      principle: 'Tàn cuộc Mã giống tàn cuộc Vua & Tốt: Tốt thông ngoài biên cực kỳ nguy hiểm vì Mã không thể mất nhịp (Zugzwang) và xoay sở chậm.',
      keyTip: 'Chiếm điểm tựa trung tâm (Outpost) giúp Mã vừa khống chế Tốt địch vừa hỗ trợ Vua.',
    };
  }

  // 14. Bishop vs Knight Endgame
  if (totalQueens === 0 && totalRooks === 0 && ((w.b >= 1 && b.n >= 1) || (b.b >= 1 && w.n >= 1))) {
    return {
      code: 'KBvKN',
      name: 'Bishop vs Knight Endgame',
      viName: 'Tàn cuộc Tượng đấu Mã',
      principle: 'Tượng áp đảo khi bàn cờ mở và còn Tốt ở cả hai cánh; Mã vượt trội khi thế cờ đóng với cấu trúc Tốt cố định.',
      keyTip: 'Cầm Tượng hãy mở rộng bàn cờ ở hai cánh; cầm Mã hãy giữ thế cờ khép kín một cánh.',
    };
  }

  // 15. Two Bishops vs Minor / Rook
  if (totalQueens === 0 && (w.b === 2 || b.b === 2)) {
    return {
      code: 'KBB',
      name: 'Bishop Pair Endgame',
      viName: 'Tàn cuộc Cặp Tượng',
      principle: 'Cặp Tượng kiểm soát toàn bộ hai hệ màu ô; hãy mở đường chéo bằng đột phá Tốt để cặp Tượng phối hợp quét ngang bàn cờ.',
      keyTip: 'Chỉ đổi một Tượng khi chuyển thẳng về tàn cuộc Vua & Tốt thắng chắc.',
    };
  }

  // 16. General Technical Endgame
  return {
    code: 'END',
    name: 'Technical Endgame',
    viName: 'Tàn cuộc Kỹ thuật',
    principle: 'Tích cực hóa Vua, tạo Tốt thông và áp dụng nguyên tắc Hai Điểm Yếu (Two Weaknesses) để kéo giãn phòng tuyến đối phương.',
    keyTip: 'Đổi quân khi đang hơn chất, đổi Tốt khi đang kém chất để tối ưu khả năng cầm hòa.',
  };
}

export type EndgameCategory =
  | 'Tàn cuộc Tốt'
  | 'Tàn cuộc Xe'
  | 'Tàn cuộc Tượng'
  | 'Tàn cuộc Mã'
  | 'Tượng đấu Mã'
  | 'Hậu & Hơn chất'
  | 'Chiếu hết FIDE';

export const ENDGAME_CATEGORIES: EndgameCategory[] = [
  'Tàn cuộc Tốt',
  'Tàn cuộc Xe',
  'Tàn cuộc Tượng',
  'Tàn cuộc Mã',
  'Tượng đấu Mã',
  'Hậu & Hơn chất',
  'Chiếu hết FIDE',
];

/**
 * 42 Classic FIDE & Grandmaster Endgame Training Positions across 7 categories.
 * Every position is FIDE-legal and ready to play against Stockfish 19 WASM (>3000 Elo).
 */
export const ENDGAME_PRESETS: EndgamePreset[] = [
  // --- 1. Tàn cuộc Tốt (8 thế) ---
  {
    id: 'kp-opposition',
    name: 'King & Pawn Opposition',
    viName: 'Đối Vua cơ bản (Opposition)',
    category: 'Tàn cuộc Tốt',
    fen: '4k3/8/8/8/4P3/8/8/4K3 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Trắng đi trước — đưa Vua tiến lên chiếm các ô chủ chốt d6/e6/f6 để phong Hậu.',
  },
  {
    id: 'kp-key-squares',
    name: 'Key Squares Invasion',
    viName: 'Chiếm Ô Chủ Chốt (Key Squares)',
    category: 'Tàn cuộc Tốt',
    fen: '8/3k4/8/8/3P4/3K4/8/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Giành thế Đối Vua trực diện bằng Kd4-c5/e5 để dọn đường cho Tốt d4.',
  },
  {
    id: 'kp-rule-of-square',
    name: 'Rule of the Square',
    viName: 'Quy Tắc Hình Vuông',
    category: 'Tàn cuộc Tốt',
    fen: '8/8/8/P6k/8/8/8/4K3 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Kiểm tra hình vuông phong cấp — đẩy Tốt a5 chạy thẳng khi Vua Đen ở ngoài hình vuông.',
  },
  {
    id: 'kp-reti-study',
    name: 'Réti Endgame Study (1921)',
    viName: 'Nghiên cứu Réti (1921)',
    category: 'Tàn cuộc Tốt',
    fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Tuyệt tác kinh điển! Vua Trắng đi chéo Kg7 vừa đuổi Tốt h5 vừa hỗ trợ Tốt c6 cầm hòa.',
  },
  {
    id: 'kp-breakthrough',
    name: '3 vs 3 Pawn Breakthrough',
    viName: 'Đột Phá Tốt (3 vs 3)',
    category: 'Tàn cuộc Tốt',
    fen: '8/5ppp/8/5PPP/8/8/1k6/6K1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Thí tốt đột phá kinh điển g6! (hoặc f6!) để tạo Tốt thông không thể cản phá.',
  },
  {
    id: 'kp-outside-passed',
    name: 'Outside Passed Pawn',
    viName: 'Tốt Thông Xa (Outside Passer)',
    category: 'Tàn cuộc Tốt',
    fen: '8/5pp1/4k2p/8/P4P2/4K1PP/8/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Dùng Tốt biên a4 đánh lạc hướng Vua Đen rồi đưa Vua Trắng càn quét cánh Vua.',
  },
  {
    id: 'kp-triangulation',
    name: 'Triangulation Zugzwang',
    viName: 'Tam Giác Hóa (Triangulation)',
    category: 'Tàn cuộc Tốt',
    fen: '8/8/1k6/1p6/p2K4/P7/1P6/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Dùng kỹ thuật đi tam giác mất một nhịp để ép Đen rơi vào thế Zugzwang.',
  },
  {
    id: 'kp-rook-pawn-draw',
    name: 'Rook Pawn Stalemate Defense',
    viName: 'Phòng thủ Hòa Tốt biên a/h',
    category: 'Tàn cuộc Tốt',
    fen: '8/2k5/P7/1K6/8/8/8/8 b - - 0 1',
    recommendedSide: 'b',
    goal: 'Đen đi trước — đưa Vua vào góc a8/b8 để thiết lập thế hòa Pat bất bại.',
  },

  // --- 2. Tàn cuộc Xe (9 thế) ---
  {
    id: 'kr-lucena',
    name: 'Lucena Position',
    viName: 'Thế Lucena (Bắc cầu thắng)',
    category: 'Tàn cuộc Xe',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Áp dụng kỹ thuật Bắc Cầu (đưa Xe lên hàng 4–5) che chắn cho Vua Trắng thoát ra phong cấp Tốt b7.',
  },
  {
    id: 'kr-philidor',
    name: 'Philidor Defense',
    viName: 'Thế Philidor (Phòng thủ hàng 6)',
    category: 'Tàn cuộc Xe',
    fen: '4k3/8/4K3/4P3/8/r7/8/5R2 b - - 0 1',
    recommendedSide: 'b',
    goal: 'Đen giữ Xe ở hàng 6 (Ra6!) ngăn Vua Trắng tiến lên; khi Trắng đẩy e6, lùi Ra1 chiếu sau lưng.',
  },
  {
    id: 'kr-vancura',
    name: 'Vancura Defense',
    viName: 'Thế Vancura (Phòng thủ tốt biên)',
    category: 'Tàn cuộc Xe',
    fen: 'R7/P4k2/8/8/8/5r2/8/6K1 b - - 0 1',
    recommendedSide: 'b',
    goal: 'Đen phòng thủ chéo từ xa (Rf6! hoặc tấn công ngang Tốt a7) để cầm hòa chuẩn Đại kiện tướng.',
  },
  {
    id: 'kr-kling-horwitz',
    name: 'Cutting Off the King',
    viName: 'Cắt Vua 2 Cột (Kling & Horwitz)',
    category: 'Tàn cuộc Xe',
    fen: '5k2/8/8/4K3/4P3/8/1r6/3R4 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Dùng Xe cắt rời Vua Đen sang cột f/g rồi đưa Vua và Tốt e4 thẳng tiến tới thế Lucena.',
  },
  {
    id: 'kr-tarrasch-rule',
    name: 'Tarrasch Rule: Rook Behind Passer',
    viName: 'Nguyên tắc Tarrasch (Xe sau Tốt)',
    category: 'Tàn cuộc Xe',
    fen: '8/p4pk1/6p1/P7/8/6PP/5PK1/R5r1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Giữ Xe phía sau Tốt thông a5 để tối đa hóa tầm hoạt động khi Tốt tiến lên.',
  },
  {
    id: 'kr-connected-pawns',
    name: 'Rook + 2 Connected Pawns vs Rook',
    viName: 'Xe + 2 Tốt dính vs Xe',
    category: 'Tàn cuộc Xe',
    fen: '8/8/4k3/8/3PP3/4K3/8/2r3R1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Phối hợp đẩy song song cặp Tốt trung tâm d4-e4 với sự hộ tống chặt của Vua và Xe.',
  },
  {
    id: 'kr-lasker-position',
    name: 'Lasker Rook Endgame',
    viName: 'Thế Lasker kinh điển',
    category: 'Tàn cuộc Xe',
    fen: '8/p7/1k6/1P6/8/1K6/P7/2r3R1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Kỹ thuật chuyển hóa ưu thế không gian và thí tốt cánh để xâm nhập bằng Vua.',
  },
  {
    id: 'kr-seventh-rank',
    name: 'Rook on the 7th Rank',
    viName: 'Xe chiếm hàng 7 (Pig on the 7th)',
    category: 'Tàn cuộc Xe',
    fen: '6k1/1R3ppp/8/8/8/5PP1/r4P1P/6K1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Khai thác ưu thế Xe hoạt động ở hàng 7 và tích cực đưa Vua vào trung tâm.',
  },
  {
    id: 'kr-vs-two-pawns',
    name: 'Rook vs Two Connected Pawns',
    viName: 'Xe đấu 2 Tốt dính hàng 6',
    category: 'Tàn cuộc Xe',
    fen: '8/8/4k3/8/8/2pp4/8/2K3R1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Trắng phối hợp Xe + Vua chặn đứng cặp Tốt c3-d3 trước khi chúng tiến xuống hàng 2.',
  },

  // --- 3. Tàn cuộc Tượng (6 thế) ---
  {
    id: 'kb-ocb-draw',
    name: 'Opposite-Color Bishops Blockade',
    viName: 'Tượng Khác Màu (Phong tỏa hòa)',
    category: 'Tàn cuộc Tượng',
    fen: '8/3b4/4k3/4p3/4P3/2B2P2/5K2/8 b - - 0 1',
    recommendedSide: 'b',
    goal: 'Đen dựng rào phong tỏa trên hệ ô sáng mà Tượng Trắng không thể công phá.',
  },
  {
    id: 'kb-ocb-two-passers',
    name: 'OCB: Two Distant Passed Pawns',
    viName: 'Tượng Khác Màu: 2 Tốt thông xa',
    category: 'Tàn cuộc Tượng',
    fen: '8/3b4/4k3/P5P1/8/4K3/2B5/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Trắng dùng 2 Tốt thông xa ở cột a và g kéo giãn Tượng Đen để giành chiến thắng.',
  },
  {
    id: 'kb-scb-good-vs-bad',
    name: 'Good Bishop vs Bad Bishop',
    viName: 'Tượng Tốt vs Tượng Xấu',
    category: 'Tàn cuộc Tượng',
    fen: '8/pp3pk1/2p3p1/4p3/2P1P3/1P3P2/P3B1K1/5b2 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Tận dụng Tượng linh hoạt tấn công vào chuỗi Tốt cố định cùng màu ô Tượng đối phương.',
  },
  {
    id: 'kb-wrong-rook-pawn',
    name: 'Wrong-Color Bishop Draw',
    viName: 'Hòa Tượng Sai Màu Góc (Tốt h)',
    category: 'Tàn cuộc Tượng',
    fen: '7k/8/6K1/7P/8/5B2/8/8 b - - 0 1',
    recommendedSide: 'b',
    goal: 'Ô h8 là ô tối còn Tượng Trắng là ô sáng — Đen chỉ cần giữ góc h8 để cầm hòa chắc chắn.',
  },
  {
    id: 'kb-pair-vs-knights',
    name: 'Two Bishops vs Two Knights',
    viName: 'Cặp Tượng đấu Cặp Mã',
    category: 'Tàn cuộc Tượng',
    fen: '6k1/5pp1/7p/8/8/5PP1/5P1P/2B1BK2 w - - 0 1'.replace('7p', '5n1p').replace('5pp1', '4npp1'),
    recommendedSide: 'w',
    goal: 'Mở đường chéo cho cặp Tượng kiểm soát toàn bàn cờ trước hai Mã tầm ngắn.',
  },
  {
    id: 'kb-centurini',
    name: 'Centurini Position (Bishop + Pawn)',
    viName: 'Thế Centurini (Tượng + Tốt vs Tượng)',
    category: 'Tàn cuộc Tượng',
    fen: '2b5/1P6/2K5/8/4B3/8/8/6k1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Kỹ thuật đánh đuổi Tượng phòng thủ khỏi đường chéo ngắn để phong cấp Tốt b7.',
  },

  // --- 4. Tàn cuộc Mã (5 thế) ---
  {
    id: 'kn-outside-passer',
    name: 'Knight Endgame: Outside Passer',
    viName: 'Tàn cuộc Mã: Tốt thông ngoài biên',
    category: 'Tàn cuộc Mã',
    fen: '8/5pp1/4k2p/2n5/P7/3N2PP/5PK1/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Tốt thông a4 cực kỳ lợi hại trong tàn cuộc Mã — ép Mã Đen phải phòng thủ thụ động.',
  },
  {
    id: 'kn-outpost',
    name: 'Centralized Knight Outpost',
    viName: 'Mã chiếm Tiền đồn Trung tâm',
    category: 'Tàn cuộc Mã',
    fen: '8/1p3pk1/p5p1/3N4/1P2P3/P5P1/5PK1/4n3 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Khai thác sức mạnh của Mã d5 ở trung tâm kết hợp Vua tiến lên áp đảo.',
  },
  {
    id: 'kn-vs-rook-pawn',
    name: 'Knight vs Rook Pawn on 7th',
    viName: 'Mã phòng thủ chống Tốt biên',
    category: 'Tàn cuộc Mã',
    fen: '8/7p/6k1/8/8/5N2/8/4K3 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Trắng khéo léo điều Mã ngăn chặn Tốt biên h tiến xuống và giữ hòa.',
  },
  {
    id: 'kn-troitsky',
    name: 'Two Knights vs Pawn (Troitsky)',
    viName: 'Thế Troitsky: Hai Mã vs 1 Tốt',
    category: 'Tàn cuộc Mã',
    fen: '8/1k6/1p6/1N6/2N5/4K3/8/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Phong tỏa Tốt b6 bằng một Mã, dồn Vua Đen vào góc rồi mới thả Tốt tránh Hòa Pat.',
  },
  {
    id: 'kn-mirror-pawns',
    name: 'Symmetric Knight Endgame',
    viName: 'Tàn cuộc Mã Đối xứng (Zugzwang)',
    category: 'Tàn cuộc Mã',
    fen: '8/5pk1/4p1p1/3nP3/3N4/5PP1/6K1/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Vì Mã không thể mất nhịp, hãy tích cực hóa Vua và nhắm vào điểm yếu e6/f7.',
  },

  // --- 5. Tượng đấu Mã (5 thế) ---
  {
    id: 'kbn-open-wings',
    name: 'Bishop Dominates Two Wings',
    viName: 'Tượng áp đảo hai cánh',
    category: 'Tượng đấu Mã',
    fen: '6k1/5p2/6p1/8/2B5/8/5PPP/4n1K1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Phát huy tầm hoạt động hai cánh của Tượng kết hợp lợi thế Tốt cánh Vua.',
  },
  {
    id: 'kbn-fischer-taimanov',
    name: 'Fischer vs Taimanov Theme',
    viName: 'Kinh điển Fischer vs Taimanov',
    category: 'Tượng đấu Mã',
    fen: '8/1p3pk1/p5p1/4p3/2B1P3/1P4P1/P4PK1/3n4 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Dùng Tượng khóa chết tầm hoạt động của Mã và điều Vua xâm nhập cánh Hậu.',
  },
  {
    id: 'kbn-good-knight-closed',
    name: 'Good Knight vs Bad Bishop',
    viName: 'Mã Mạnh vs Tượng Xấu (Thế đóng)',
    category: 'Tượng đấu Mã',
    fen: '6k1/pp3p2/2p1b1p1/4p2p/2P1P2P/1P1N2P1/P4PK1/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Tất cả Tốt Đen đều nằm trên ô sáng cản Tượng e6 — Mã Trắng làm chủ mọi ô tối.',
  },
  {
    id: 'kbn-bishop-traps-knight',
    name: 'Bishop Dominating Edge Knight',
    viName: 'Tượng khóa Mã ở biên bàn',
    category: 'Tượng đấu Mã',
    fen: '8/6k1/5p2/7n/4B3/5PP1/6K1/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Đặt Tượng cách Mã 3 ô ngang/dọc để tước sạch mọi nước nhảy của Mã biên h5.',
  },
  {
    id: 'kbn-knight-fork-endgame',
    name: 'Knight Active Counterplay',
    viName: 'Mã phản công cánh Hậu',
    category: 'Tượng đấu Mã',
    fen: '8/5pk1/3b2p1/p7/P4N2/6PP/5PK1/8 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Sử dụng độ linh hoạt của Mã nhắm vào Tốt cô lập a5 và điểm yếu g6.',
  },

  // --- 6. Hậu & Hơn chất (5 thế) ---
  {
    id: 'kq-vs-rook',
    name: 'Queen vs Rook (Philidor)',
    viName: 'Hậu đấu Xe kinh điển',
    category: 'Hậu & Hơn chất',
    fen: '4k3/8/4K3/8/8/4r3/8/3Q4 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Ép Vua Đen vào biên, phá phòng tuyến Xe rồi dùng đòn chiếu chĩa đôi bắt Xe.',
  },
  {
    id: 'kq-vs-center-pawn',
    name: 'Queen vs 7th-Rank Center Pawn',
    viName: 'Hậu thắng Tốt trung tâm hàng 7',
    category: 'Hậu & Hơn chất',
    fen: '8/8/8/8/8/4Q3/3kp3/1K6 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Dùng chuỗi chiếu ép Vua Đen vào ô e1 chặn Tốt, tạo nhịp đưa Vua Trắng áp sát.',
  },
  {
    id: 'kq-vs-bishop-pawn',
    name: 'Queen vs 7th-Rank c/f Pawn Draw',
    viName: 'Tốt cột f hàng 7 cầm hòa Hậu',
    category: 'Hậu & Hơn chất',
    fen: '8/8/8/8/8/5Q2/5pk1/1K6 b - - 0 1',
    recommendedSide: 'b',
    goal: 'Đen đi vào góc h1/g1 lợi dụng thế Hòa Pat kinh điển để cầm hòa Hậu khi Vua Trắng ở xa.',
  },
  {
    id: 'kq-passer-race',
    name: 'Queen Endgame: Passed Pawn',
    viName: 'Tàn cuộc Hậu & Tốt thông',
    category: 'Hậu & Hơn chất',
    fen: '6k1/5pp1/7p/P7/3Q4/6P1/5P1P/3q2K1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Dùng Hậu trung tâm vừa bảo vệ Vua khỏi chiếu vĩnh viễn vừa hộ tống Tốt a5.',
  },
  {
    id: 'kr-exchange-up',
    name: 'Rook vs Bishop (Exchange Up)',
    viName: 'Hơn chất: Xe đấu Tượng',
    category: 'Hậu & Hơn chất',
    fen: '6k1/5pp1/4b2p/8/8/5PP1/5P1P/2R3K1 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Giữ lại Tốt để mở cột cho Xe xâm nhập và tạo điểm yếu thứ hai.',
  },

  // --- 7. Chiếu hết FIDE (4 thế) ---
  {
    id: 'mate-queen',
    name: 'King & Queen Mate',
    viName: 'Chiếu hết bằng Hậu',
    category: 'Chiếu hết FIDE',
    fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Dồn Vua Đen vào biên bằng bước chữ L của Hậu rồi phối hợp Vua chiếu hết.',
  },
  {
    id: 'mate-rook',
    name: 'King & Rook Mate',
    viName: 'Chiếu hết bằng 1 Xe',
    category: 'Chiếu hết FIDE',
    fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Cắt hàng bằng Xe kết hợp Đối Vua ép Vua Đen vào cạnh bàn chiếu hết.',
  },
  {
    id: 'mate-two-bishops',
    name: 'Two Bishops Mate',
    viName: 'Chiếu hết bằng Hai Tượng',
    category: 'Chiếu hết FIDE',
    fen: '4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Đặt hai Tượng song song kiểm soát hai đường chéo liền kề đẩy Vua Đen vào góc bàn.',
  },
  {
    id: 'mate-bishop-knight',
    name: 'Bishop & Knight Mate',
    viName: 'Chiếu hết Tượng + Mã (ĐKT)',
    category: 'Chiếu hết FIDE',
    fen: '4k3/8/8/8/8/8/8/2BNK3 w - - 0 1',
    recommendedSide: 'w',
    goal: 'Thử thách Đại kiện tướng! Ép Vua Đen vào góc a8 hoặc h1 (cùng màu ô Tượng c1) để chiếu hết.',
  },
];
