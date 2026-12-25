export type ShipId =
  | 'earth-fighter'
  | 'tri-striker'
  | 'ace-glider'
  | 'red-fortress'
  | 'rainbow-quad'
  | 'red-viper'
  | 'gold-wing'
  | 'comet-striker'
  | 'solar-bolt'
  | 'phantom-red'
  | 'crimson-blade'
  | 'shadow-jet'
  | 'mega-titan'
  | 'inferno-stealth';

export interface CannonSpec {
  /** Normalized X offset relative to ship draw size (negative = front/left) */
  x: number;
  /** Normalized Y offset relative to ship draw size */
  y: number;
  /** Firing angle in radians (Math.PI = straight left) */
  angle: number;
  /** Optional per-cannon laser color override */
  laserColor?: string;
  laserGlow?: string;
  laserCore?: string;
}

export interface ShipConfig {
  id: ShipId;
  nameJa: string;
  nameEn: string;
  /** Hangar page index: 0 (Page 1), 1 (Page 2), 2 (Page 3 Mega/Ultimate) */
  page: number;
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

export const HANGAR_PAGE_COUNT = 3;

/**
 * Full 14-ship fleet organized across 3 clean Hangar pages:
 * Page 1 (6 ships): Earth Fighter, Tri-Striker, Ace Glider, Red Striker, Rainbow Quad, Red Viper
 * Page 2 (6 ships): Gold Wing, Comet Jet, Solar Bolt, Phantom Red, Crimson Blade, Shadow Jet
 * Page 3 (2 Ultimate/Mega ships): Mega Titan (7 green lasers) & Inferno Stealth (8 crimson-gold lasers)
 */
export const SHIPS: ShipConfig[] = [
  // --- PAGE 1 ---
  {
    id: 'earth-fighter',
    nameJa: 'アースファイター',
    nameEn: 'Earth Fighter',
    page: 0,
    unlockScore: 0,
    speed: 390,
    dragSpeedCap: null,
    fireCooldown: 0.145,
    laserSpeed: 840,
    laserDamage: 1,
    laserCount: 1,
    scoreMultiplier: 1,
    sizeScale: 1.0,
    hitRadiusScale: 0.32,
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
    page: 0,
    unlockScore: 600,
    speed: 400,
    dragSpeedCap: null,
    fireCooldown: 0.15,
    laserSpeed: 870,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1,
    sizeScale: 1.06,
    hitRadiusScale: 0.32,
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
    page: 0,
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
    hitRadiusScale: 0.34,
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
    page: 0,
    unlockScore: 1400,
    speed: 395,
    dragSpeedCap: null,
    fireCooldown: 0.135,
    laserSpeed: 890,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1,
    sizeScale: 1.04,
    hitRadiusScale: 0.32,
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
    page: 0,
    unlockScore: 2000,
    speed: 415,
    dragSpeedCap: null,
    fireCooldown: 0.145,
    laserSpeed: 890,
    laserDamage: 1,
    laserCount: 4,
    scoreMultiplier: 1,
    sizeScale: 1.14,
    hitRadiusScale: 0.32,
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
    page: 0,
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
    hitRadiusScale: 0.31,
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

  // --- PAGE 2 ---
  {
    id: 'gold-wing',
    nameJa: 'ゴールドウィング',
    nameEn: 'Gold Wing',
    page: 1,
    unlockScore: 3500,
    speed: 410,
    dragSpeedCap: null,
    fireCooldown: 0.14,
    laserSpeed: 910,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1.5,
    sizeScale: 1.12,
    hitRadiusScale: 0.32,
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
    id: 'comet-striker',
    nameJa: 'コメットジェット',
    nameEn: 'Comet Jet',
    page: 1,
    unlockScore: 4200,
    speed: 435,
    dragSpeedCap: null,
    fireCooldown: 0.13,
    laserSpeed: 950,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1,
    isFast: true,
    sizeScale: 1.14,
    hitRadiusScale: 0.31,
    laserColor: '#10f5a0',
    laserGlow: 'rgba(16, 245, 160, 0.58)',
    laserCore: '#ecfff7',
    muzzleColor: '#6ee7b7',
    cannons: [
      { x: -0.36, y: -0.44, angle: Math.PI + 0.02 },
      { x: -0.82, y: 0.04, angle: Math.PI },
      { x: -0.36, y: 0.46, angle: Math.PI - 0.02 },
    ],
  },
  {
    id: 'solar-bolt',
    nameJa: 'サンダーイエロー',
    nameEn: 'Solar Bolt',
    page: 1,
    unlockScore: 5500,
    speed: 440,
    dragSpeedCap: null,
    fireCooldown: 0.125,
    laserSpeed: 980,
    laserDamage: 1,
    laserCount: 3,
    scoreMultiplier: 1.2,
    isFast: true,
    sizeScale: 1.14,
    hitRadiusScale: 0.31,
    laserColor: '#38e8ff',
    laserGlow: 'rgba(56, 232, 255, 0.62)',
    laserCore: '#fff9c4',
    muzzleColor: '#fde047',
    cannons: [
      { x: -0.62, y: -0.22, angle: Math.PI + 0.025 },
      { x: -0.78, y: 0.02, angle: Math.PI },
      { x: -0.62, y: 0.25, angle: Math.PI - 0.025 },
    ],
  },
  {
    id: 'phantom-red',
    nameJa: 'ファントムレッド',
    nameEn: 'Phantom Red',
    page: 1,
    unlockScore: 6500,
    speed: 450,
    dragSpeedCap: null,
    fireCooldown: 0.135,
    laserSpeed: 960,
    laserDamage: 1,
    laserCount: 5,
    scoreMultiplier: 1,
    isFast: true,
    sizeScale: 1.1,
    hitRadiusScale: 0.3,
    laserColor: '#ff3b7a',
    laserGlow: 'rgba(255, 59, 122, 0.58)',
    laserCore: '#ffe4ef',
    muzzleColor: '#fda4af',
    cannons: [
      { x: -0.44, y: -0.42, angle: Math.PI + 0.05 },
      { x: -0.62, y: -0.18, angle: Math.PI + 0.02 },
      { x: -0.78, y: 0.0, angle: Math.PI },
      { x: -0.62, y: 0.18, angle: Math.PI - 0.02 },
      { x: -0.44, y: 0.42, angle: Math.PI - 0.05 },
    ],
  },
  {
    id: 'crimson-blade',
    nameJa: 'ピンクブレード',
    nameEn: 'Crimson Blade',
    page: 1,
    unlockScore: 7500,
    speed: 410,
    dragSpeedCap: null,
    fireCooldown: 0.14,
    laserSpeed: 910,
    laserDamage: 1,
    laserCount: 5,
    scoreMultiplier: 1,
    sizeScale: 1.16,
    hitRadiusScale: 0.32,
    laserColor: '#d946ef',
    laserGlow: 'rgba(217, 70, 239, 0.58)',
    laserCore: '#fdf4ff',
    muzzleColor: '#f0abfc',
    cannons: [
      { x: -0.36, y: -0.56, angle: Math.PI + 0.04 },
      { x: -0.42, y: -0.28, angle: Math.PI + 0.02 },
      { x: -0.56, y: 0.0, angle: Math.PI },
      { x: -0.42, y: 0.28, angle: Math.PI - 0.02 },
      { x: -0.36, y: 0.56, angle: Math.PI - 0.04 },
    ],
  },
  {
    id: 'shadow-jet',
    nameJa: 'シャドウジェット',
    nameEn: 'Shadow Jet',
    page: 1,
    unlockScore: 9000,
    speed: 455,
    dragSpeedCap: null,
    fireCooldown: 0.135,
    laserSpeed: 980,
    laserDamage: 1,
    laserCount: 6,
    scoreMultiplier: 1,
    isFast: true,
    sizeScale: 1.18,
    hitRadiusScale: 0.31,
    laserColor: '#a855f7',
    laserGlow: 'rgba(168, 85, 247, 0.62)',
    laserCore: '#f3e8ff',
    muzzleColor: '#d8b4fe',
    cannons: [
      { x: -0.28, y: -0.5, angle: Math.PI + 0.045 },
      { x: -0.36, y: -0.35, angle: Math.PI + 0.025 },
      { x: -0.44, y: -0.2, angle: Math.PI + 0.01 },
      { x: -0.44, y: 0.2, angle: Math.PI - 0.01 },
      { x: -0.36, y: 0.35, angle: Math.PI - 0.025 },
      { x: -0.28, y: 0.5, angle: Math.PI - 0.045 },
    ],
  },

  // --- PAGE 3 (ULTIMATE / MEGA SHIPS) ---
  {
    id: 'mega-titan',
    nameJa: 'メガタイタン',
    nameEn: 'Mega Titan',
    page: 2,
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
    hitRadiusScale: 0.38,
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
  {
    id: 'inferno-stealth',
    nameJa: 'インフェルノ黒',
    nameEn: 'Inferno Stealth',
    page: 2,
    unlockScore: 11000,
    speed: 450,
    dragSpeedCap: null,
    fireCooldown: 0.135,
    laserSpeed: 990,
    laserDamage: 1,
    laserCount: 8,
    scoreMultiplier: 1,
    isFast: true,
    isMega: true,
    sizeScale: 1.48,
    hitRadiusScale: 0.34,
    laserColor: '#ff4d2e',
    laserGlow: 'rgba(255, 77, 46, 0.64)',
    laserCore: '#fff3c4',
    muzzleColor: '#ffdf5e',
    cannons: [
      { x: -0.22, y: -0.56, angle: Math.PI + 0.06, laserColor: '#ff3b4e' },
      { x: -0.3, y: -0.41, angle: Math.PI + 0.04, laserColor: '#ff7a18' },
      { x: -0.38, y: -0.26, angle: Math.PI + 0.02, laserColor: '#ffdf5e' },
      { x: -0.46, y: -0.12, angle: Math.PI + 0.008, laserColor: '#ff4d2e' },
      { x: -0.46, y: 0.12, angle: Math.PI - 0.008, laserColor: '#ff4d2e' },
      { x: -0.38, y: 0.26, angle: Math.PI - 0.02, laserColor: '#ffdf5e' },
      { x: -0.3, y: 0.41, angle: Math.PI - 0.04, laserColor: '#ff7a18' },
      { x: -0.22, y: 0.56, angle: Math.PI - 0.06, laserColor: '#ff3b4e' },
    ],
  },
];

export function getShipConfig(id: string): ShipConfig {
  return SHIPS.find((s) => s.id === id) ?? SHIPS[0];
}

export function isShipUnlocked(ship: ShipConfig, bestScore: number): boolean {
  return bestScore >= ship.unlockScore;
}
