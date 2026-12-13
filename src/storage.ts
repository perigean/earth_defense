export interface SavedRun {
  stage: number;
  waveIndex: number; // 0, 1, 2 = regular/mini-boss waves, 3 = big boss wave
  hearts: number;
  score: number;
  shipId: string;
  savedAt: number;
}

export interface CareerProgress {
  bestScore: number;
  highestStageCleared: number;
  bossesDefeated: number;
  aliensDefeated: number;
  selectedShipId: string;
  soundEnabled: boolean;
}

const RUN_KEY = 'earth_defense_saved_run_v1';
const CAREER_KEY = 'earth_defense_career_v1';

const DEFAULT_CAREER: CareerProgress = {
  bestScore: 0,
  highestStageCleared: 0,
  bossesDefeated: 0,
  aliensDefeated: 0,
  selectedShipId: 'earth-fighter',
  soundEnabled: true,
};

export function loadCareer(): CareerProgress {
  try {
    const raw = localStorage.getItem(CAREER_KEY);
    if (!raw) return { ...DEFAULT_CAREER };
    const parsed = JSON.parse(raw) as Partial<CareerProgress>;
    return {
      bestScore: typeof parsed.bestScore === 'number' && parsed.bestScore >= 0 ? parsed.bestScore : 0,
      highestStageCleared:
        typeof parsed.highestStageCleared === 'number' && parsed.highestStageCleared >= 0
          ? parsed.highestStageCleared
          : 0,
      bossesDefeated:
        typeof parsed.bossesDefeated === 'number' && parsed.bossesDefeated >= 0
          ? parsed.bossesDefeated
          : 0,
      aliensDefeated:
        typeof parsed.aliensDefeated === 'number' && parsed.aliensDefeated >= 0
          ? parsed.aliensDefeated
          : 0,
      selectedShipId:
        typeof parsed.selectedShipId === 'string' && parsed.selectedShipId.length > 0
          ? parsed.selectedShipId
          : 'earth-fighter',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return { ...DEFAULT_CAREER };
  }
}

export function saveCareer(career: CareerProgress): void {
  try {
    localStorage.setItem(CAREER_KEY, JSON.stringify(career));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function loadSavedRun(): SavedRun | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedRun>;
    if (
      typeof parsed.stage !== 'number' ||
      typeof parsed.waveIndex !== 'number' ||
      typeof parsed.hearts !== 'number' ||
      typeof parsed.score !== 'number'
    ) {
      return null;
    }
    if (parsed.hearts <= 0 || parsed.stage < 1 || parsed.waveIndex < 0) {
      return null;
    }
    return {
      stage: Math.floor(parsed.stage),
      waveIndex: Math.floor(parsed.waveIndex),
      hearts: Math.floor(parsed.hearts),
      score: Math.floor(parsed.score),
      shipId: typeof parsed.shipId === 'string' ? parsed.shipId : 'earth-fighter',
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveRun(run: SavedRun): void {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage errors
  }
}

export function clearSavedRun(): void {
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    // Ignore storage errors
  }
}
