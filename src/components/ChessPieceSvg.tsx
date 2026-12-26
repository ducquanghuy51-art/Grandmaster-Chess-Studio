import React, { useId, useMemo } from 'react';
import type { PieceSymbol } from 'chess.js';
import type { PieceStyleId } from '../types/chess';
import { computePieceVisualPalette, type PieceVisualPalette } from '../utils/colorContrast';

export interface ChessPieceSvgProps {
  type: PieceSymbol;
  customColor: string;
  styleId: PieceStyleId;
  className?: string;
}

export const PIECE_STYLE_OPTIONS: Array<{
  id: PieceStyleId;
  name: string;
  description: string;
}> = [
  { id: 'staunton', name: 'Staunton Hoàng Gia', description: 'Điêu khắc chuẩn FIDE tinh xảo' },
  { id: 'modern-flat', name: 'Art Deco Kiến Trúc', description: 'Đa diện hình học đẳng cấp' },
  { id: 'neo-artistic', name: 'Hoàng Kim Baroque', description: 'Hoa văn chạm khắc nghệ thuật' },
];

interface GradientIds {
  body: string;
  base: string;
  orb: string;
}

/**
 * 1. STAUNTON HOÀNG GIA (House of Staunton Masterpiece)
 * 100x100 high-precision coordinate system with sculptural lighting gradients,
 * fine filigree collar rings, radial finial pearls, and anatomical Knight bust.
 */
function renderStaunton(type: PieceSymbol, p: PieceVisualPalette, g: GradientIds) {
  const sw = 2.9;
  const fine = 1.65;
  const micro = 1.25;
  const bodyFill = `url(#${g.body})`;
  const baseFill = `url(#${g.base})`;
  const orbFill = `url(#${g.orb})`;

  switch (type) {
    case 'k':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Beveled Imperial Maltese Cross Finial */}
          <path
            d="M47.6 10.2 L46.2 7.5 L53.8 7.5 L52.4 10.2 L52.4 12.6 L56.8 11.4 L56.8 17.2 L52.4 16 L52.4 21.8 L47.6 21.8 L47.6 16 L43.2 17.2 L43.2 11.4 L47.6 12.6 Z"
            fill={bodyFill}
            strokeWidth={2.4}
          />
          <circle cx="50" cy="14.3" r="1.4" fill={p.innerDetail} stroke="none" />

          {/* Central Imperial Crown Dome */}
          <path
            d="M50 22 C43 22 40.5 27.5 42.2 35.5 C44.5 42 47.5 46.5 50 49.5 C52.5 46.5 55.5 42 57.8 35.5 C59.5 27.5 57 22 50 22 Z"
            fill={bodyFill}
          />

          {/* Sculpted Twin Crown Lobes & Regal Mantle */}
          <path
            d="M27.5 72.5 C27.5 72.5 16.5 60 18.5 46.5 C20.4 33.8 33.5 29.8 43.2 37.5 C46.8 40.3 48.8 44.5 50 49.5 C51.2 44.5 53.2 40.3 56.8 37.5 C66.5 29.8 79.6 33.8 81.5 46.5 C83.5 60 72.5 72.5 72.5 72.5 Z"
            fill={bodyFill}
          />
          {/* Left Specular Crown Highlight & Right Sculpted Depth */}
          <path
            d="M23.5 47.5 C24.8 39 32.2 35.5 39.2 39.2"
            fill="none"
            stroke={p.highlight}
            strokeWidth={2.1}
            opacity={p.isLight ? 0.85 : 0.42}
          />
          <path
            d="M46.8 26.5 C45 29.5 45.2 34.5 47.2 39.5"
            fill="none"
            stroke={p.highlight}
            strokeWidth={1.6}
            opacity={p.isLight ? 0.8 : 0.4}
          />
          {/* Engraved Crown Ribbing */}
          <path
            d="M27.8 54.5 C34.5 49.5 42.5 49.5 50 53 C57.5 49.5 65.5 49.5 72.2 54.5"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          <path
            d="M50 24.5 V53"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={micro}
            opacity={0.75}
          />

          {/* Triple-Tier Turned Imperial Pedestal Base */}
          <path
            d="M26 70.5 C37 65.2 63 65.2 74 70.5 L76.5 77.5 C64 72.8 36 72.8 23.5 77.5 Z"
            fill={baseFill}
          />
          <path
            d="M23.5 77.5 C36 73 64 73 76.5 77.5 L79.5 85 C65 89.2 35 89.2 20.5 85 Z"
            fill={bodyFill}
          />
          <path
            d="M20.5 85 C35 89.2 65 89.2 79.5 85 L81.5 90.2 C65.5 94 34.5 94 18.5 90.2 Z"
            fill={baseFill}
          />
          {/* Filigree Collar Beads */}
          <path d="M27.5 73.5 C39 69.2 61 69.2 72.5 73.5" fill="none" stroke={p.innerDetail} strokeWidth={micro} />
          <circle cx="50" cy="70.2" r="1.45" fill={p.innerDetail} stroke="none" />
          <circle cx="38" cy="71.1" r="1.15" fill={p.innerDetail} stroke="none" />
          <circle cx="62" cy="71.1" r="1.15" fill={p.innerDetail} stroke="none" />
        </g>
      );

    case 'q':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* 5-Spire Imperial Coronet Body */}
          <path
            d="M22.5 64.5 L14.5 31.5 L31.2 52.5 L32 23.5 L43.2 49.5 L50 19.5 L56.8 49.5 L68 23.5 L68.8 52.5 L85.5 31.5 L77.5 64.5 C64 60 36 60 22.5 64.5 Z"
            fill={bodyFill}
          />
          {/* 5 Radial Pearl Finials */}
          <circle cx="13.8" cy="28.5" r="4.3" fill={orbFill} strokeWidth={2.5} />
          <circle cx="31.5" cy="20.2" r="4.5" fill={orbFill} strokeWidth={2.5} />
          <circle cx="50" cy="16" r="5" fill={orbFill} strokeWidth={2.6} />
          <circle cx="68.5" cy="20.2" r="4.5" fill={orbFill} strokeWidth={2.5} />
          <circle cx="86.2" cy="28.5" r="4.3" fill={orbFill} strokeWidth={2.5} />

          {/* Coronet Specular Ribs & Jewel Studs */}
          <path
            d="M34.2 31.5 L41.5 52 M49.5 24 L46.2 53"
            fill="none"
            stroke={p.highlight}
            strokeWidth={1.6}
            opacity={p.isLight ? 0.78 : 0.38}
          />
          <path
            d="M24.2 59 C36.5 54.5 63.5 54.5 75.8 59"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          {/* Engraved Tiara Jewels */}
          <polygon points="50,53.2 52.4,56 50,58.8 47.6,56" fill={p.innerDetail} stroke="none" />
          <circle cx="37.5" cy="56.8" r="1.4" fill={p.innerDetail} stroke="none" />
          <circle cx="62.5" cy="56.8" r="1.4" fill={p.innerDetail} stroke="none" />
          <circle cx="28" cy="58.6" r="1.15" fill={p.innerDetail} stroke="none" />
          <circle cx="72" cy="58.6" r="1.15" fill={p.innerDetail} stroke="none" />

          {/* Graceful Flared Waist & 3-Tier Turned Pedestal */}
          <path
            d="M22.5 64.5 C24.5 69.5 27.5 71.5 26 77 C39 73.2 61 73.2 74 77 C72.5 71.5 75.5 69.5 77.5 64.5 C64 60.2 36 60.2 22.5 64.5 Z"
            fill={baseFill}
          />
          <path
            d="M25.5 77 C39 73.2 61 73.2 74.5 77 L79 84.8 C64.5 88.8 35.5 88.8 21 84.8 Z"
            fill={bodyFill}
          />
          <path
            d="M21 84.8 C35.5 88.8 64.5 88.8 79 84.8 L81.5 90.2 C65 93.8 35 93.8 18.5 90.2 Z"
            fill={baseFill}
          />
          <path d="M27.5 70.5 C39.5 67 60.5 67 72.5 70.5" fill="none" stroke={p.innerDetail} strokeWidth={micro} />
        </g>
      );

    case 'r':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Fortified Castle Turret Battlements */}
          <path
            d="M24 18 H34.5 V25 H43.5 V18 H56.5 V25 H65.5 V18 H76 V33.5 H24 Z"
            fill={bodyFill}
          />
          {/* Corbelled Parapet Cornice */}
          <path d="M24 33.5 L31.5 40.5 H68.5 L76 33.5 Z" fill={baseFill} />

          {/* Tapered Masonry Tower Shaft */}
          <path d="M31.5 40.5 L29 72.5 H71 L68.5 40.5 Z" fill={bodyFill} />

          {/* Architectural Stonework, Pilaster Fluting & Arrow-Slit */}
          <path
            d="M36 44.5 V68.5"
            fill="none"
            stroke={p.highlight}
            strokeWidth={2.2}
            opacity={p.isLight ? 0.85 : 0.4}
          />
          <path
            d="M63.5 44.5 V68.5"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={micro}
            opacity={0.6}
          />
          {/* Arched Lancet Arrow-Slit Window */}
          <path
            d="M47.2 60.5 V50.5 C47.2 48.2 52.8 48.2 52.8 50.5 V60.5 Z"
            fill={p.innerDetail}
            stroke="none"
            opacity={0.85}
          />
          {/* Subtle Horizontal Stone Courses */}
          <path
            d="M27 29.5 H73 M30.5 47 H42 M58 47 H69.5 M29.8 64.5 H70.2"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={micro}
            opacity={0.55}
          />

          {/* Heavy Stepped Fortress Plinth */}
          <path d="M29 72.5 L23.5 78.5 H76.5 L71 72.5 Z" fill={baseFill} />
          <path d="M21 78.5 H79 V84.5 H21 Z" fill={bodyFill} />
          <path d="M18 84.5 H82 V90.5 H18 Z" fill={baseFill} />
        </g>
      );

    case 'b':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Flowing Ecclesiastical Ribbons / Base Sash */}
          <path
            d="M21 82.5 C29.5 79.5 42.5 83 50 77.5 C57.5 83 70.5 79.5 79 82.5 C82.5 84 84 87 82.2 89.2 C80.5 91.2 77 90.8 73.5 89.5 C64.5 86.2 55.5 89 50 85.2 C44.5 89 35.5 86.2 26.5 89.5 C23 90.8 19.5 91.2 17.8 89.2 C16 87 17.5 84 21 82.5 Z"
            fill={baseFill}
          />

          {/* Sculpted Ecclesiastical Miter & Flared Column */}
          <path
            d="M34.5 73 C39.5 77.2 60.5 77.2 65.5 73 C66.2 69.8 65.2 67.5 65.2 67.5 C65.2 63 60.5 60 60.5 60 C72.5 55.2 73.5 34.5 50 22.8 C26.5 34.5 27.5 55.2 39.5 60 C39.5 60 34.8 63 34.8 67.5 C34.8 67.5 33.8 69.8 34.5 73 Z"
            fill={bodyFill}
          />

          {/* Luminous Pearl Finial */}
          <circle cx="50" cy="17.2" r="5.2" fill={orbFill} strokeWidth={2.6} />

          {/* Authentic Miter Cleft Slash & Inner Heraldic Cross */}
          <path
            d="M64.2 31.8 L54.2 42.2"
            fill="none"
            stroke={p.stroke}
            strokeWidth={3.1}
          />
          <path
            d="M46.5 35.5 V47.5 M41.2 41.2 H51.8"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={2.1}
          />
          {/* Left Miter Specular Crescent */}
          <path
            d="M35.5 46.5 C34.2 38.2 38.5 31.5 46 27.2"
            fill="none"
            stroke={p.highlight}
            strokeWidth={2}
            opacity={p.isLight ? 0.85 : 0.42}
          />

          {/* Ornate Beaded Collar & Robe Filigree */}
          <path d="M39.5 60.2 H60.5" fill="none" stroke={p.innerDetail} strokeWidth={fine} />
          <path d="M35.2 67.5 H64.8" fill="none" stroke={p.innerDetail} strokeWidth={fine} />
          <circle cx="50" cy="63.8" r="1.45" fill={p.innerDetail} stroke="none" />
          <circle cx="42.5" cy="63.8" r="1.1" fill={p.innerDetail} stroke="none" />
          <circle cx="57.5" cy="63.8" r="1.1" fill={p.innerDetail} stroke="none" />
        </g>
      );

    case 'n':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Background Secondary Ear for 3D Depth */}
          <path d="M40.5 22 L43.5 13 L49.5 19.5 Z" fill={baseFill} strokeWidth={2.5} />

          {/* Heroic Arched Stallion Bust & Layered Flowing Mane */}
          <path
            d="M27.5 76.5 C28 63 39.5 58 43.2 48.5 C38 50.5 34 55 29 57.5 C24.5 59.8 19.5 58.5 18 54.5 C17 51.5 19 48.8 21.5 46.8 C20 45.2 19.8 42.8 21.5 40.5 C25 35.5 30.8 29.5 34.5 25 C34.2 21.5 35.5 16.5 37.5 14 C40.2 14.8 42.5 18.2 44.5 20.5 C48 19.5 52 19.5 55.8 20.8 C69.5 25.5 79.5 40.5 78.2 66.5 L77 76.5 Z"
            fill={bodyFill}
          />

          {/* Layered Sculpted Flowing Mane Locks (Artistic Shading) */}
          <path
            d="M52.5 20.8 C64.8 24.8 73.5 38.5 72.8 66 L71.5 76.5 H77 L78.2 66.5 C79.5 40.5 69.5 25.5 55.8 20.8 Z"
            fill={baseFill}
            stroke="none"
          />
          <path
            d="M54.5 23.5 C64.2 28.5 70.5 39.5 71 54.5 M58.2 31.2 C65.8 36.8 69.2 46.5 69.2 61 M60.8 41.2 C66.2 47.2 68.5 56.5 67.5 70.5"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={fine}
          />

          {/* Expressive Anatomical Head, Bridle & Cheek Contours */}
          <path
            d="M44.2 38.5 C48.5 41.5 49.5 46.5 45.8 51.5"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          <path
            d="M27.8 47.5 C31.5 45.2 37.2 44.8 42.5 46.5"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={micro}
            opacity={0.85}
          />
          {/* Left Forehead & Chest Specular Sheen */}
          <path
            d="M25.5 42.5 C28.8 36.5 33.8 30.8 38.8 26.8 M33.5 72.5 C35 64 43 59.5 47.5 53.5"
            fill="none"
            stroke={p.highlight}
            strokeWidth={1.8}
            opacity={p.isLight ? 0.85 : 0.4}
          />
          {/* Expressive Almond Eye & Curved Nostril */}
          <ellipse cx="35.5" cy="34.2" rx="2.6" ry="1.8" transform="rotate(-18 35.5 34.2)" fill={p.innerDetail} stroke="none" />
          <circle cx="34.8" cy="33.6" r="0.7" fill={p.highlight} stroke="none" />
          <path d="M22.2 50.8 C23.8 49.5 25.6 50.2 25.2 52" fill="none" stroke={p.innerDetail} strokeWidth={1.7} />

          {/* Stepped Turned Staunton Pedestal Base */}
          <path d="M25.5 76.5 H77 L79.5 83.2 H21.5 Z" fill={baseFill} />
          <path d="M19 83.2 H82 L83 90.2 H18 Z" fill={bodyFill} />
          <path d="M22 86.8 H79" fill="none" stroke={p.innerDetail} strokeWidth={micro} />
        </g>
      );

    case 'p':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Concave Hourglass Pawn Body */}
          <path
            d="M41.5 42.5 C37 46 34.8 50.8 35.5 55.8 C36.2 60.8 39.2 63.8 39.2 63.8 C30.5 67.5 24 75.5 23 83.5 H77 C76 75.5 69.5 67.5 60.8 63.8 C60.8 63.8 63.8 60.8 64.5 55.8 C65.2 50.8 63 46 58.5 42.5 Z"
            fill={bodyFill}
          />

          {/* Luminous Turned Head Sphere */}
          <circle cx="50" cy="31.5" r="11.2" fill={orbFill} />
          {/* Specular Crescent on Orb */}
          <path
            d="M43.2 29.5 C43.5 25.5 46.5 23.2 50.2 23"
            fill="none"
            stroke={p.highlight}
            strokeWidth={2.2}
            opacity={p.isLight ? 0.9 : 0.45}
          />

          {/* Crisp Turned Collar Ring */}
          <rect x="36.5" y="42" width="27" height="5.2" rx="2.6" fill={baseFill} strokeWidth={2.4} />
          {/* Graceful Left Body Sheen */}
          <path
            d="M32 79 C33.8 73 37.8 68.5 42.8 66.2"
            fill="none"
            stroke={p.highlight}
            strokeWidth={1.9}
            opacity={p.isLight ? 0.8 : 0.36}
          />
          <path d="M39.5 63.8 H60.5" fill="none" stroke={p.innerDetail} strokeWidth={fine} />

          {/* Stepped Turned Pedestal Base */}
          <path d="M21 83.5 H79 L81.5 90.2 H18.5 Z" fill={baseFill} />
          <path d="M25.5 79.8 H74.5" fill="none" stroke={p.innerDetail} strokeWidth={micro} />
        </g>
      );
  }
}

/**
 * 2. ART DECO KIẾN TRÚC (Gatsby Faceted Geometric Sculpture)
 * Crisp architectural facets with split light/shadow planes, diamond finials,
 * fluted vertical ribs, and stepped Ziggurat monolith pedestals.
 */
function renderModernFlat(type: PieceSymbol, p: PieceVisualPalette, g: GradientIds) {
  const sw = 2.9;
  const fine = 1.75;
  const bodyFill = `url(#${g.body})`;
  const baseFill = `url(#${g.base})`;

  switch (type) {
    case 'k':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Geometric Diamond Cross Finial */}
          <polygon points="50,8 54.5,14 50,20 45.5,14" fill={bodyFill} strokeWidth={2.4} />
          <path d="M40.5 14 H59.5 M50 20 V26" fill="none" strokeWidth={3.1} />

          {/* Faceted Art Deco Cathedral Crown */}
          <polygon points="27,31 50,25 73,31 66,68 34,68" fill={bodyFill} />
          {/* Right Shaded Architectural Facet */}
          <polygon points="50,25 73,31 66,68 50,68" fill={baseFill} stroke="none" opacity={0.55} />
          <polygon points="27,31 50,25 73,31 66,68 34,68" fill="none" />

          {/* Vertical Deco Inlay Ribs & Central Chevron */}
          <path d="M50 26.5 V67.5 M38 33 L41 64 M62 33 L59 64" fill="none" stroke={p.innerDetail} strokeWidth={fine} />
          <polygon points="50,39 55,46 50,53 45,46" fill={p.innerDetail} stroke="none" opacity={0.85} />

          {/* Stepped Ziggurat Base */}
          <polygon points="27,68 73,68 76,77 24,77" fill={baseFill} />
          <polygon points="20,77 80,77 83,89.5 17,89.5" fill={bodyFill} />
          <line x1="25" y1="83.5" x2="75" y2="83.5" stroke={p.innerDetail} strokeWidth={1.4} />
        </g>
      );

    case 'q':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Starburst Art Deco Fan Crown */}
          <polygon points="17,31 32,48 36,22 50,45 64,22 68,48 83,31 73,68 27,68" fill={bodyFill} />
          <polygon points="50,45 64,22 68,48 83,31 73,68 50,68" fill={baseFill} stroke="none" opacity={0.5} />
          <polygon points="17,31 32,48 36,22 50,45 64,22 68,48 83,31 73,68 27,68" fill="none" />

          {/* Floating Diamond Finials */}
          <polygon points="17,22 20.5,26.5 17,31 13.5,26.5" fill={bodyFill} strokeWidth={2.2} />
          <polygon points="36,14.5 39.8,19 36,23.5 32.2,19" fill={bodyFill} strokeWidth={2.2} />
          <polygon points="50,11 54.5,16.5 50,22 45.5,16.5" fill={bodyFill} strokeWidth={2.3} />
          <polygon points="64,14.5 67.8,19 64,23.5 60.2,19" fill={bodyFill} strokeWidth={2.2} />
          <polygon points="83,22 86.5,26.5 83,31 79.5,26.5" fill={bodyFill} strokeWidth={2.2} />

          {/* Chevron Inlay */}
          <path d="M29.5 61 L50 53.5 L70.5 61" fill="none" stroke={p.innerDetail} strokeWidth={fine} />
          <circle cx="50" cy="61.5" r="2.2" fill={p.innerDetail} stroke="none" />

          {/* Stepped Ziggurat Base */}
          <polygon points="26,68 74,68 77,77.5 23,77.5" fill={baseFill} />
          <polygon points="19.5,77.5 80.5,77.5 83,89.5 17,89.5" fill={bodyFill} />
        </g>
      );

    case 'r':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Angular Deco Battlements */}
          <polygon points="22,18 35,18 35,27 44,27 44,18 56,18 56,27 65,27 65,18 78,18 78,36 22,36" fill={bodyFill} />
          <polygon points="28,36 72,36 69,70 31,70" fill={bodyFill} />
          <polygon points="50,36 72,36 69,70 50,70" fill={baseFill} stroke="none" opacity={0.5} />
          <polygon points="28,36 72,36 69,70 31,70" fill="none" />

          {/* Fluted Deco Monolith Ribs */}
          <path d="M39 41 V65 M50 41 V65 M61 41 V65" fill="none" stroke={p.innerDetail} strokeWidth={fine} />
          <line x1="25" y1="31.5" x2="75" y2="31.5" stroke={p.innerDetail} strokeWidth={1.5} />

          {/* Stepped Ziggurat Base */}
          <polygon points="25,70 75,70 78,79 22,79" fill={baseFill} />
          <polygon points="19,79 81,79 83.5,89.5 16.5,89.5" fill={bodyFill} />
        </g>
      );

    case 'b':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Diamond Crown Finial */}
          <polygon points="50,11 55.5,17.5 50,24 44.5,17.5" fill={bodyFill} strokeWidth={2.4} />

          {/* Faceted Architectural Obelisk Miter */}
          <polygon points="50,24 69,44 64,69 36,69 31,44" fill={bodyFill} />
          <polygon points="50,24 69,44 64,69 50,69" fill={baseFill} stroke="none" opacity={0.5} />
          <polygon points="50,24 69,44 64,69 36,69 31,44" fill="none" />

          {/* Crisp Bauhaus Diagonal Miter Cut & Center Spine */}
          <line x1="63" y1="37" x2="45" y2="55" stroke={p.stroke} strokeWidth={3.2} />
          <line x1="50" y1="28" x2="50" y2="65" stroke={p.innerDetail} strokeWidth={1.5} opacity={0.75} />

          {/* Stepped Ziggurat Base */}
          <polygon points="28,69 72,69 76,78.5 24,78.5" fill={baseFill} />
          <polygon points="20,78.5 80,78.5 83,89.5 17,89.5" fill={bodyFill} />
        </g>
      );

    case 'n':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Chrysler-Building Inspired Faceted Art Deco Stallion */}
          <polygon
            points="27,73 35,51 20,56 17,46 37,24 44,14 50,22 65,25 77,42 75,73"
            fill={bodyFill}
          />
          {/* Angular Shaded Mane Facet */}
          <polygon points="50,22 65,25 77,42 75,73 61,73 62,43" fill={baseFill} stroke="none" opacity={0.62} />
          <polygon
            points="27,73 35,51 20,56 17,46 37,24 44,14 50,22 65,25 77,42 75,73"
            fill="none"
          />
          {/* Geometric Mane Fins & Diamond Eye */}
          <path d="M53 28 L66 43 L64 68 M46 39 L34 51" fill="none" stroke={p.innerDetail} strokeWidth={fine} />
          <polygon points="39,33 42.5,35.5 39,38 35.5,35.5" fill={p.innerDetail} stroke="none" />

          {/* Stepped Ziggurat Base */}
          <polygon points="24,73 77,73 80,81 21,81" fill={baseFill} />
          <polygon points="18.5,81 82.5,81 84,89.5 17,89.5" fill={bodyFill} />
        </g>
      );

    case 'p':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Faceted Octagonal Jewel Head */}
          <polygon points="50,18 60,24 62,35 55,43 45,43 38,35 40,24" fill={bodyFill} />
          <polygon points="50,18 60,24 62,35 55,43 50,43" fill={baseFill} stroke="none" opacity={0.45} />
          <polygon points="50,18 60,24 62,35 55,43 45,43 38,35 40,24" fill="none" />

          {/* Collar Disk & Tapered Monolith Frustum */}
          <rect x="35" y="43" width="30" height="5.5" rx="2" fill={baseFill} strokeWidth={2.4} />
          <polygon points="39,48.5 61,48.5 72,76.5 28,76.5" fill={bodyFill} />
          <line x1="50" y1="51.5" x2="50" y2="73" stroke={p.innerDetail} strokeWidth={fine} />

          {/* Stepped Ziggurat Base */}
          <polygon points="22,76.5 78,76.5 81.5,89.5 18.5,89.5" fill={baseFill} />
          <line x1="25" y1="83.5" x2="75" y2="83.5" stroke={p.innerDetail} strokeWidth={1.4} />
        </g>
      );
  }
}

/**
 * 3. HOÀNG KIM BAROQUE (Imperial Filigree Sculpture)
 * Sweeping calligraphic S-curves, cathedral lancets, heraldic shields,
 * lotus-crest crowns, and sculpted Baroque plinths.
 */
function renderNeoArtistic(type: PieceSymbol, p: PieceVisualPalette, g: GradientIds) {
  const sw = 2.8;
  const fine = 1.65;
  const bodyFill = `url(#${g.body})`;
  const baseFill = `url(#${g.base})`;
  const orbFill = `url(#${g.orb})`;

  switch (type) {
    case 'k':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Heraldic Fleur-de-Lis & Spire Finial */}
          <path d="M50 8 L54.5 15.5 L50 23 L45.5 15.5 Z" fill={orbFill} strokeWidth={2.3} />
          <path d="M40 16.5 C43 13 46.5 14 50 17.5 C53.5 14 57 13 60 16.5" fill="none" strokeWidth={2.4} />

          {/* Sweeping Imperial Mantle & Cathedral Spire Crown */}
          <path
            d="M23.5 41.5 C29.5 30 41 26.5 50 32.5 C59 26.5 70.5 30 76.5 41.5 C72.5 55.5 65.5 64 65 73 H35 C34.5 64 27.5 55.5 23.5 41.5 Z"
            fill={bodyFill}
          />
          {/* Engraved Central Heraldic Shield & Filigree Cross */}
          <path
            d="M41.5 41.5 H58.5 V52.5 C58.5 58.5 50 63 50 63 C50 63 41.5 58.5 41.5 52.5 Z"
            fill={baseFill}
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          <path d="M50 44.5 V59.5 M44.5 50.5 H55.5" fill="none" stroke={p.innerDetail} strokeWidth={fine} />
          <path
            d="M28.5 43.5 C32 36 38.5 33.5 44 35.8"
            fill="none"
            stroke={p.highlight}
            strokeWidth={1.9}
            opacity={p.isLight ? 0.85 : 0.42}
          />

          {/* Scrolled Baroque Pedestal */}
          <path d="M25.5 73 C38 68.5 62 68.5 74.5 73 L79.5 82.5 C64 87 36 87 20.5 82.5 Z" fill={baseFill} />
          <path d="M20.5 82.5 C36 87 64 87 79.5 82.5 L82 90 C65 93.8 35 93.8 18 90 Z" fill={bodyFill} />
        </g>
      );

    case 'q':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Blooming Imperial Lotus Tiara */}
          <path
            d="M16 33.5 C25.5 44 33 44 37.5 24 C43 41 57 41 62.5 24 C67 44 74.5 44 84 33.5 C79 51.5 71 63 67.5 73 H32.5 C29 63 21 51.5 16 33.5 Z"
            fill={bodyFill}
          />
          {/* Floating Radiant Star-Pearls */}
          <circle cx="50" cy="17.5" r="4.8" fill={orbFill} strokeWidth={2.4} />
          <circle cx="37.5" cy="21" r="3.4" fill={orbFill} strokeWidth={2.2} />
          <circle cx="62.5" cy="21" r="3.4" fill={orbFill} strokeWidth={2.2} />

          {/* Calligraphic Filigree Necklace & Lotus Heart */}
          <path
            d="M32.5 53.5 C41 47 59 47 67.5 53.5 M35.5 62 C43 58 57 58 64.5 62"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          <path d="M50 40.5 L53.5 46 L50 51.5 L46.5 46 Z" fill={p.innerDetail} stroke="none" />

          {/* Scrolled Baroque Plinth */}
          <path d="M25 73 C38.5 68.5 61.5 68.5 75 73 L79.5 82.5 C64 87 36 87 20.5 82.5 Z" fill={baseFill} />
          <path d="M20.5 82.5 C36 87 64 87 79.5 82.5 L82 90 C65 93.8 35 93.8 18 90 Z" fill={bodyFill} />
        </g>
      );

    case 'r':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Gothic Cathedral Citadel with Flying-Buttress Wings */}
          <path
            d="M23 19 H35.5 L38.5 27.5 H61.5 L64.5 19 H77 V35.5 L68 42.5 V73 H32 V42.5 L23 35.5 Z"
            fill={bodyFill}
          />
          {/* Pointed Gothic Lancet Arch Window */}
          <path
            d="M42.5 66 V51.5 C42.5 45.5 50 41.5 50 41.5 C50 41.5 57.5 45.5 57.5 51.5 V66 Z"
            fill={baseFill}
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          <line x1="50" y1="43" x2="50" y2="65" stroke={p.innerDetail} strokeWidth={1.3} />
          <path d="M26.5 34.5 H73.5" fill="none" stroke={p.innerDetail} strokeWidth={fine} />

          {/* Carved Stepped Pedestal */}
          <path d="M25.5 73 H74.5 L79.5 82 H20.5 Z" fill={baseFill} />
          <path d="M18.5 82 H81.5 L83 90 H17 Z" fill={bodyFill} />
        </g>
      );

    case 'b':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Flame-Teardrop Gothic Miter */}
          <path
            d="M50 13.5 C66 26.5 74 43.5 67.5 63.5 C61 68.2 39 68.2 32.5 63.5 C26 43.5 34 26.5 50 13.5 Z"
            fill={bodyFill}
          />
          <circle cx="50" cy="12" r="3.6" fill={orbFill} strokeWidth={2.2} />

          {/* Sweeping Twin Filigree Scrolls & Star-Cross Heart */}
          <path
            d="M50 25 V54 M40 40.5 C45.5 37 54.5 37 60 40.5 M39.5 53.5 C45 50.5 55 50.5 60.5 53.5"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          <path
            d="M36 46 C34.5 36.5 39 27.5 46.5 21"
            fill="none"
            stroke={p.highlight}
            strokeWidth={1.9}
            opacity={p.isLight ? 0.85 : 0.42}
          />

          {/* Flowing Baroque Base */}
          <path d="M27 72 C40 66.5 60 66.5 73 72 L79.5 82.5 C64 86.5 36 86.5 20.5 82.5 Z" fill={baseFill} />
          <path d="M20.5 82.5 C36 86.5 64 86.5 79.5 82.5 L82 90 C65 93.8 35 93.8 18 90 Z" fill={bodyFill} />
        </g>
      );

    case 'n':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Heroic Armored Baroque Warhorse (Destrier) */}
          <path
            d="M26 74.5 C27 59 42.5 54 41.5 41 C34 43.5 27.5 49 22 47.5 C18.5 42 24 30 38.5 21.5 L43 14 L48.5 20.5 C67.5 22.5 78.5 39.5 75.5 74.5 Z"
            fill={bodyFill}
          />
          {/* Sweeping Wave-Banner Mane */}
          <path
            d="M49 21.5 C63.5 26 71.5 39 70 67.5 L69 74.5 H75.5 C78.5 39.5 67.5 22.5 48.5 20.5 Z"
            fill={baseFill}
            stroke="none"
          />
          {/* Ornamental Armor Chanfron & Mane Filigree */}
          <path
            d="M52.5 29 C62.5 34.5 67.5 46.5 66 66 M37.5 27.5 L26.5 40.5 M42 48 C48.5 51.5 53.5 58 55 69"
            fill="none"
            stroke={p.innerDetail}
            strokeWidth={fine}
          />
          <circle cx="38.5" cy="31.5" r="2.2" fill={p.innerDetail} stroke="none" />

          {/* Scrolled Baroque Pedestal */}
          <path d="M24 74.5 H76.5 L80 82.5 H20.5 Z" fill={baseFill} />
          <path d="M18.5 82.5 H82 L83.5 90 H17 Z" fill={bodyFill} />
        </g>
      );

    case 'p':
      return (
        <g stroke={p.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          {/* Teardrop Chalice Crown */}
          <path
            d="M50 18.5 C57.5 24 61 31.5 57.5 38.5 C54.5 43.2 45.5 43.2 42.5 38.5 C39 31.5 42.5 24 50 18.5 Z"
            fill={orbFill}
          />
          <path
            d="M38.5 46 C45 48.5 55 48.5 61.5 46 C64.5 57.5 70.5 66.5 75.5 75.5 H24.5 C29.5 66.5 35.5 57.5 38.5 46 Z"
            fill={bodyFill}
          />
          {/* Suspended Diamond Filigree Heart */}
          <polygon points="50,53 54,59.5 50,66 46,59.5" fill={p.innerDetail} stroke="none" opacity={0.85} />
          <path d="M35.5 46 H64.5" fill="none" stroke={p.stroke} strokeWidth={2.6} />

          {/* Arched Baroque Plinth */}
          <path d="M22.5 75.5 H77.5 L80.5 83 H19.5 Z" fill={baseFill} />
          <path d="M18.5 83 H81.5 L83 90 H17 Z" fill={bodyFill} />
        </g>
      );
  }
}

export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = React.memo(
  ({ type, customColor, styleId, className = 'w-full h-full' }) => {
    const rawId = useId();
    const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
    const palette = useMemo(() => computePieceVisualPalette(customColor), [customColor]);

    const gradIds: GradientIds = {
      body: `piece-body-${uid}`,
      base: `piece-base-${uid}`,
      orb: `piece-orb-${uid}`,
    };

    return (
      <svg
        viewBox="0 0 100 100"
        className={className}
        style={{
          filter: `drop-shadow(0 2.5px 3.5px ${palette.shadow})`,
        }}
        aria-hidden="true"
      >
        <defs>
          {/* Upper-left gallery spotlight linear gradient */}
          <linearGradient id={gradIds.body} x1="15%" y1="10%" x2="88%" y2="92%">
            <stop offset="0%" stopColor={palette.gradLight} />
            <stop offset="48%" stopColor={palette.gradMid} />
            <stop offset="100%" stopColor={palette.gradDark} />
          </linearGradient>

          {/* Deeper turned-wood / brushed-metal pedestal gradient */}
          <linearGradient id={gradIds.base} x1="10%" y1="0%" x2="92%" y2="100%">
            <stop offset="0%" stopColor={palette.gradMid} />
            <stop offset="55%" stopColor={palette.fillSecondary} />
            <stop offset="100%" stopColor={palette.gradDark} />
          </linearGradient>

          {/* Radial porcelain / pearl highlight gradient for finials & pawn orb */}
          <radialGradient id={gradIds.orb} cx="34%" cy="30%" r="70%">
            <stop offset="0%" stopColor={palette.highlight} stopOpacity={palette.isLight ? 0.98 : 0.72} />
            <stop offset="32%" stopColor={palette.gradLight} />
            <stop offset="72%" stopColor={palette.gradMid} />
            <stop offset="100%" stopColor={palette.gradDark} />
          </radialGradient>
        </defs>

        {/* Subtle Grounding Plinth Contact Shadow */}
        <ellipse cx="50" cy="92.5" rx="31" ry="3.2" fill="rgba(0,0,0,0.22)" />

        {styleId === 'staunton' && renderStaunton(type, palette, gradIds)}
        {styleId === 'modern-flat' && renderModernFlat(type, palette, gradIds)}
        {styleId === 'neo-artistic' && renderNeoArtistic(type, palette, gradIds)}
      </svg>
    );
  }
);

ChessPieceSvg.displayName = 'ChessPieceSvg';
