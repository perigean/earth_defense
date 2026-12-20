export type ShipId =
  | 'earth-fighter'
  | 'tri-striker'
  | 'ace-glider'
  | 'red-fortress'
  | 'rainbow-quad'
  | 'red-viper'
  | 'gold-wing'
  | 'mega-titan';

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
  isFast?: boolean;
  isMega?: boolean;
  sizeScale: number;
  hitRadiusScale: number;
  laserColor: string;
  laserGlow: string;
  laserCore: string;
  muzzleColor: string;
  cannons: CannonSpec[];
}

/**
 * Full 8-ship fleet inspired by both sheets of concept art:
 * Sheet 1 (IMG_3165.heic):
 * - Earth Fighter (Starter, 1 blue laser)
 * - Tri-Striker (3 orange-gold lasers)
 * - Ace Glider (1 teal laser, slower, x2.5 bonus score!)
 * - Rainbow Quad (4 rainbow lasers)
 * Sheet 2 (image.png):
 * - Red Striker (top-left red ship, 3 orange lasers)
 * - Red Viper (bottom-right sleek red ship, 3 fast orange lasers)
 * - Gold Wing (gold ship, 3 gold lasers, x1.5 score bonus)
 * - Mega Titan (big multi-color ship, 7 green lasers!)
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
  {
    id: 'red-fortress',
    nameJa: 'レッドトリプル',
    nameEn: 'Red Striker',
    unlockScore: 1400,
    speed: 395,
    dragSpeedCap: null,
    fireCooldown: 0.135,
    laserSpeed: 890,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1,
    sizeScale: 1.04,
    hitRadiusScale: 0.36,
    laserColor: '#ff7a18',
    laserGlow: 'rgba(255, 122, 24, 0.58)',
    laserCore: '#fff3d6',
    muzzleColor: '#ffb347',
    cannons: [
      { x: -0.58, y: -0.34, angle: Math.PI },
      { x: -0.42, y: 0, angle: Math.PI },
      { x: -0.58, y: 0.24, angle: Math.PI },
    ],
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
    id: 'red-viper',
    nameJa: 'レッドバイパー',
    nameEn: 'Red Viper',
    unlockScore: 2600,
    speed: 445,
    dragSpeedCap: null,
    fireCooldown: 0.125,
    laserSpeed: 960,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1,
    isFast: true,
    sizeScale: 1.12,
    hitRadiusScale: 0.34,
    laserColor: '#ff7315',
    laserGlow: 'rgba(255, 115, 21, 0.6)',
    laserCore: '#fff4d2',
    muzzleColor: '#ffae42',
    cannons: [
      { x: -0.66, y: -0.38, angle: Math.PI },
      { x: -0.82, y: 0.02, angle: Math.PI },
      { x: -0.76, y: 0.38, angle: Math.PI },
    ],
  },
  {
    id: 'gold-wing',
    nameJa: 'ゴールドウィング',
    nameEn: 'Gold Wing',
    unlockScore: 3500,
    speed: 410,
    dragSpeedCap: null,
    fireCooldown: 0.14,
    laserSpeed: 910,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1.5,
    sizeScale: 1.12,
    hitRadiusScale: 0.36,
    laserColor: '#ffd700',
    laserGlow: 'rgba(255, 215, 0, 0.62)',
    laserCore: '#fffce0',
    muzzleColor: '#ffe966',
    cannons: [
      { x: -0.44, y: -0.5, angle: Math.PI + 0.035 },
      { x: -0.68, y: 0.04, angle: Math.PI },
      { x: -0.44, y: 0.48, angle: Math.PI - 0.035 },
    ],
  },
  {
    id: 'mega-titan',
    nameJa: 'メガタイタン',
    nameEn: 'Mega Titan',
    unlockScore: 5000,
    speed: 375,
    dragSpeedCap: null,
    fireCooldown: 0.145,
    laserSpeed: 920,
    laserDamage: 1,
    laserCount: 7,
    scoreMultiplier: 1,
    isMega: true,
    sizeScale: 1.82,
    hitRadiusScale: 0.42,
    laserColor: '#22ff66',
    laserGlow: 'rgba(34, 255, 102, 0.6)',
    laserCore: '#ecfff2',
    muzzleColor: '#86efac',
    cannons: [
      { x: -0.64, y: -0.52, angle: Math.PI + 0.045 },
      { x: -0.68, y: -0.37, angle: Math.PI + 0.03 },
      { x: -0.62, y: -0.18, angle: Math.PI + 0.015 },
      { x: -0.54, y: 0.0, angle: Math.PI },
      { x: -0.6, y: 0.17, angle: Math.PI - 0.015 },
      { x: -0.68, y: 0.38, angle: Math.PI - 0.03 },
      { x: -0.7, y: 0.52, angle: Math.PI - 0.045 },
    ],
  },
];

export function getShipConfig(id: string): ShipConfig {
  return SHIPS.find((s) => s.id === id) ?? SHIPS[0];
}

export function isShipUnlocked(ship: ShipConfig, bestScore: number): boolean {
  return bestScore >= ship.unlockScore;
}
