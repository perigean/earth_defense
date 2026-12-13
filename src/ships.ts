export interface ShipConfig {
  id: string;
  nameJa: string;
  nameEn: string;
  speed: number;
  fireCooldown: number;
  laserSpeed: number;
  laserDamage: number;
  laserColor: string;
  laserGlow: string;
  laserCore: string;
  muzzleColor: string;
  hullPrimary: string;
  hullDark: string;
  hullHighlight: string;
  trimColor: string;
  trimDark: string;
  canopyTop: string;
  canopyBottom: string;
}

/**
 * Player ship catalog.
 * Designed so additional ship models with custom laser colors & stats can be added easily!
 */
export const SHIPS: ShipConfig[] = [
  {
    id: 'earth-fighter',
    nameJa: 'アースファイター',
    nameEn: 'Earth Fighter',
    speed: 390,
    fireCooldown: 0.145,
    laserSpeed: 840,
    laserDamage: 1,
    // Saturated electric blue laser as requested
    laserColor: '#1ec8ff',
    laserGlow: 'rgba(0, 194, 255, 0.55)',
    laserCore: '#e8fbff',
    muzzleColor: '#7be8ff',
    // Faithful saturated palette from his drawing (IMG_3160.heic)
    hullPrimary: '#22c55e',
    hullDark: '#15803d',
    hullHighlight: '#4ade80',
    trimColor: '#ff4d2e',
    trimDark: '#c82814',
    canopyTop: '#38bdf8',
    canopyBottom: '#0284c7',
  },
];

export function getShipConfig(id: string): ShipConfig {
  return SHIPS.find((s) => s.id === id) ?? SHIPS[0];
}
