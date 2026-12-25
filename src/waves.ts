export type EnemyKind = 'regular' | 'miniboss' | 'boss' | 'superboss';

export interface WaveSpawnItem {
  kind: EnemyKind;
  delay: number;
  ny: number; // 0.15..0.85 normalized vertical entrance
  targetNx: number; // 0.12..0.46 where enemy hovers/patrols horizontally
  pattern: 'sine' | 'swoop' | 'hover';
}

export interface WaveDefinition {
  index: number; // 0 = regulars, 1 = regulars + mini-boss, 2 = Big Boss, 3 = Ultra Boss
  isBossWave: boolean;
  isUltraBossWave?: boolean;
  spawns: WaveSpawnItem[];
}

export const WAVES_PER_STAGE = 4; // 2 invasion waves + Big Boss + solo ULTRA BOSS!

export function buildStageWaves(stage: number): WaveDefinition[] {
  const extraRegulars = Math.min(4, stage - 1);

  // Wave 1: Regular 2-antennae alien squad
  const wave1: WaveSpawnItem[] = [];
  const w1Count = 6 + extraRegulars;
  for (let i = 0; i < w1Count; i++) {
    wave1.push({
      kind: 'regular',
      delay: i * 0.52,
      ny: 0.16 + ((i * 0.23) % 0.68),
      targetNx: 0.15 + (i % 3) * 0.1,
      pattern: i % 2 === 0 ? 'sine' : 'swoop',
    });
  }

  // Wave 2: Regular aliens + Mini-Boss UFO(s)
  const wave2: WaveSpawnItem[] = [];
  const w2Regulars = 6 + extraRegulars;
  for (let i = 0; i < w2Regulars; i++) {
    wave2.push({
      kind: 'regular',
      delay: i * 0.48,
      ny: 0.15 + ((i * 0.27) % 0.7),
      targetNx: 0.16 + (i % 3) * 0.1,
      pattern: i % 2 === 0 ? 'swoop' : 'sine',
    });
  }
  wave2.push({
    kind: 'miniboss',
    delay: 1.1,
    ny: 0.34,
    targetNx: 0.22,
    pattern: 'hover',
  });
  wave2.push({
    kind: 'miniboss',
    delay: 2.6,
    ny: 0.68,
    targetNx: 0.25,
    pattern: 'hover',
  });
  if (stage >= 2) {
    wave2.push({
      kind: 'miniboss',
      delay: 4.1,
      ny: 0.5,
      targetNx: 0.18,
      pattern: 'hover',
    });
  }

  // Wave 3: Solo Big Boss UFO (purple outline, bullet-hell safe-zone patterns)
  const wave3: WaveSpawnItem[] = [
    {
      kind: 'boss',
      delay: 0.8,
      ny: 0.5,
      targetNx: 0.23,
      pattern: 'hover',
    },
  ];

  // Wave 4: Solo ULTRA BOSS UFO (new massive black-outlined boss with full bullet-hell!)
  const wave4: WaveSpawnItem[] = [
    {
      kind: 'superboss',
      delay: 1.0,
      ny: 0.5,
      targetNx: 0.21,
      pattern: 'hover',
    },
  ];

  return [
    { index: 0, isBossWave: false, spawns: wave1 },
    { index: 1, isBossWave: false, spawns: wave2 },
    { index: 2, isBossWave: true, isUltraBossWave: false, spawns: wave3 },
    { index: 3, isBossWave: true, isUltraBossWave: true, spawns: wave4 },
  ];
}
