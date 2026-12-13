export type EnemyKind = 'regular' | 'miniboss' | 'boss';

export interface WaveSpawnItem {
  kind: EnemyKind;
  delay: number;
  ny: number; // 0.15..0.85 normalized vertical entrance
  targetNx: number; // 0.12..0.46 where enemy hovers/patrols horizontally
  pattern: 'sine' | 'swoop' | 'hover';
}

export interface WaveDefinition {
  index: number; // 0, 1, 2 = waves, 3 = big boss
  isBossWave: boolean;
  spawns: WaveSpawnItem[];
}

export const WAVES_PER_STAGE = 4; // 3 alien/mini-boss waves + 1 solo Big Boss wave

export function buildStageWaves(stage: number): WaveDefinition[] {
  const extraRegulars = Math.min(4, stage - 1);
  const extraMiniBoss = stage >= 2 ? 1 : 0;

  // Wave 1: Regular 2-antennae alien squad
  const wave1: WaveSpawnItem[] = [];
  const w1Count = 6 + extraRegulars;
  for (let i = 0; i < w1Count; i++) {
    wave1.push({
      kind: 'regular',
      delay: i * 0.55,
      ny: 0.18 + ((i * 0.23) % 0.66),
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
      delay: i * 0.52,
      ny: 0.16 + ((i * 0.27) % 0.68),
      targetNx: 0.16 + (i % 3) * 0.1,
      pattern: i % 2 === 0 ? 'swoop' : 'sine',
    });
  }
  wave2.push({
    kind: 'miniboss',
    delay: 1.4,
    ny: 0.5,
    targetNx: 0.22,
    pattern: 'hover',
  });
  if (extraMiniBoss > 0) {
    wave2.push({
      kind: 'miniboss',
      delay: 3.1,
      ny: 0.3,
      targetNx: 0.28,
      pattern: 'hover',
    });
  }

  // Wave 3: Full alien assault mixed with 2 Mini-Boss UFOs
  const wave3: WaveSpawnItem[] = [];
  const w3Regulars = 8 + extraRegulars;
  for (let i = 0; i < w3Regulars; i++) {
    wave3.push({
      kind: 'regular',
      delay: i * 0.45,
      ny: 0.15 + ((i * 0.21) % 0.7),
      targetNx: 0.14 + (i % 4) * 0.085,
      pattern: i % 3 === 0 ? 'swoop' : 'sine',
    });
  }
  wave3.push({
    kind: 'miniboss',
    delay: 1.0,
    ny: 0.3,
    targetNx: 0.22,
    pattern: 'hover',
  });
  wave3.push({
    kind: 'miniboss',
    delay: 2.5,
    ny: 0.7,
    targetNx: 0.24,
    pattern: 'hover',
  });
  if (stage >= 3) {
    wave3.push({
      kind: 'miniboss',
      delay: 4.0,
      ny: 0.5,
      targetNx: 0.18,
      pattern: 'hover',
    });
  }

  // Wave 4: Solo Big Boss UFO!
  const wave4: WaveSpawnItem[] = [
    {
      kind: 'boss',
      delay: 0.8,
      ny: 0.5,
      targetNx: 0.24,
      pattern: 'hover',
    },
  ];

  return [
    { index: 0, isBossWave: false, spawns: wave1 },
    { index: 1, isBossWave: false, spawns: wave2 },
    { index: 2, isBossWave: false, spawns: wave3 },
    { index: 3, isBossWave: true, spawns: wave4 },
  ];
}
