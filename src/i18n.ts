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
  prevPage: string;
  nextPage: string;
  pageLabel: (current: number, total: number) => string;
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
  ultraBossWave: string;
  bossName: string;
  ultraBossName: string;
  bossWarning: string;
  ultraBossWarning: string;
  bigBossDefeatedHeal: string;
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
    prevPage: 'まえへ',
    nextPage: 'つぎへ',
    pageLabel: (c, total) => `ページ ${c} / ${total}`,
    unlockAt: (n) => `${n.toLocaleString()} てんでかいほう`,
    lasers: (n) => `レーザー ×${n}`,
    slowTag: 'ゆっくり',
    fastTag: 'はやい！',
    megaTag: 'ビッグシップ！',
    scoreBonusTag: (m) => `スコア ×${m}`,
    unlockedToast: (name) => `✨ ${name} が かいほう！`,
    controlsHint: 'ゆびでうごかすと じどうで レーザーはっしゃ！',
    score: 'スコア',
    best: 'ベスト',
    stage: 'ステージ',
    wave: 'ウェーブ',
    bossWave: 'ビッグボス',
    ultraBossWave: 'ウルトラボス',
    bossName: 'ビッグボス UFO',
    ultraBossName: 'ウルトラボス UFO',
    bossWarning: 'けいこく！ ビッグボス しゅつげん！',
    ultraBossWarning: 'だいけいこく！ ウルトラボス しゅつげん！',
    bigBossDefeatedHeal: 'ビッグボス げきは！ ♥+2 かいふく！',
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
    victorySubtitle: 'ウルトラボスを たおした！',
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
    prevPage: 'PREV',
    nextPage: 'NEXT',
    pageLabel: (c, total) => `PAGE ${c} / ${total}`,
    unlockAt: (n) => `Score ${n.toLocaleString()}`,
    lasers: (n) => `${n} ${n === 1 ? 'Laser' : 'Lasers'}`,
    slowTag: 'Slow',
    fastTag: 'Fast!',
    megaTag: 'BIG SHIP!',
    scoreBonusTag: (m) => `Score ×${m}`,
    unlockedToast: (name) => `✨ ${name} Unlocked!`,
    controlsHint: 'Touch & drag to fly and auto-fire',
    score: 'SCORE',
    best: 'BEST',
    stage: 'STAGE',
    wave: 'WAVE',
    bossWave: 'BIG BOSS',
    ultraBossWave: 'ULTRA BOSS',
    bossName: 'BIG BOSS UFO',
    ultraBossName: 'ULTRA BOSS UFO',
    bossWarning: 'WARNING! BIG BOSS APPROACHING!',
    ultraBossWarning: 'MEGA WARNING! ULTRA BOSS APPROACHING!',
    bigBossDefeatedHeal: 'BIG BOSS DEFEATED! ♥+2 HEALED!',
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
    victorySubtitle: 'Ultra Boss Defeated!',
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
