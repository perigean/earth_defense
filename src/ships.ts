export type ShipId = 'earth-fighter' | 'rainbow-quad' | 'tri-striker' | 'ace-glider';

export interface CannonSpec {
  /** Normalized X offset relative to ship draw size (negative = front/left) */
  x: number;
  /** Normalized Y offset relative to ship draw size */
  y: number;
  /** Firing angle in radians (Math.PI = straight left) */
  angle: number;
  /** Optional per-cannon laser color override (used by Rainbow Quad!) */
  laserColor?: string;
  laserGlow?: string;
  laserCore?: string;
}

export interface ShipConfig {
  id: ShipId;
  nameJa: string;
  nameEn: string;
  unlockScore: number;
  speed: number;
  /** Optional max px/s cap for touch drag so slower ships feel genuinely slower on iPad */
  dragSpeedCap: number | null;
  fireCooldown: number;
  laserSpeed: number;
  laserDamage: number;
  laserCount: number;
  scoreMultiplier: number;
  isSlowChallenge?: boolean;
  sizeScale: number;
  hitRadiusScale: number;
  laserColor: string;
  laserGlow: string;
  laserCore: string;
  muzzleColor: string;
  cannons: CannonSpec[];
}

/**
 * 4 player ships matching the 2x2 grid in IMG_3165.heic:
 * - Top-Left: Earth Fighter (Starter, 1 blue laser)
 * - Top-Right: Rainbow Quad (4 rainbow lasers)
 * - Bottom-Left: Tri-Striker (3 orange-gold lasers)
 * - Bottom-Right: Ace Glider (1 teal laser, slower, x2.5 bonus score!)
 */
export const SHIPS: ShipConfig[] = [
  {
    id: 'earth-fighter',
    nameJa: 'アースファイター',
    nameEn: 'Earth Fighter',
    unlockScore: 0,
    speed: 390,
    dragSpeedCap: null,
    fireCooldown: 0.145,
    laserSpeed: 840,
    laserDamage: 1,
    laserCount: 1,
    scoreMultiplier: 1,
    sizeScale: 1.0,
    hitRadiusScale: 0.36,
    laserColor: '#1ec8ff',
    laserGlow: 'rgba(0, 194, 255, 0.55)',
    laserCore: '#e8fbff',
    muzzleColor: '#7be8ff',
    cannons: [{ x: -0.72, y: 0.03, angle: Math.PI }],
  },
  {
    id: 'rainbow-quad',
    nameJa: 'レインボー4',
    nameEn: 'Rainbow Quad',
    unlockScore: 2000,
    speed: 415,
    dragSpeedCap: null,
    fireCooldown: 0.145,
    laserSpeed: 890,
    laserDamage: 1,
    laserCount: 4,
    scoreMultiplier: 1,
    sizeScale: 1.14,
    hitRadiusScale: 0.36,
    laserColor: '#4ade80',
    laserGlow: 'rgba(74, 222, 128, 0.52)',
    laserCore: '#f0fdf4',
    muzzleColor: '#a7f3d0',
    cannons: [
      {
        x: -0.64,
        y: -0.32,
        angle: Math.PI + 0.03,
        laserColor: '#22d3ee',
        laserGlow: 'rgba(34, 211, 238, 0.55)',
        laserCore: '#ecfeff',
      },
      {
        x: -0.74,
        y: -0.1,
        angle: Math.PI + 0.01,
        laserColor: '#4ade80',
        laserGlow: 'rgba(74, 222, 128, 0.55)',
        laserCore: '#f0fdf4',
      },
      {
        x: -0.72,
        y: 0.12,
        angle: Math.PI - 0.01,
        laserColor: '#facc15',
        laserGlow: 'rgba(250, 204, 21, 0.55)',
        laserCore: '#fefce8',
      },
      {
        x: -0.62,
        y: 0.33,
        angle: Math.PI - 0.03,
        laserColor: '#e879f9',
        laserGlow: 'rgba(232, 121, 249, 0.55)',
        laserCore: '#fdf4ff',
      },
    ],
  },
  {
    id: 'tri-striker',
    nameJa: 'トリプルファイター',
    nameEn: 'Tri-Striker',
    unlockScore: 600,
    speed: 400,
    dragSpeedCap: null,
    fireCooldown: 0.15,
    laserSpeed: 870,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1,
    sizeScale: 1.06,
    hitRadiusScale: 0.36,
    laserColor: '#ff9f1c',
    laserGlow: 'rgba(255, 159, 28, 0.56)',
    laserCore: '#fff8db',
    muzzleColor: '#ffd166',
    cannons: [
      { x: -0.45, y: -0.44, angle: Math.PI + 0.04 },
      { x: -0.72, y: 0.02, angle: Math.PI },
      { x: -0.45, y: 0.44, angle: Math.PI - 0.04 },
    ],
  },
  {
    id: 'ace-glider',
    nameJa: 'チャレンジシップ',
    nameEn: 'Ace Glider',
    unlockScore: 1000,
    speed: 245,
    dragSpeedCap: 330,
    fireCooldown: 0.21,
    laserSpeed: 760,
    laserDamage: 1,
    laserCount: 1,
    scoreMultiplier: 2.5,
    isSlowChallenge: true,
    sizeScale: 1.18,
    hitRadiusScale: 0.38,
    laserColor: '#14f1d9',
    laserGlow: 'rgba(20, 241, 217, 0.58)',
    laserCore: '#e6fffb',
    muzzleColor: '#5eead4',
    cannons: [{ x: -0.76, y: 0.1, angle: Math.PI }],
  },
];

export function getShipConfig(id: string): ShipConfig {
  return SHIPS.find((s) => s.id === id) ?? SHIPS[0];
}

export function isShipUnlocked(ship: ShipConfig, bestScore: number): boolean {
  return bestScore >= ship.unlockScore;
}
