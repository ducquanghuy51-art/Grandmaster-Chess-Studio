import type { OpeningInfo } from '../types/chess';

export interface OpeningCatalogEntry extends OpeningInfo {
  moves: string[]; // Sequence of SAN moves from initial position
}

/**
 * Curated Master ECO Opening Repertoire (60+ authentic lines).
 * Longest prefix match wins so sub-variations override parent openings cleanly.
 */
export const OPENING_CATALOG: OpeningCatalogEntry[] = [
  // --- A: Flank Openings ---
  {
    eco: 'A00',
    name: 'Irregular Opening',
    viName: 'Khai cuộc Tự do',
    description: 'Triển khai quân linh hoạt ngoài hệ thống trung tâm cổ điển.',
    moves: ['g3'],
  },
  {
    eco: 'A04',
    name: 'Réti Opening',
    viName: 'Khai cuộc Réti',
    description: 'Kiểm soát trung tâm từ xa bằng Mã và Tượng cánh Vua.',
    moves: ['Nf3'],
  },
  {
    eco: 'A06',
    name: 'Réti Opening: Classical',
    viName: 'Khai cuộc Réti Cổ điển',
    description: 'Chuẩn bị phản công cánh Hậu với c4 để phá cấu trúc trung tâm.',
    moves: ['Nf3', 'd5'],
  },
  {
    eco: 'A09',
    name: 'Réti Gambit',
    viName: 'Gambit Réti',
    description: 'Tấn công trực diện vào tốt d5 nhằm mở đường cho Tượng fianchetto.',
    moves: ['Nf3', 'd5', 'c4'],
  },
  {
    eco: 'A10',
    name: 'English Opening',
    viName: 'Khai cuộc Anh',
    description: 'Chiếm ưu thế ô d5 và kiểm soát cánh Hậu từ nước đầu tiên.',
    moves: ['c4'],
  },
  {
    eco: 'A15',
    name: 'English Opening: Anglo-Indian',
    viName: 'Khai cuộc Anh: Biến Ấn Độ',
    description: 'Trận chiến thế trận phức tạp kiểm soát các ô trung tâm.',
    moves: ['c4', 'Nf6'],
  },
  {
    eco: 'A20',
    name: 'English Opening: Reversed Sicilian',
    viName: 'Khai cuộc Anh: Sicilian Đảo ngược',
    description: 'Trắng chơi cấu trúc Sicilian với lợi thế đi trước một nhịp.',
    moves: ['c4', 'e5'],
  },
  {
    eco: 'A30',
    name: 'English Opening: Symmetrical',
    viName: 'Khai cuộc Anh Đối xứng',
    description: 'Cấu trúc cân bằng giàu tính chiến lược cho cả hai bên.',
    moves: ['c4', 'c5'],
  },
  {
    eco: 'A40',
    name: "Queen's Pawn Game",
    viName: 'Khai cuộc Tốt Hậu',
    description: 'Chiếm trung tâm chắc chắn và mở đường cho Tượng ô đen.',
    moves: ['d4'],
  },
  {
    eco: 'A45',
    name: 'Indian Defense',
    viName: 'Phòng thủ Ấn Độ',
    description: 'Đen ngăn Trắng lập cặp tốt trung tâm e4-d4 bằng Mã f6.',
    moves: ['d4', 'Nf6'],
  },
  {
    eco: 'A80',
    name: 'Dutch Defense',
    viName: 'Phòng thủ Hà Lan',
    description: 'Đen chủ động kiểm soát ô e4 và chuẩn bị tấn công cánh Vua.',
    moves: ['d4', 'f5'],
  },

  // --- B: Semi-Open Games ---
  {
    eco: 'B00',
    name: "King's Pawn Opening",
    viName: 'Khai cuộc Tốt Vua',
    description: 'Chiếm trung tâm ngay lập tức và mở đường cho Hậu cùng Tượng f1.',
    moves: ['e4'],
  },
  {
    eco: 'B01',
    name: 'Scandinavian Defense',
    viName: 'Phòng thủ Scandinavia',
    description: 'Đen lập tức thách thức tốt e4 để mở cột d cho quân nặng.',
    moves: ['e4', 'd5'],
  },
  {
    eco: 'B02',
    name: "Alekhine's Defense",
    viName: 'Phòng thủ Alekhine',
    description: 'Khiêu khích tốt Trắng tiến lên để phản công vào cấu trúc dâng cao.',
    moves: ['e4', 'Nf6'],
  },
  {
    eco: 'B06',
    name: 'Modern Defense',
    viName: 'Phòng thủ Hiện đại',
    description: 'Triển khai Tượng g7 tạo áp lực dài hạn dọc đường chéo lớn.',
    moves: ['e4', 'g6'],
  },
  {
    eco: 'B07',
    name: 'Pirc Defense',
    viName: 'Phòng thủ Pirc',
    description: 'Hệ thống siêu hiện đại mời gọi Trắng dựng trung tâm rồi công phá.',
    moves: ['e4', 'd6', 'd4', 'Nf6'],
  },
  {
    eco: 'B10',
    name: 'Caro-Kann Defense',
    viName: 'Phòng thủ Caro-Kann',
    description: 'Phòng thủ cực kỳ vững chắc chuẩn bị đẩy d5 với cấu trúc tốt đẹp.',
    moves: ['e4', 'c6'],
  },
  {
    eco: 'B12',
    name: 'Caro-Kann Defense: Advance',
    viName: 'Caro-Kann: Biến Đẩy tốt',
    description: 'Trắng giành không gian trung tâm; Đen phản công với c5 hoặc Bf5.',
    moves: ['e4', 'c6', 'd4', 'd5', 'e5'],
  },
  {
    eco: 'B13',
    name: 'Caro-Kann Defense: Exchange',
    viName: 'Caro-Kann: Biến Đổi tốt',
    description: 'Thế cờ thoáng đãng với cơ hội tấn công cân bằng trên cột mở.',
    moves: ['e4', 'c6', 'd4', 'd5', 'exd5', 'cxd5'],
  },
  {
    eco: 'B18',
    name: 'Caro-Kann Defense: Classical',
    viName: 'Caro-Kann Cổ điển',
    description: 'Đen phát triển Tượng f5 ra ngoài chuỗi tốt trước khi củng cố e6.',
    moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'],
  },
  {
    eco: 'B20',
    name: 'Sicilian Defense',
    viName: 'Phòng thủ Sicilian',
    description: 'Vũ khí phản công sắc bén nhất chống 1.e4, tạo thế trận bất đối xứng.',
    moves: ['e4', 'c5'],
  },
  {
    eco: 'B22',
    name: 'Sicilian Defense: Alapin',
    viName: 'Sicilian: Biến Alapin',
    description: 'Trắng chuẩn bị d4 để xây dựng trung tâm tốt cổ điển.',
    moves: ['e4', 'c5', 'c3'],
  },
  {
    eco: 'B23',
    name: 'Sicilian Defense: Closed',
    viName: 'Sicilian Đóng',
    description: 'Trắng tránh các biến chiến thuật phức tạp sớm, tập trung cánh Vua.',
    moves: ['e4', 'c5', 'Nc3'],
  },
  {
    eco: 'B27',
    name: 'Sicilian Defense: Open Setup',
    viName: 'Sicilian Mở',
    description: 'Trắng sẵn sàng mở trung tâm với d4 tạo thế trận đôi công mãnh liệt.',
    moves: ['e4', 'c5', 'Nf3'],
  },
  {
    eco: 'B30',
    name: 'Sicilian Defense: Rossolimo / Old Sicilian',
    viName: 'Sicilian Cổ điển',
    description: 'Đen kiểm soát ô d4 vững chắc bằng Mã c6.',
    moves: ['e4', 'c5', 'Nf3', 'Nc6'],
  },
  {
    eco: 'B32',
    name: 'Sicilian Defense: Open',
    viName: 'Sicilian Mở Chính tuyến',
    description: 'Đổi tốt cánh lấy tốt trung tâm, mở cột c cho Đen và không gian cho Trắng.',
    moves: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4'],
  },
  {
    eco: 'B50',
    name: 'Sicilian Defense: Modern',
    viName: 'Sicilian Hiện đại',
    description: 'Đen chuẩn bị d6 và Nf6, dẫn tới Najdorf hoặc Dragon.',
    moves: ['e4', 'c5', 'Nf3', 'd6'],
  },
  {
    eco: 'B54',
    name: 'Sicilian Defense: Open Main Line',
    viName: 'Sicilian Mở: Đường chính',
    description: 'Thế trận chiến thuật sắc lẹm với triển khai nhanh cho cả hai bên.',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3'],
  },
  {
    eco: 'B70',
    name: 'Sicilian Defense: Dragon',
    viName: 'Sicilian: Biến Rồng (Dragon)',
    description: 'Tượng g7 của Đen phun lửa dọc đường chéo h8-a1 tạo cuộc đua chiếu hết.',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6'],
  },
  {
    eco: 'B90',
    name: 'Sicilian Defense: Najdorf',
    viName: 'Sicilian: Biến Najdorf',
    description: 'Đỉnh cao lý thuyết cờ vua hiện đại — ngăn Bb5/Nb5 và chuẩn bị e5/b5.',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
  },

  // --- C: Open Games & French Defense ---
  {
    eco: 'C00',
    name: 'French Defense',
    viName: 'Phòng thủ Pháp',
    description: 'Cấu trúc tốt chắc chắn bảo vệ d5, dẫn đến cuộc chiến phá vỡ chuỗi tốt.',
    moves: ['e4', 'e6'],
  },
  {
    eco: 'C02',
    name: 'French Defense: Advance',
    viName: 'Phòng thủ Pháp: Biến Đẩy tốt',
    description: 'Trắng khóa trung tâm; Đen phản công vào gốc chuỗi tốt d4 bằng c5.',
    moves: ['e4', 'e6', 'd4', 'd5', 'e5'],
  },
  {
    eco: 'C10',
    name: 'French Defense: Paulsen / Classical',
    viName: 'Phòng thủ Pháp Cổ điển',
    description: 'Trắng bảo vệ e4 bằng Mã c3, giữ tối đa áp lực trung tâm.',
    moves: ['e4', 'e6', 'd4', 'd5', 'Nc3'],
  },
  {
    eco: 'C15',
    name: 'French Defense: Winawer',
    viName: 'Phòng thủ Pháp: Biến Winawer',
    description: 'Đen ghim Mã c3 tạo áp lực kép lên trung tâm Trắng.',
    moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Bb4'],
  },
  {
    eco: 'C20',
    name: 'Open Game',
    viName: 'Thế cờ Mở',
    description: 'Cả hai bên đối đầu trực diện ở trung tâm cho lối chơi năng động.',
    moves: ['e4', 'e5'],
  },
  {
    eco: 'C25',
    name: 'Vienna Game',
    viName: 'Khai cuộc Vienna',
    description: 'Triển khai Mã c3 trước để chuẩn bị đẩy f4 đầy uy lực.',
    moves: ['e4', 'e5', 'Nc3'],
  },
  {
    eco: 'C30',
    name: "King's Gambit",
    viName: 'Gambit Vua',
    description: 'Thí tốt cánh Vua để mở cột f và xây dựng trung tâm áp đảo.',
    moves: ['e4', 'e5', 'f4'],
  },
  {
    eco: 'C42',
    name: "Petrov's Defense",
    viName: 'Phòng thủ Petrov',
    description: 'Đen phản công ngay vào tốt e4 thay vì phòng thủ thụ động.',
    moves: ['e4', 'e5', 'Nf3', 'Nf6'],
  },
  {
    eco: 'C44',
    name: 'Scotch Game',
    viName: 'Khai cuộc Scotland',
    description: 'Trắng mở trung tâm ngay nước thứ 3 để giành không gian hoạt động.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4'],
  },
  {
    eco: 'C45',
    name: 'Scotch Game: Main Line',
    viName: 'Khai cuộc Scotland: Đường chính',
    description: 'Thế cờ mở thoáng đãng với nhiều đòn chiến thuật ở trung tâm.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4'],
  },
  {
    eco: 'C46',
    name: 'Three Knights / Four Knights',
    viName: 'Khai cuộc Mã Cổ điển',
    description: 'Phát triển đều các quân nhẹ kiểm soát bốn ô trung tâm.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3'],
  },
  {
    eco: 'C47',
    name: 'Four Knights Game',
    viName: 'Khai cuộc Bốn Mã',
    description: 'Thế trận đối xứng chặt chẽ, chuẩn bị cho đòn chuyển hóa trung tâm.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6'],
  },
  {
    eco: 'C50',
    name: 'Italian Game',
    viName: 'Khai cuộc Ý (Italian Game)',
    description: 'Tượng c4 nhắm thẳng vào ô yếu f7 của Đen ngay từ khai cuộc.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
  },
  {
    eco: 'C53',
    name: 'Italian Game: Giuoco Piano',
    viName: 'Khai cuộc Ý: Giuoco Piano',
    description: 'Cả hai Tượng chiếm đường chéo trung tâm; chiến lược tinh tế với c3-d4.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'],
  },
  {
    eco: 'C55',
    name: 'Italian Game: Two Knights Defense',
    viName: 'Phòng thủ Hai Mã',
    description: 'Đen phản công ngay vào e4, sẵn sàng cho những pha đôi công sắc bén.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'],
  },
  {
    eco: 'C60',
    name: 'Ruy Lopez (Spanish Opening)',
    viName: 'Khai cuộc Tây Ban Nha (Ruy Lopez)',
    description: 'Khai cuộc kinh điển của các nhà vô địch thế giới — tạo áp lực lâu dài lên e5.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
  },
  {
    eco: 'C65',
    name: 'Ruy Lopez: Berlin Defense',
    viName: 'Ruy Lopez: Phòng thủ Berlin',
    description: 'Bức tường thép nổi tiếng ở cấp Đại kiện tướng với tàn cuộc bền bỉ.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6'],
  },
  {
    eco: 'C70',
    name: 'Ruy Lopez: Morphy Defense',
    viName: 'Ruy Lopez: Phòng thủ Morphy',
    description: 'Đen đẩy a6 hỏi thăm Tượng b5 và mở rộng không gian cánh Hậu.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6'],
  },
  {
    eco: 'C78',
    name: 'Ruy Lopez: Closed / Archangel',
    viName: 'Ruy Lopez: Biến Đóng',
    description: 'Tượng lùi về a4 duy trì sức ép bền bỉ dọc đường chéo a4-e8.',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O'],
  },

  // --- D: Closed & Semi-Closed Games ---
  {
    eco: 'D00',
    name: "Queen's Pawn: Closed",
    viName: 'Thế cờ Đóng Tốt Hậu',
    description: 'Hai tốt trung tâm khóa chặt nhau, tạo trận chiến chiến lược sâu sắc.',
    moves: ['d4', 'd5'],
  },
  {
    eco: 'D02',
    name: 'London System',
    viName: 'Hệ thống London',
    description: 'Trắng dựng kim tự tháp tốt chắc chắn với Tượng f4 linh hoạt.',
    moves: ['d4', 'd5', 'Bf4'],
  },
  {
    eco: 'D06',
    name: "Queen's Gambit",
    viName: 'Gambit Hậu (Queen’s Gambit)',
    description: 'Trắng dùng tốt cánh c4 công phá trung tâm d5 để kiểm soát không gian.',
    moves: ['d4', 'd5', 'c4'],
  },
  {
    eco: 'D10',
    name: 'Slav Defense',
    viName: 'Phòng thủ Slav',
    description: 'Đen bảo vệ d5 bằng c6 giữ cho Tượng c8 luôn thông thoáng.',
    moves: ['d4', 'd5', 'c4', 'c6'],
  },
  {
    eco: 'D20',
    name: "Queen's Gambit Accepted",
    viName: 'Gambit Hậu Chấp nhận',
    description: 'Đen ăn tốt c4 và chơi phản công năng động nhắm vào trung tâm Trắng.',
    moves: ['d4', 'd5', 'c4', 'dxc4'],
  },
  {
    eco: 'D30',
    name: "Queen's Gambit Declined",
    viName: 'Gambit Hậu Từ chối',
    description: 'Hệ thống cổ điển bền bỉ nhất chống Gambit Hậu với cấu trúc e6-d5.',
    moves: ['d4', 'd5', 'c4', 'e6'],
  },
  {
    eco: 'D37',
    name: "Queen's Gambit Declined: Classical",
    viName: 'Gambit Hậu Từ chối: Cổ điển',
    description: 'Triển khai đầy đủ cả hai Mã, tạo thế trận chuẩn mực cấp giải đấu.',
    moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Nf3'],
  },
  {
    eco: 'D80',
    name: 'Grünfeld Defense',
    viName: 'Phòng thủ Grünfeld',
    description: 'Đen nhường trung tâm lớn rồi tấn công dồn dập bằng Tượng g7 và c5.',
    moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5'],
  },

  // --- E: Indian Defenses ---
  {
    eco: 'E00',
    name: 'Catalan / Indian Setup',
    viName: 'Hệ thống Ấn Độ / Catalan',
    description: 'Trắng kết hợp d4-c4 kiểm soát trung tâm cánh Hậu.',
    moves: ['d4', 'Nf6', 'c4', 'e6'],
  },
  {
    eco: 'E01',
    name: 'Catalan Opening',
    viName: 'Khai cuộc Catalan',
    description: 'Tượng g2 gây áp lực bền bỉ kéo dài suốt trung cuộc đến tàn cuộc.',
    moves: ['d4', 'Nf6', 'c4', 'e6', 'g3'],
  },
  {
    eco: 'E20',
    name: 'Nimzo-Indian Defense',
    viName: 'Phòng thủ Nimzo-Ấn Độ',
    description: 'Tượng b4 ghim Mã c3, kiểm soát hoàn hảo ô chiến lược e4.',
    moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'],
  },
  {
    eco: 'E60',
    name: "King's Indian Defense",
    viName: 'Phòng thủ Ấn Độ Cánh Vua',
    description: 'Khai cuộc phản công bùng nổ — Đen chuẩn bị đột phá e5 hoặc f5.',
    moves: ['d4', 'Nf6', 'c4', 'g6'],
  },
  {
    eco: 'E70',
    name: "King's Indian Defense: Classical",
    viName: 'Ấn Độ Cánh Vua Cổ điển',
    description: 'Trắng dựng trung tâm e4-d4 đồ sộ; Đen chuẩn bị tổng công kích cánh Vua.',
    moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'],
  },
];

/**
 * Finds the deepest matching ECO opening for the given SAN move sequence.
 */
export function detectOpening(sanHistory: string[]): OpeningInfo | null {
  if (sanHistory.length === 0) return null;

  let bestMatch: OpeningCatalogEntry | null = null;
  for (const entry of OPENING_CATALOG) {
    if (entry.moves.length > sanHistory.length) continue;
    let matches = true;
    for (let i = 0; i < entry.moves.length; i++) {
      if (sanHistory[i] !== entry.moves[i]) {
        matches = false;
        break;
      }
    }
    if (matches && (!bestMatch || entry.moves.length > bestMatch.moves.length)) {
      bestMatch = entry;
    }
  }

  if (!bestMatch) return null;
  return {
    eco: bestMatch.eco,
    name: bestMatch.name,
    viName: bestMatch.viName,
    description: bestMatch.description,
  };
}

/**
 * Polyglot-style GM opening book move lookup by SAN sequence.
 * Returns candidate strong master SAN moves from the current sequence.
 */
const GM_BOOK_LINES: string[][] = [
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Nxe4', 'd4', 'Nd6'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd3', 'Bc5', 'O-O', 'd6'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6', 'Nxc6', 'bxc6'],
  ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e5'],
  ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7'],
  ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'e5'],
  ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'a6'],
  ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'e5', 'Nfd7', 'f4', 'c5'],
  ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Bb4', 'e5', 'c5', 'a3', 'Bxc3+'],
  ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6'],
  ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6', 'Be2'],
  ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3'],
  ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'Bf5'],
  ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5'],
  ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'e3', 'O-O', 'Bd3', 'd5'],
  ['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'Be7', 'Nf3', 'O-O'],
  ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'c5', 'c3', 'Nc6', 'Nd2'],
  ['c4', 'e5', 'Nc3', 'Nf6', 'Nf3', 'Nc6', 'g3', 'd5'],
  ['Nf3', 'd5', 'g3', 'Nf6', 'Bg2', 'c6', 'O-O', 'Bf5'],
];

export function getBookMove(sanHistory: string[]): string | null {
  const candidates: string[] = [];
  for (const line of GM_BOOK_LINES) {
    if (line.length <= sanHistory.length) continue;
    let matches = true;
    for (let i = 0; i < sanHistory.length; i++) {
      if (line[i] !== sanHistory[i]) {
        matches = false;
        break;
      }
    }
    if (matches) {
      candidates.push(line[sanHistory.length]);
    }
  }
  if (candidates.length === 0) return null;
  // Deterministic-friendly variety: pick weighted random from valid master continuations
  return candidates[Math.floor(Math.random() * candidates.length)];
}
