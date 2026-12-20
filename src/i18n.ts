export type Lang = 'ja' | 'en';

export interface Translations {
  title: string;
  subtitle: string;
  start: string;
  continueRun: string;
  newGame: string;
  chooseShipBtn: string;
  hangarTitle: string;
  select: string;
  selected: string;
  back: string;
  unlockAt: (score: number) => string;
  lasers: (count: number) => string;
  slowTag: string;
  fastTag: string;
  megaTag: string;
  scoreBonusTag: (mult: number) => string;
  unlockedToast: (shipName: string) => string;
  controlsHint: string;
  score: string;
  best: string;
  stage: string;
  wave: string;
  bossWave: string;
  bossName: string;
  bossWarning: string;
  waveIncoming: string;
  waveCleared: string;
  pause: string;
  paused: string;
  progressSaved: string;
  resume: string;
  restart: string;
  saveAndTitle: string;
  gameOver: string;
  retryStage: string;
  playAgain: string;
  toTitle: string;
  victoryTitle: string;
  victorySubtitle: string;
  nextStage: string;
  newBest: string;
  stageClearedBadge: string;
  gamepadReady: string;
  soundOn: string;
  soundOff: string;
}

const STRINGS: Record<Lang, Translations> = {
  ja: {
    title: '地球をエーリアンから守るぞ',
    subtitle: 'エイリアンのしんりゃくをとめろ！',
    start: 'スタート',
    continueRun: 'つづきから',
    newGame: 'はじめから',
    chooseShipBtn: 'のりものをえらぶ',
    hangarTitle: 'のりものをえらぶ',
    select: 'えらぶ',
    selected: 'せんたくちゅう',
    back: 'もどる',
    unlockAt: (n) => `${n.toLocaleString()} てんでかいほう`,
    lasers: (n) => `レーザー ×${n}`,
    slowTag: 'ゆっくり',
    fastTag: 'はやい！',
    megaTag: 'ビッグシップ！',
    scoreBonusTag: (m) => `スコア ×${m}`,
    unlockedToast: (name) => `✨ ${name} が かいほう！`,
    controlsHint: 'ドラッグしていどう ・ タップではっしゃ',
    score: 'スコア',
    best: 'ベスト',
    stage: 'ステージ',
    wave: 'ウェーブ',
    bossWave: 'ボスせん',
    bossName: 'ビッグボス UFO',
    bossWarning: 'けいこく！ ビッグボス しゅつげん！',
    waveIncoming: 'ウェーブ',
    waveCleared: 'ウェーブ クリア！',
    pause: 'ポーズ',
    paused: 'ポーズ',
    progressSaved: 'しんこうを セーブしました',
    resume: 'つづける',
    restart: 'はじめから',
    saveAndTitle: 'セーブしてタイトルへ',
    gameOver: 'ゲームオーバー',
    retryStage: 'このステージをもういちど',
    playAgain: 'はじめから',
    toTitle: 'タイトルへ',
    victoryTitle: '地球を守ったぞ！',
    victorySubtitle: 'ビッグボスを たおした！',
    nextStage: 'つぎのステージへ',
    newBest: 'しんきろく！',
    stageClearedBadge: 'クリアステージ',
    gamepadReady: 'コントローラー OK',
    soundOn: 'おと ON',
    soundOff: 'おと OFF',
  },
  en: {
    title: 'EARTH DEFENSE',
    subtitle: 'Stop the alien invasion!',
    start: 'START',
    continueRun: 'CONTINUE',
    newGame: 'NEW GAME',
    chooseShipBtn: 'CHOOSE SHIP',
    hangarTitle: 'CHOOSE SHIP',
    select: 'SELECT',
    selected: 'SELECTED',
    back: 'BACK',
    unlockAt: (n) => `Score ${n.toLocaleString()}`,
    lasers: (n) => `${n} ${n === 1 ? 'Laser' : 'Lasers'}`,
    slowTag: 'Slow',
    fastTag: 'Fast!',
    megaTag: 'BIG SHIP!',
    scoreBonusTag: (m) => `Score ×${m}`,
    unlockedToast: (name) => `✨ ${name} Unlocked!`,
    controlsHint: 'Drag to fly · Tap to shoot lasers',
    score: 'SCORE',
    best: 'BEST',
    stage: 'STAGE',
    wave: 'WAVE',
    bossWave: 'BOSS',
    bossName: 'BIG BOSS UFO',
    bossWarning: 'WARNING! BIG BOSS APPROACHING!',
    waveIncoming: 'WAVE',
    waveCleared: 'WAVE CLEARED!',
    pause: 'Pause',
    paused: 'PAUSED',
    progressSaved: 'Progress Saved',
    resume: 'RESUME',
    restart: 'RESTART',
    saveAndTitle: 'SAVE & TITLE',
    gameOver: 'GAME OVER',
    retryStage: 'RETRY STAGE',
    playAgain: 'NEW GAME',
    toTitle: 'TITLE',
    victoryTitle: 'EARTH SAVED!',
    victorySubtitle: 'Big Boss Defeated!',
    nextStage: 'NEXT STAGE',
    newBest: 'NEW BEST!',
    stageClearedBadge: 'STAGES CLEARED',
    gamepadReady: 'Gamepad Ready',
    soundOn: 'Sound On',
    soundOff: 'Sound Off',
  },
};

const STORAGE_KEY = 'earth_defense_lang';

export function loadSavedLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'ja' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return 'ja';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function t(lang: Lang): Translations {
  return STRINGS[lang];
}
