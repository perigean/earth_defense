import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { loadSavedLang, saveLang, t, type Lang } from './i18n';
import { InputManager } from './input';
import { getShipConfig, type ShipConfig } from './ships';
import { sound } from './sound';
import {
  drawBackgroundSpace,
  drawBigBossShip,
  drawBossAlien,
  drawLaserBolt,
  drawMiniBossShip,
  drawPlayerShip,
  drawRegularAlien,
  type Star,
} from './sprites';
import {
  clearSavedRun,
  loadCareer,
  loadSavedRun,
  saveCareer,
  saveRun,
  type CareerProgress,
  type SavedRun,
} from './storage';
import {
  buildStageWaves,
  WAVES_PER_STAGE,
  type EnemyKind,
  type WaveDefinition,
  type WaveSpawnItem,
} from './waves';

// PWA Service Worker registration
const hadController = Boolean(navigator.serviceWorker?.controller);
registerSW({ immediate: true });
navigator.serviceWorker?.addEventListener('controllerchange', () => {
  if (hadController) window.location.reload();
});

const MAX_HEARTS = 10;

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const input = new InputManager(canvas);

// DOM UI Elements
const hudLeft = document.getElementById('hud-left')!;
const heartsEl = document.getElementById('hearts')!;
const hudWave = document.getElementById('hud-wave')!;
const stageText = document.getElementById('stage-text')!;
const waveText = document.getElementById('wave-text')!;
const hudScore = document.getElementById('hud-score')!;
const scoreLabel = document.getElementById('score-label')!;
const scoreValue = document.getElementById('score-value')!;
const soundBtn = document.getElementById('sound-btn') as HTMLButtonElement;
const soundIconOn = document.getElementById('sound-icon-on')!;
const soundIconOff = document.getElementById('sound-icon-off')!;
const pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement;
const langToggle = document.getElementById('lang-toggle') as HTMLButtonElement;

const waveBanner = document.getElementById('wave-banner')!;
const waveBannerText = document.getElementById('wave-banner-text')!;
const bossHud = document.getElementById('boss-hud')!;
const bossNameLabel = document.getElementById('boss-name-label')!;
const bossHpText = document.getElementById('boss-hp-text')!;
const bossBarFill = document.getElementById('boss-bar-fill') as HTMLDivElement;

const titleOverlay = document.getElementById('title-overlay')!;
const gameTitle = document.getElementById('game-title')!;
const gameSubtitle = document.getElementById('game-subtitle')!;
const continueBtn = document.getElementById('continue-btn') as HTMLButtonElement;
const continueBtnLabel = document.getElementById('continue-btn-label')!;
const continueBtnMeta = document.getElementById('continue-btn-meta')!;
const startBtn = document.getElementById('start-btn') as HTMLButtonElement;
const startBtnLabel = document.getElementById('start-btn-label')!;
const controlsHint = document.getElementById('controls-hint')!;
const titleStats = document.getElementById('title-stats')!;
const titleBest = document.getElementById('title-best')!;
const titleCleared = document.getElementById('title-cleared')!;

const pauseOverlay = document.getElementById('pause-overlay')!;
const pauseTitle = document.getElementById('pause-title')!;
const pauseMeta = document.getElementById('pause-meta')!;
const pauseSavedText = document.getElementById('pause-saved-text')!;
const resumeBtn = document.getElementById('resume-btn') as HTMLButtonElement;
const pauseRestartBtn = document.getElementById('pause-restart-btn') as HTMLButtonElement;
const pauseTitleBtn = document.getElementById('pause-title-btn') as HTMLButtonElement;

const victoryOverlay = document.getElementById('victory-overlay')!;
const victoryTitle = document.getElementById('victory-title')!;
const victorySubtitle = document.getElementById('victory-subtitle')!;
const victoryNewBest = document.getElementById('victory-new-best')!;
const vicScoreLabel = document.getElementById('vic-score-label')!;
const vicScoreValue = document.getElementById('vic-score-value')!;
const vicBestLabel = document.getElementById('vic-best-label')!;
const vicBestValue = document.getElementById('vic-best-value')!;
const nextStageBtn = document.getElementById('next-stage-btn') as HTMLButtonElement;
const victoryTitleBtn = document.getElementById('victory-title-btn') as HTMLButtonElement;

const gameoverOverlay = document.getElementById('gameover-overlay')!;
const gameoverTitle = document.getElementById('gameover-title')!;
const newBestBadge = document.getElementById('new-best-badge')!;
const goScoreLabel = document.getElementById('go-score-label')!;
const goScoreValue = document.getElementById('go-score-value')!;
const goBestLabel = document.getElementById('go-best-label')!;
const goBestValue = document.getElementById('go-best-value')!;
const retryStageBtn = document.getElementById('retry-stage-btn') as HTMLButtonElement;
const replayBtn = document.getElementById('replay-btn') as HTMLButtonElement;
const titleBtn = document.getElementById('title-btn') as HTMLButtonElement;
const gamepadToast = document.getElementById('gamepad-toast')!;

type GameMode = 'title' | 'playing' | 'paused' | 'dying' | 'boss_defeated' | 'victory' | 'gameover';

interface Laser {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fromPlayer: boolean;
  damage: number;
  thickness: number;
}

interface Enemy {
  kind: EnemyKind;
  x: number;
  y: number;
  anchorX: number;
  anchorY: number;
  radius: number;
  hp: number;
  maxHp: number;
  phase: number;
  pattern: WaveSpawnItem['pattern'];
  age: number;
  fireTimer: number;
  flashTimer: number;
  popScale: number;
  // Boss-specific attack state
  attackCycle: number;
  burstRemaining: number;
  burstTimer: number;
  chargeRatio: number;
}

interface EscapingBossAlien {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'shard' | 'ember' | 'spark';
  angle: number;
  spin: number;
  drag: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ScorePop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

// Persistent & Runtime State
let width = window.innerWidth;
let height = window.innerHeight;
let lang: Lang = loadSavedLang();
let career: CareerProgress = loadCareer();
let savedRun: SavedRun | null = loadSavedRun();
let currentShipCfg: ShipConfig = getShipConfig(career.selectedShipId);

sound.enabled = career.soundEnabled;

let mode: GameMode = 'title';
let elapsed = 0;

let stage = 1;
let stageWaves: WaveDefinition[] = buildStageWaves(1);
let waveIndex = 0;
let pendingSpawns: WaveSpawnItem[] = [];
let waveClock = 0;
let waveTransitionTimer = 0;

let score = 0;
let isNewBest = false;
let hearts = MAX_HEARTS;
let dyingTimer = 0;
let bossDefeatedTimer = 0;
let bossChainBurstTimer = 0;
let lastBossX = 0;
let lastBossY = 0;
let shakeTime = 0;
let shakeIntensity = 0;

let bannerTimer = 0;
let bannerIsBoss = false;

const stars: Star[] = [];
const lasers: Laser[] = [];
const enemies: Enemy[] = [];
const particles: Particle[] = [];
const shockwaves: Shockwave[] = [];
const scorePops: ScorePop[] = [];

const escapingBossAlien: EscapingBossAlien = {
  active: false,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  radius: 36,
};

const ship = {
  x: width * 0.78,
  y: height * 0.5,
  tiltAngle: 0,
  cooldown: 0,
  moving: false,
  invincibleTimer: 0,
  muzzleFlash: 0,
  visible: true,
};

function getShipDrawSize(): number {
  return Math.max(48, Math.min(62, Math.min(width, height) * 0.085));
}

function getShipHitRadius(): number {
  return getShipDrawSize() * 0.36;
}

function getBossRadius(): number {
  return Math.max(66, Math.min(104, Math.min(width, height) * 0.145));
}

function getMiniBossRadius(): number {
  return Math.max(36, Math.min(50, Math.min(width, height) * 0.068));
}

function getRegularAlienRadius(): number {
  return Math.max(21, Math.min(30, Math.min(width, height) * 0.04));
}

function formatWaveLabel(wIdx: number): string {
  const strings = t(lang);
  if (wIdx >= WAVES_PER_STAGE - 1) {
    return strings.bossWave;
  }
  return `${strings.wave} ${wIdx + 1}/${WAVES_PER_STAGE - 1}`;
}

function showBanner(text: string, duration: number, isBoss = false): void {
  waveBannerText.textContent = text;
  bannerIsBoss = isBoss;
  waveBanner.classList.toggle('boss-warning', isBoss);
  waveBanner.classList.remove('hidden');
  bannerTimer = duration;
}

function hideBanner(): void {
  bannerTimer = 0;
  waveBanner.classList.add('hidden');
}

function persistCurrentRun(): void {
  if (hearts <= 0) return;
  const snapshot: SavedRun = {
    stage,
    waveIndex,
    hearts,
    score,
    shipId: currentShipCfg.id,
    savedAt: Date.now(),
  };
  savedRun = snapshot;
  saveRun(snapshot);
}

function updateBestScore(): void {
  if (score > career.bestScore) {
    career.bestScore = score;
    isNewBest = true;
    saveCareer(career);
  }
}

function renderHearts(): void {
  heartsEl.innerHTML = '';
  for (let i = 0; i < MAX_HEARTS; i++) {
    const filled = i < hearts;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', filled ? 'heart-icon' : 'heart-icon lost');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    );
    path.setAttribute('fill', filled ? '#ff3b6b' : 'none');
    path.setAttribute('stroke', filled ? '#ffd6e2' : '#94a3b8');
    path.setAttribute('stroke-width', '1.9');
    svg.appendChild(path);
    heartsEl.appendChild(svg);
  }
}

function syncSoundUI(): void {
  const strings = t(lang);
  soundIconOn.classList.toggle('hidden', !sound.enabled);
  soundIconOff.classList.toggle('hidden', sound.enabled);
  soundBtn.setAttribute('aria-label', sound.enabled ? strings.soundOn : strings.soundOff);
}

function syncBossHud(): void {
  const boss = enemies.find((e) => e.kind === 'boss');
  const shouldShow = Boolean(boss) && (mode === 'playing' || mode === 'paused');
  bossHud.classList.toggle('hidden', !shouldShow);
  if (boss) {
    const pct = Math.max(0, Math.min(100, Math.ceil((boss.hp / boss.maxHp) * 100)));
    bossBarFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
    bossHpText.textContent = `${pct}%`;
  }
}

function applyLanguage(): void {
  const strings = t(lang);
  document.documentElement.lang = lang;
  document.title = lang === 'ja' ? strings.title : `${strings.title} | 地球をエーリアンから守るぞ`;

  gameTitle.textContent = strings.title;
  gameSubtitle.textContent = strings.subtitle;
  scoreLabel.textContent = strings.score;
  stageText.textContent = `${strings.stage} ${stage}`;
  waveText.textContent = formatWaveLabel(waveIndex);
  hudWave.classList.toggle('boss-active', waveIndex >= WAVES_PER_STAGE - 1);
  bossNameLabel.textContent = strings.bossName;
  pauseBtn.setAttribute('aria-label', strings.pause);
  controlsHint.textContent = strings.controlsHint;

  // Title Continue vs New Game buttons
  if (savedRun) {
    continueBtn.classList.remove('hidden');
    continueBtnLabel.textContent = strings.continueRun;
    continueBtnMeta.textContent = `${strings.stage} ${savedRun.stage} · ${formatWaveLabel(savedRun.waveIndex)}`;
    startBtnLabel.textContent = strings.newGame;
    startBtn.classList.add('secondary-mode');
  } else {
    continueBtn.classList.add('hidden');
    startBtnLabel.textContent = strings.start;
    startBtn.classList.remove('secondary-mode');
  }

  // Title persistent progress badges
  let showStats = false;
  if (career.bestScore > 0) {
    titleBest.textContent = `${strings.best}: ${career.bestScore}`;
    titleBest.classList.remove('hidden');
    showStats = true;
  } else {
    titleBest.classList.add('hidden');
  }
  if (career.highestStageCleared > 0) {
    titleCleared.textContent = `${strings.stageClearedBadge}: ${career.highestStageCleared}`;
    titleCleared.classList.remove('hidden');
    showStats = true;
  } else {
    titleCleared.classList.add('hidden');
  }
  titleStats.classList.toggle('hidden', !showStats);

  // Pause overlay
  pauseTitle.textContent = strings.paused;
  pauseMeta.textContent = `${strings.stage} ${stage} · ${formatWaveLabel(waveIndex)}`;
  pauseSavedText.textContent = strings.progressSaved;
  resumeBtn.textContent = strings.resume;
  pauseRestartBtn.textContent = strings.restart;
  pauseTitleBtn.textContent = strings.saveAndTitle;

  // Victory overlay
  victoryTitle.textContent = strings.victoryTitle;
  victorySubtitle.textContent = `${strings.stage} ${stage} · ${strings.victorySubtitle}`;
  victoryNewBest.textContent = strings.newBest;
  vicScoreLabel.textContent = strings.score;
  vicBestLabel.textContent = strings.best;
  nextStageBtn.textContent = `${strings.nextStage} (${strings.stage} ${stage + 1})`;
  victoryTitleBtn.textContent = strings.toTitle;

  // Game Over overlay
  gameoverTitle.textContent = strings.gameOver;
  newBestBadge.textContent = strings.newBest;
  goScoreLabel.textContent = strings.score;
  goBestLabel.textContent = strings.best;
  retryStageBtn.textContent = strings.retryStage;
  replayBtn.textContent = strings.playAgain;
  titleBtn.textContent = strings.toTitle;

  langToggle.querySelectorAll('span[data-lang]').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-lang') === lang);
  });

  syncSoundUI();
}

function syncModeUI(): void {
  const inGame =
    mode === 'playing' || mode === 'paused' || mode === 'dying' || mode === 'boss_defeated';
  hudLeft.classList.toggle('hidden', !inGame);
  hudScore.classList.toggle('hidden', !inGame);
  pauseBtn.classList.toggle('hidden', mode !== 'playing');
  titleOverlay.classList.toggle('hidden', mode !== 'title');
  pauseOverlay.classList.toggle('hidden', mode !== 'paused');
  victoryOverlay.classList.toggle('hidden', mode !== 'victory');
  gameoverOverlay.classList.toggle('hidden', mode !== 'gameover');

  if (!inGame) {
    hideBanner();
  }

  if (mode === 'victory') {
    vicScoreValue.textContent = String(score);
    vicBestValue.textContent = String(career.bestScore);
    victoryNewBest.classList.toggle('hidden', !isNewBest);
  } else if (mode === 'gameover') {
    goScoreValue.textContent = String(score);
    goBestValue.textContent = String(career.bestScore);
    newBestBadge.classList.toggle('hidden', !isNewBest);
  }

  syncBossHud();
  applyLanguage();
}

function startWave(wIdx: number): void {
  waveIndex = wIdx;
  const def = stageWaves[waveIndex] ?? stageWaves[stageWaves.length - 1];
  pendingSpawns = def.spawns.map((s) => ({ ...s }));
  waveClock = 0;
  waveTransitionTimer = 0;
  escapingBossAlien.active = false;

  const strings = t(lang);
  if (def.isBossWave) {
    showBanner(strings.bossWarning, 2.5, true);
    sound.playBossWarning();
  } else {
    showBanner(`${strings.stage} ${stage} · ${strings.waveIncoming} ${waveIndex + 1}`, 1.85, false);
  }

  persistCurrentRun();
  syncModeUI();
}

function beginRun(options: {
  startStage: number;
  startWaveIndex: number;
  startHearts: number;
  startScore: number;
  shipId?: string;
}): void {
  sound.unlock();
  input.resetTouch();

  stage = options.startStage;
  stageWaves = buildStageWaves(stage);
  hearts = Math.max(1, Math.min(MAX_HEARTS, options.startHearts));
  score = Math.max(0, options.startScore);
  isNewBest = false;
  currentShipCfg = getShipConfig(options.shipId ?? career.selectedShipId);

  mode = 'playing';
  shakeTime = 0;
  lasers.length = 0;
  enemies.length = 0;
  particles.length = 0;
  shockwaves.length = 0;
  scorePops.length = 0;
  escapingBossAlien.active = false;

  ship.x = width * 0.78;
  ship.y = height * 0.5;
  ship.tiltAngle = 0;
  ship.cooldown = 0;
  ship.moving = false;
  ship.invincibleTimer = 0.8;
  ship.muzzleFlash = 0;
  ship.visible = true;

  scoreValue.textContent = String(score);
  renderHearts();
  startWave(options.startWaveIndex);
}

function startNewGame(): void {
  clearSavedRun();
  savedRun = null;
  beginRun({
    startStage: 1,
    startWaveIndex: 0,
    startHearts: MAX_HEARTS,
    startScore: 0,
  });
}

function continueSavedGame(): void {
  if (!savedRun) {
    startNewGame();
    return;
  }
  beginRun({
    startStage: savedRun.stage,
    startWaveIndex: Math.min(savedRun.waveIndex, WAVES_PER_STAGE - 1),
    startHearts: savedRun.hearts,
    startScore: savedRun.score,
    shipId: savedRun.shipId,
  });
}

function retryCurrentStage(): void {
  beginRun({
    startStage: stage,
    startWaveIndex: 0,
    startHearts: MAX_HEARTS,
    startScore: score,
  });
}

function startNextStage(): void {
  beginRun({
    startStage: stage + 1,
    startWaveIndex: 0,
    startHearts: MAX_HEARTS,
    startScore: score,
  });
}

function pauseGame(): void {
  if (mode !== 'playing') return;
  input.resetTouch();
  persistCurrentRun();
  mode = 'paused';
  syncModeUI();
}

function resumeGame(): void {
  if (mode !== 'paused') return;
  sound.unlock();
  input.resetTouch();
  mode = 'playing';
  syncModeUI();
}

function showTitle(saveFirst = false): void {
  if (saveFirst && (mode === 'playing' || mode === 'paused') && hearts > 0) {
    persistCurrentRun();
  }
  input.resetTouch();
  mode = 'title';
  lasers.length = 0;
  enemies.length = 0;
  particles.length = 0;
  shockwaves.length = 0;
  scorePops.length = 0;
  escapingBossAlien.active = false;
  savedRun = loadSavedRun();
  syncModeUI();
}

// Button Listeners
langToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  lang = lang === 'ja' ? 'en' : 'ja';
  saveLang(lang);
  applyLanguage();
});

soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.enabled = !sound.enabled;
  if (sound.enabled) sound.unlock();
  career.soundEnabled = sound.enabled;
  saveCareer(career);
  syncSoundUI();
});

pauseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  pauseGame();
});

resumeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  resumeGame();
});

pauseRestartBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  startNewGame();
});

pauseTitleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  showTitle(true);
});

continueBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  continueSavedGame();
});

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  startNewGame();
});

nextStageBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  startNextStage();
});

victoryTitleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  showTitle(false);
});

retryStageBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  retryCurrentStage();
});

replayBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  startNewGame();
});

titleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  showTitle(false);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'playing') {
    pauseGame();
  }
});

// Canvas sizing & Starfield
function resize(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ship.x = Math.min(Math.max(ship.x, 34), width - 34);
  ship.y = Math.min(Math.max(ship.y, 44), height - 34);
}

function initStars(): void {
  stars.length = 0;
  for (let i = 0; i < 110; i++) {
    const layer = i % 3;
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r:
        layer === 2
          ? 1.8 + Math.random() * 1.4
          : layer === 1
            ? 1.2 + Math.random() * 1.0
            : 0.8 + Math.random() * 0.7,
      speed:
        layer === 2
          ? 70 + Math.random() * 40
          : layer === 1
            ? 36 + Math.random() * 24
            : 16 + Math.random() * 14,
      alpha: layer === 2 ? 0.72 + Math.random() * 0.28 : 0.32 + Math.random() * 0.42,
      tint: i % 5 === 0 ? 'warm' : i % 3 === 0 ? 'blue' : 'white',
      twinklePhase: Math.random() * Math.PI * 2,
    });
  }
}

function triggerShake(duration: number, intensity: number): void {
  shakeTime = Math.max(shakeTime, duration);
  shakeIntensity = Math.max(shakeIntensity, intensity);
}

// Enemy Spawning
function spawnEnemy(item: WaveSpawnItem): void {
  const topSafe = 92;
  const bottomSafe = 72;
  const usableH = Math.max(120, height - topSafe - bottomSafe);
  const anchorY = topSafe + item.ny * usableH;

  if (item.kind === 'regular') {
    const r = getRegularAlienRadius();
    const hp = stage >= 3 ? 3 : 2;
    enemies.push({
      kind: 'regular',
      x: -r - 24,
      y: anchorY,
      anchorX: Math.max(r + 36, Math.min(width * 0.48, item.targetNx * width)),
      anchorY,
      radius: r,
      hp,
      maxHp: hp,
      phase: Math.random() * Math.PI * 2,
      pattern: item.pattern,
      age: 0,
      fireTimer: 1.1 + Math.random() * 1.4,
      flashTimer: 0,
      popScale: 1,
      attackCycle: 0,
      burstRemaining: 0,
      burstTimer: 0,
      chargeRatio: 0,
    });
  } else if (item.kind === 'miniboss') {
    const r = getMiniBossRadius();
    const hp = 7 + (stage - 1) * 2;
    enemies.push({
      kind: 'miniboss',
      x: -r - 40,
      y: anchorY,
      anchorX: Math.max(r + 50, Math.min(width * 0.4, item.targetNx * width)),
      anchorY,
      radius: r,
      hp,
      maxHp: hp,
      phase: Math.random() * Math.PI * 2,
      pattern: item.pattern,
      age: 0,
      fireTimer: 1.5,
      flashTimer: 0,
      popScale: 1,
      attackCycle: 0,
      burstRemaining: 0,
      burstTimer: 0,
      chargeRatio: 0,
    });
  } else {
    // Solo Big Boss UFO!
    const r = getBossRadius();
    const hp = 34 + (stage - 1) * 14;
    enemies.push({
      kind: 'boss',
      x: -r - 80,
      y: height * 0.5,
      anchorX: Math.max(r + 54, width * 0.24),
      anchorY: height * 0.5,
      radius: r,
      hp,
      maxHp: hp,
      phase: 0,
      pattern: 'hover',
      age: 0,
      fireTimer: 1.9,
      flashTimer: 0,
      popScale: 1,
      attackCycle: 0,
      burstRemaining: 0,
      burstTimer: 0,
      chargeRatio: 0,
    });
    syncBossHud();
  }
}

// Pink Alien Lasers
function fireEnemyLaser(x: number, y: number, vx: number, vy: number, thickness = 5.2): void {
  lasers.push({
    x,
    y,
    vx,
    vy,
    life: 4.5,
    fromPlayer: false,
    damage: 1,
    thickness,
  });
}

// Visual FX
function spawnHitSparks(x: number, y: number, color: string): void {
  const colors = [color, '#ffffff', '#ffdf5e', '#38e8ff'];
  for (let i = 0; i < 8; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 75 + Math.random() * 165;
    const maxLife = 0.22 + Math.random() * 0.2;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 2.2 + Math.random() * 3.2,
      color: colors[i % colors.length],
      alpha: 1,
      life: maxLife,
      maxLife,
      kind: i % 2 === 0 ? 'spark' : 'ember',
      angle: a,
      spin: (Math.random() - 0.5) * 9,
      drag: 0.94,
    });
  }
}

function spawnEnemyExplosion(x: number, y: number, radius: number, kind: EnemyKind, points: number): void {
  const isBig = kind !== 'regular';
  const ringColor = kind === 'boss' ? '#ff47b6' : kind === 'miniboss' ? '#ffdf5e' : '#25ff9e';
  shockwaves.push({
    x,
    y,
    radius: radius * 0.3,
    maxRadius: radius * (kind === 'boss' ? 2.9 : 2.3),
    color: ringColor,
    life: isBig ? 0.48 : 0.32,
    maxLife: isBig ? 0.48 : 0.32,
  });
  shockwaves.push({
    x,
    y,
    radius: radius * 0.14,
    maxRadius: radius * 1.6,
    color: '#ffffff',
    life: 0.24,
    maxLife: 0.24,
  });

  const palette =
    kind === 'boss'
      ? ['#ff47b6', '#38d3ec', '#8b5cf6', '#ffdf5e', '#ffffff']
      : kind === 'miniboss'
        ? ['#ff4757', '#48c6ff', '#ffd60a', '#ff66c4', '#ffffff']
        : ['#25ff9e', '#5bffb8', '#ff66c4', '#ffdf5e', '#ffffff'];

  const count = kind === 'boss' ? 54 : kind === 'miniboss' ? 30 : 18;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const spd = (isBig ? 100 : 75) + Math.random() * (isBig ? 280 : 190);
    const maxLife = (isBig ? 0.45 : 0.32) + Math.random() * 0.38;
    particles.push({
      x: x + (Math.random() - 0.5) * radius * 0.4,
      y: y + (Math.random() - 0.5) * radius * 0.4,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: (isBig ? 4.5 : 3) + Math.random() * (isBig ? 6 : 4),
      color: palette[i % palette.length],
      alpha: 1,
      life: maxLife,
      maxLife,
      kind: i % 3 === 0 ? 'shard' : i % 3 === 1 ? 'spark' : 'ember',
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 11,
      drag: 0.94,
    });
  }

  triggerShake(kind === 'boss' ? 0.45 : kind === 'miniboss' ? 0.24 : 0.12, kind === 'boss' ? 11 : kind === 'miniboss' ? 6.5 : 3.5);
  sound.playExplosion(isBig);

  if (points > 0) {
    scorePops.push({
      x,
      y: y - 10,
      text: `+${points}`,
      color: kind === 'boss' ? '#4ade80' : '#ffdf5e',
      life: 0.85,
      maxLife: 0.85,
    });
  }
}

function spawnShipExplosion(x: number, y: number): void {
  const colors = ['#22c55e', '#ff4d2e', '#38bdf8', '#ffdf5e', '#ffffff'];
  shockwaves.push({
    x,
    y,
    radius: 12,
    maxRadius: 120,
    color: '#38e8ff',
    life: 0.52,
    maxLife: 0.52,
  });
  for (let i = 0; i < 44; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 80 + Math.random() * 290;
    const maxLife = 0.48 + Math.random() * 0.45;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 4 + Math.random() * 6,
      color: colors[i % colors.length],
      alpha: 1,
      life: maxLife,
      maxLife,
      kind: i % 3 === 0 ? 'shard' : 'ember',
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 10,
      drag: 0.95,
    });
  }
  triggerShake(0.35, 10);
  sound.playExplosion(true);
}

function damagePlayer(): void {
  if (ship.invincibleTimer > 0 || mode !== 'playing') return;
  hearts = Math.max(0, hearts - 1);
  renderHearts();
  sound.playPlayerDamage();
  spawnHitSparks(ship.x, ship.y, '#ff47b6');

  if (hearts <= 0) {
    ship.visible = false;
    spawnShipExplosion(ship.x, ship.y);
    clearSavedRun();
    savedRun = null;
    updateBestScore();
    mode = 'dying';
    dyingTimer = 0.9;
  } else {
    ship.invincibleTimer = 1.4;
    triggerShake(0.22, 6.5);
    persistCurrentRun();
  }
}

function updateStars(dt: number): void {
  for (const s of stars) {
    s.x += s.speed * dt;
    if (s.x > width + 4) {
      s.x = -4;
      s.y = Math.random() * height;
    }
  }
}

function updateEffects(dt: number): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    const damping = Math.pow(p.drag, dt * 60);
    p.vx *= damping;
    p.vy *= damping;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    p.alpha = Math.max(0, p.life / p.maxLife);
  }

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.life -= dt;
    if (sw.life <= 0) {
      shockwaves.splice(i, 1);
      continue;
    }
    const progress = 1 - sw.life / sw.maxLife;
    sw.radius = sw.maxRadius * (1 - Math.pow(1 - progress, 3));
  }

  for (let i = scorePops.length - 1; i >= 0; i--) {
    const pop = scorePops[i];
    pop.life -= dt;
    pop.y -= 44 * dt;
    if (pop.life <= 0) {
      scorePops.splice(i, 1);
    }
  }

  if (escapingBossAlien.active) {
    escapingBossAlien.x += escapingBossAlien.vx * dt;
    escapingBossAlien.y += escapingBossAlien.vy * dt;
    escapingBossAlien.angle += 7.5 * dt;
  }

  if (shakeTime > 0) {
    shakeTime = Math.max(0, shakeTime - dt);
  }

  if (bannerTimer > 0 && mode === 'playing') {
    bannerTimer -= dt;
    if (bannerTimer <= 0) {
      hideBanner();
    }
  }
}

function updateEnemies(dt: number): void {
  const shipHitR = getShipHitRadius();
  const topBound = 84;
  const bottomBound = height - 64;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const en = enemies[i];
    en.age += dt;
    en.flashTimer = Math.max(0, en.flashTimer - dt);
    en.popScale += (1 - en.popScale) * Math.min(1, 14 * dt);

    // Smooth entry & lively movement patterns
    const enterEase = 1 - Math.exp(-3.2 * dt);

    if (en.kind === 'regular') {
      const patrolOffsetX = Math.sin(en.age * 1.4 + en.phase) * 34;
      const targetX = en.anchorX + patrolOffsetX;
      en.x += (targetX - en.x) * enterEase;

      const amp = en.pattern === 'swoop' ? Math.min(95, height * 0.16) : Math.min(54, height * 0.09);
      const freq = en.pattern === 'swoop' ? 1.85 : 2.3;
      const targetY = Math.max(
        topBound,
        Math.min(bottomBound, en.anchorY + Math.sin(en.age * freq + en.phase) * amp),
      );
      en.y += (targetY - en.y) * Math.min(1, 5.5 * dt);

      // Shoot pink lasers!
      if (en.x > en.radius * 0.4) {
        en.fireTimer -= dt;
        if (en.fireTimer <= 0) {
          const dx = ship.x - en.x;
          const dy = ship.y - en.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const spd = 300 + Math.min(110, stage * 24);
          // Slight gentle aim toward player
          const angle = Math.atan2(dy / dist, Math.max(0.45, dx / dist));
          fireEnemyLaser(
            en.x + en.radius * 0.85,
            en.y,
            Math.cos(angle) * spd,
            Math.sin(angle) * spd,
            4.8,
          );
          sound.playEnemyLaser();
          en.fireTimer = Math.max(1.35, 2.6 - stage * 0.14) + Math.random() * 1.1;
        }
      }
    } else if (en.kind === 'miniboss') {
      const patrolOffsetX = Math.sin(en.age * 1.1 + en.phase) * 40;
      en.x += (en.anchorX + patrolOffsetX - en.x) * (1 - Math.exp(-2.4 * dt));

      const amp = Math.min(110, height * 0.19);
      const targetY = Math.max(
        topBound + 18,
        Math.min(bottomBound - 18, en.anchorY + Math.sin(en.age * 1.35 + en.phase) * amp),
      );
      en.y += (targetY - en.y) * Math.min(1, 4 * dt);

      if (en.x > en.radius * 0.3) {
        en.fireTimer -= dt;
        if (en.fireTimer <= 0) {
          // Twin/triple angled pink laser burst
          const baseAngle = Math.atan2(ship.y - en.y, Math.max(140, ship.x - en.x));
          const spd = 340 + Math.min(100, stage * 22);
          const offsets = [-0.22, 0, 0.22];
          for (const off of offsets) {
            fireEnemyLaser(
              en.x + en.radius * 0.72,
              en.y + en.radius * 0.25,
              Math.cos(baseAngle + off) * spd,
              Math.sin(baseAngle + off) * spd,
              5.6,
            );
          }
          sound.playEnemyLaser();
          en.fireTimer = Math.max(1.45, 2.35 - stage * 0.12);
        }
      }
    } else {
      // BIG BOSS UFO! Enters dramatically and cycles between 3 pink laser attack patterns
      const isPhase2 = en.hp <= en.maxHp * 0.5;
      const bossTargetX = en.anchorX + Math.sin(en.age * 0.9) * 32;
      en.x += (bossTargetX - en.x) * (1 - Math.exp(-2.0 * dt));

      const bossAmp = Math.max(70, (height - topBound - bottomBound - en.radius * 1.4) * 0.45);
      const bossFreq = isPhase2 ? 1.35 : 0.95;
      const bossTargetY = height * 0.5 + Math.sin(en.age * bossFreq) * bossAmp;
      en.y += (bossTargetY - en.y) * Math.min(1, 3.6 * dt);

      if (en.x > en.radius * 0.45) {
        if (en.burstRemaining > 0) {
          en.chargeRatio = 0.85;
          en.burstTimer -= dt;
          if (en.burstTimer <= 0) {
            const pattern = en.attackCycle % 3;
            const spd = (isPhase2 ? 390 : 340) + Math.min(80, stage * 18);

            if (pattern === 0) {
              // Aimed pink laser shots from front yellow pod
              const angle = Math.atan2(ship.y - en.y, Math.max(120, ship.x - en.x));
              fireEnemyLaser(
                en.x + en.radius * 0.78,
                en.y + en.radius * 0.3,
                Math.cos(angle) * spd,
                Math.sin(angle) * spd,
                6.6,
              );
              en.burstTimer = isPhase2 ? 0.2 : 0.26;
            } else if (pattern === 1) {
              // Fan spread of pink lasers
              const count = isPhase2 ? 7 : 5;
              const spread = isPhase2 ? 0.95 : 0.78;
              for (let k = 0; k < count; k++) {
                const frac = k / (count - 1) - 0.5;
                const angle = frac * spread;
                fireEnemyLaser(
                  en.x + en.radius * 0.72,
                  en.y + en.radius * 0.22,
                  Math.cos(angle) * spd,
                  Math.sin(angle) * spd,
                  6.2,
                );
              }
              en.burstTimer = 0.55;
            } else {
              // Twin sweeping pink streams from the two huge bottom pods
              const sweep = Math.sin(en.age * 4) * 0.26;
              fireEnemyLaser(
                en.x + en.radius * 0.55,
                en.y + en.radius * 0.52,
                Math.cos(sweep) * spd,
                Math.sin(sweep) * spd,
                6.0,
              );
              fireEnemyLaser(
                en.x + en.radius * 0.55,
                en.y - en.radius * 0.1,
                Math.cos(-sweep) * spd,
                Math.sin(-sweep) * spd,
                6.0,
              );
              en.burstTimer = isPhase2 ? 0.22 : 0.28;
            }

            sound.playEnemyLaser();
            en.burstRemaining -= 1;
            if (en.burstRemaining <= 0) {
              en.attackCycle += 1;
              en.fireTimer = isPhase2 ? 1.2 : 1.65;
              en.chargeRatio = 0;
            }
          }
        } else {
          en.fireTimer -= dt;
          en.chargeRatio = en.fireTimer < 0.65 ? Math.max(0, 1 - en.fireTimer / 0.65) : 0;
          if (en.fireTimer <= 0) {
            const pattern = en.attackCycle % 3;
            en.burstRemaining = pattern === 1 ? (isPhase2 ? 2 : 1) : isPhase2 ? 4 : 3;
            en.burstTimer = 0;
          }
        }
      }
    }

    // Player Lasers vs Enemy
    let destroyed = false;
    for (let j = lasers.length - 1; j >= 0; j--) {
      const l = lasers[j];
      if (!l.fromPlayer) continue;
      if (Math.hypot(l.x - en.x, l.y - en.y) <= en.radius * 0.94 + 8) {
        lasers.splice(j, 1);
        en.hp -= l.damage;
        en.flashTimer = 0.11;
        en.popScale = en.kind === 'boss' ? 1.05 : 1.15;
        spawnHitSparks(l.x, l.y, currentShipCfg.laserColor);

        if (en.kind === 'boss') {
          syncBossHud();
        }

        if (en.hp <= 0) {
          const pts = en.kind === 'boss' ? 500 : en.kind === 'miniboss' ? 100 : 20;
          score += pts;
          scoreValue.textContent = String(score);
          career.aliensDefeated += 1;
          updateBestScore();
          saveCareer(career);

          spawnEnemyExplosion(en.x, en.y, en.radius, en.kind, pts);

          if (en.kind === 'boss') {
            lastBossX = en.x;
            lastBossY = en.y;
            enemies.splice(i, 1);
            // Clear enemy pink lasers for fair celebration!
            for (let k = lasers.length - 1; k >= 0; k--) {
              if (!lasers[k].fromPlayer) lasers.splice(k, 1);
            }
            syncBossHud();

            // Launch the 3-antennae Boss Alien dizzy out of the wrecked UFO!
            escapingBossAlien.active = true;
            escapingBossAlien.x = lastBossX;
            escapingBossAlien.y = lastBossY;
            escapingBossAlien.vx = -220;
            escapingBossAlien.vy = -170;
            escapingBossAlien.angle = 0;
            escapingBossAlien.radius = Math.max(28, Math.min(40, en.radius * 0.42));

            career.bossesDefeated += 1;
            career.highestStageCleared = Math.max(career.highestStageCleared, stage);
            saveCareer(career);

            // Auto-save checkpoint at Next Stage so returning continues right at Stage + 1!
            const nextRun: SavedRun = {
              stage: stage + 1,
              waveIndex: 0,
              hearts: MAX_HEARTS,
              score,
              shipId: currentShipCfg.id,
              savedAt: Date.now(),
            };
            savedRun = nextRun;
            saveRun(nextRun);

            mode = 'boss_defeated';
            bossDefeatedTimer = 2.0;
            bossChainBurstTimer = 0.25;
            sound.playVictoryFanfare();
          } else {
            enemies.splice(i, 1);
          }

          destroyed = true;
          break;
        } else {
          sound.playHit();
        }
      }
    }
    if (destroyed) continue;

    // Player Ship vs Enemy body collision
    if (ship.invincibleTimer <= 0 && mode === 'playing') {
      if (Math.hypot(ship.x - en.x, ship.y - en.y) <= shipHitR + en.radius * 0.78) {
        damagePlayer();
      }
    }
  }
}

function updatePlaying(dt: number, state: ReturnType<InputManager['poll']>): void {
  ship.moving = false;
  ship.invincibleTimer = Math.max(0, ship.invincibleTimer - dt);
  ship.muzzleFlash = Math.max(0, ship.muzzleFlash - dt);

  let verticalVel = 0;

  // Move ship freely anywhere in the field — exact Rock Blast feel!
  if (state.dragTarget.active) {
    sound.unlock();
    const dx = state.dragTarget.x - ship.x;
    const dy = state.dragTarget.y - ship.y;
    const dist = Math.hypot(dx, dy);
    const follow = 1 - Math.exp(-22 * dt);

    ship.x += dx * follow;
    ship.y += dy * follow;
    verticalVel = (dy * follow) / Math.max(dt, 0.008);

    if (dist > 4) {
      ship.moving = true;
    }
  } else if (Math.hypot(state.moveX, state.moveY) > 0.01) {
    sound.unlock();
    ship.x += state.moveX * currentShipCfg.speed * dt;
    ship.y += state.moveY * currentShipCfg.speed * dt;
    verticalVel = state.moveY * currentShipCfg.speed;
    ship.moving = true;
  }

  // Subtle banking tilt while always facing left
  const targetTilt = Math.max(-0.14, Math.min(0.14, -verticalVel / 1800));
  ship.tiltAngle += (targetTilt - ship.tiltAngle) * Math.min(1, 14 * dt);

  const shipSize = getShipDrawSize();
  const padX = shipSize * 0.65;
  const padTop = Math.max(76, shipSize * 0.72);
  const padBottom = shipSize * 0.65;
  ship.x = Math.min(Math.max(ship.x, padX), width - padX);
  ship.y = Math.min(Math.max(ship.y, padTop), height - padBottom);

  // Shoot bright blue lasers straight to the left (like Rock Blast!)
  ship.cooldown = Math.max(0, ship.cooldown - dt);
  if (state.fire && ship.cooldown <= 0) {
    sound.unlock();
    const noseDist = shipSize * 0.72;
    lasers.push({
      x: ship.x - noseDist,
      y: ship.y + shipSize * 0.03,
      vx: -currentShipCfg.laserSpeed,
      vy: 0,
      life: 2.0,
      fromPlayer: true,
      damage: currentShipCfg.laserDamage,
      thickness: 5.2,
    });
    ship.cooldown = currentShipCfg.fireCooldown;
    ship.muzzleFlash = 0.075;
    sound.playPlayerLaser();
  }

  // Wave spawning timeline
  waveClock += dt;
  for (let i = pendingSpawns.length - 1; i >= 0; i--) {
    if (waveClock >= pendingSpawns[i].delay) {
      spawnEnemy(pendingSpawns[i]);
      pendingSpawns.splice(i, 1);
    }
  }

  // Update all lasers (player blue & alien pink)
  const shipHitR = getShipHitRadius();
  for (let i = lasers.length - 1; i >= 0; i--) {
    const l = lasers[i];
    l.x += l.vx * dt;
    l.y += l.vy * dt;
    l.life -= dt;
    if (l.life <= 0 || l.x < -40 || l.x > width + 40 || l.y < -40 || l.y > height + 40) {
      lasers.splice(i, 1);
      continue;
    }

    // Alien pink laser vs Player ship
    if (!l.fromPlayer && ship.invincibleTimer <= 0) {
      if (Math.hypot(l.x - ship.x, l.y - ship.y) <= shipHitR + 7) {
        lasers.splice(i, 1);
        damagePlayer();
      }
    }
  }

  // Update enemies & collisions
  updateEnemies(dt);

  // Check wave completion -> advance to next wave or solo Big Boss!
  if (mode === 'playing' && pendingSpawns.length === 0 && enemies.length === 0) {
    if (waveIndex < WAVES_PER_STAGE - 1) {
      if (waveTransitionTimer === 0) {
        sound.playWaveClear();
        showBanner(t(lang).waveCleared, 1.15, false);
        waveTransitionTimer = 1.45;
      } else {
        waveTransitionTimer -= dt;
        if (waveTransitionTimer <= 0) {
          startWave(waveIndex + 1);
        }
      }
    }
  }
}

function drawTitleDiorama(): void {
  const minSide = Math.min(width, height);
  const shipSize = Math.max(58, Math.min(82, minSide * 0.11));

  // Player ship hovering heroically on the right side facing left
  const shipX = width * 0.78;
  const shipY = height * 0.48 + Math.sin(elapsed * 2.2) * 8;
  drawPlayerShip(
    ctx,
    shipX,
    shipY,
    Math.sin(elapsed * 2.2) * 0.04,
    shipSize,
    1.05,
    currentShipCfg,
    0,
    false,
    elapsed,
    false,
  );

  // Decorative electric blue laser streak firing from ship on title screen
  const boltProgress = (elapsed * 0.9) % 1;
  const boltX = shipX - shipSize * 0.85 - boltProgress * (width * 0.34);
  if (boltX > width * 0.32) {
    drawLaserBolt(
      ctx,
      boltX,
      shipY + 2,
      -520,
      0,
      currentShipCfg.laserColor,
      currentShipCfg.laserGlow,
      currentShipCfg.laserCore,
      5,
      0.06,
    );
  }

  // Decorative Big Boss UFO & Mini-Boss & 2-antennae aliens on the left side!
  const bossR = Math.max(46, Math.min(68, minSide * 0.095));
  drawBigBossShip(
    ctx,
    width * 0.17,
    height * 0.36 + Math.sin(elapsed * 1.4) * 8,
    bossR,
    elapsed,
    0.1,
    false,
    1,
  );

  const miniR = Math.max(28, Math.min(40, minSide * 0.056));
  drawMiniBossShip(
    ctx,
    width * 0.27,
    height * 0.68 + Math.sin(elapsed * 1.9 + 1.4) * 7,
    miniR,
    elapsed,
    1.4,
    1,
    false,
    1,
  );

  const alienR = Math.max(19, Math.min(26, minSide * 0.036));
  drawRegularAlien(
    ctx,
    width * 0.12,
    height * 0.65 + Math.sin(elapsed * 2.6 + 0.5) * 6,
    alienR,
    elapsed,
    0.5,
    shipX,
    shipY,
    false,
  );
  drawRegularAlien(
    ctx,
    width * 0.33,
    height * 0.45 + Math.sin(elapsed * 2.4 + 2.3) * 6,
    alienR * 0.92,
    elapsed,
    2.3,
    shipX,
    shipY,
    false,
  );
}

function draw(): void {
  ctx.save();
  if (shakeTime > 0) {
    const mag = shakeIntensity * (shakeTime / 0.28);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  // Deep Space + Big Red Sun + Blue/Green Earth (IMG_3158.PNG)
  drawBackgroundSpace(ctx, width, height, elapsed, stars);

  if (mode === 'title') {
    drawTitleDiorama();
  } else {
    // Lasers (Blue player lasers & Hot Pink alien lasers)
    for (const l of lasers) {
      if (l.fromPlayer) {
        drawLaserBolt(
          ctx,
          l.x,
          l.y,
          l.vx,
          l.vy,
          currentShipCfg.laserColor,
          currentShipCfg.laserGlow,
          currentShipCfg.laserCore,
          l.thickness,
        );
      } else {
        drawLaserBolt(
          ctx,
          l.x,
          l.y,
          l.vx,
          l.vy,
          '#ff47b6',
          'rgba(255, 46, 166, 0.52)',
          '#ffe6f5',
          l.thickness,
          0.042,
        );
      }
    }

    // Enemies (Regular 2-antennae aliens, Mini-Boss UFOs, Solo Big Boss UFO)
    for (const en of enemies) {
      if (en.kind === 'regular') {
        drawRegularAlien(
          ctx,
          en.x,
          en.y,
          en.radius,
          elapsed,
          en.phase,
          ship.x,
          ship.y,
          en.flashTimer > 0,
          en.popScale,
        );
      } else if (en.kind === 'miniboss') {
        drawMiniBossShip(
          ctx,
          en.x,
          en.y,
          en.radius,
          elapsed,
          en.phase,
          en.hp / en.maxHp,
          en.flashTimer > 0,
          en.popScale,
        );
      } else {
        drawBigBossShip(
          ctx,
          en.x,
          en.y,
          en.radius,
          elapsed,
          en.chargeRatio,
          en.flashTimer > 0,
          en.popScale,
        );
      }
    }

    // Escaping 3-antennae Boss Alien spinning out of the wrecked Big Boss UFO!
    if (escapingBossAlien.active) {
      ctx.save();
      ctx.translate(escapingBossAlien.x, escapingBossAlien.y);
      ctx.rotate(escapingBossAlien.angle);
      drawBossAlien(ctx, 0, 0, escapingBossAlien.radius, elapsed, 0, ship.x, ship.y, true);
      ctx.restore();
    }

    // Player Spaceship (IMG_3160.heic)
    if (ship.visible) {
      drawPlayerShip(
        ctx,
        ship.x,
        ship.y,
        ship.tiltAngle,
        getShipDrawSize(),
        ship.moving ? 1.18 : 0.85,
        currentShipCfg,
        mode === 'playing' ? ship.muzzleFlash : 0,
        ship.invincibleTimer > 0,
        elapsed,
        mode === 'paused',
      );
    }

    // Shockwave rings
    for (const sw of shockwaves) {
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3 + alpha * 5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Explosion & hit particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.kind === 'shard') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.beginPath();
        ctx.moveTo(-p.size, -p.size * 0.5);
        ctx.lineTo(p.size * 0.4, -p.size * 0.9);
        ctx.lineTo(p.size, p.size * 0.25);
        ctx.lineTo(-p.size * 0.2, p.size * 0.85);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + p.alpha * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating score pops
    ctx.textAlign = 'center';
    ctx.font = '900 20px -apple-system, BlinkMacSystemFont, sans-serif';
    for (const pop of scorePops) {
      const alpha = Math.max(0, pop.life / pop.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  ctx.restore();
}

window.addEventListener('resize', resize);
resize();
initStars();
renderHearts();
syncModeUI();

let lastTime = performance.now();

function loop(now: number): void {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const state = input.poll();

  if (state.gamepadName) {
    gamepadToast.textContent = `🎮 ${t(lang).gamepadReady}`;
    gamepadToast.classList.remove('hidden');
  } else {
    gamepadToast.classList.add('hidden');
  }

  if (mode === 'paused') {
    if (state.pausePressed || state.confirmPressed) {
      resumeGame();
    }
    draw();
    requestAnimationFrame(loop);
    return;
  }

  elapsed += dt;
  updateStars(dt);

  if (mode === 'title') {
    if (state.confirmPressed) {
      if (savedRun) {
        continueSavedGame();
      } else {
        startNewGame();
      }
    }
  } else if (mode === 'playing') {
    if (state.pausePressed) {
      pauseGame();
    } else {
      updatePlaying(dt, state);
    }
  } else if (mode === 'dying') {
    dyingTimer -= dt;
    if (dyingTimer <= 0) {
      mode = 'gameover';
      syncModeUI();
    }
  } else if (mode === 'boss_defeated') {
    bossDefeatedTimer -= dt;
    bossChainBurstTimer -= dt;
    if (bossChainBurstTimer <= 0 && bossDefeatedTimer > 0.4) {
      const bx = lastBossX + (Math.random() - 0.5) * 140;
      const by = lastBossY + (Math.random() - 0.5) * 110;
      spawnEnemyExplosion(bx, by, 42, 'miniboss', 0);
      bossChainBurstTimer = 0.34;
    }
    if (bossDefeatedTimer <= 0) {
      mode = 'victory';
      syncModeUI();
    }
  } else if (mode === 'victory') {
    if (state.confirmPressed) {
      startNextStage();
    }
  } else if (mode === 'gameover') {
    if (state.confirmPressed) {
      retryCurrentStage();
    }
  }

  updateEffects(dt);
  draw();
  requestAnimationFrame(loop);
}

// Keep banner text updated if user toggles language while banner is shown
void bannerIsBoss;

requestAnimationFrame(loop);
