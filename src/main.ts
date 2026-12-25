import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { loadSavedLang, saveLang, t, type Lang } from './i18n';
import { InputManager } from './input';
import {
  getShipConfig,
  HANGAR_PAGE_COUNT,
  isShipUnlocked,
  SHIPS,
  type ShipConfig,
} from './ships';
import { sound } from './sound';
import {
  drawBackgroundSpace,
  drawBigBossShip,
  drawBossAlien,
  drawEnergyOrb,
  drawHazardLane,
  drawLaserBolt,
  drawMiniBossShip,
  drawPlayerShip,
  drawRegularAlien,
  drawUltraBossShip,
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
const hangarBackBtn = document.getElementById('hangar-back-btn') as HTMLButtonElement;
const hudScore = document.getElementById('hud-score')!;
const scoreLabel = document.getElementById('score-label')!;
const scoreValue = document.getElementById('score-value')!;
const scoreMultBadge = document.getElementById('score-mult-badge')!;
const hangarBest = document.getElementById('hangar-best')!;
const hangarBestLabel = document.getElementById('hangar-best-label')!;
const hangarBestValue = document.getElementById('hangar-best-value')!;
const soundBtn = document.getElementById('sound-btn') as HTMLButtonElement;
const soundIconOn = document.getElementById('sound-icon-on')!;
const soundIconOff = document.getElementById('sound-icon-off')!;
const pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement;
const langToggle = document.getElementById('lang-toggle') as HTMLButtonElement;

const unlockToast = document.getElementById('unlock-toast')!;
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
const shipSelectBtn = document.getElementById('ship-select-btn') as HTMLButtonElement;
const shipSelectLabel = document.getElementById('ship-select-label')!;
const controlsHint = document.getElementById('controls-hint')!;
const titleStats = document.getElementById('title-stats')!;
const titleBest = document.getElementById('title-best')!;
const titleCleared = document.getElementById('title-cleared')!;

const hangarOverlay = document.getElementById('hangar-overlay')!;
const hangarTitle = document.getElementById('hangar-title')!;
const hangarPrevBtn = document.getElementById('hangar-prev-btn') as HTMLButtonElement;
const hangarNextBtn = document.getElementById('hangar-next-btn') as HTMLButtonElement;
const hangarPageLabel = document.getElementById('hangar-page-label')!;
const hangarDots = document.getElementById('hangar-dots')!;
const hangarGrid = document.getElementById('hangar-grid')!;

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
const victoryShipsBtn = document.getElementById('victory-ships-btn') as HTMLButtonElement;
const victoryTitleBtn = document.getElementById('victory-title-btn') as HTMLButtonElement;

const gameoverOverlay = document.getElementById('gameover-overlay')!;
const gameoverTitle = document.getElementById('gameover-title')!;
const newBestBadge = document.getElementById('new-best-badge')!;
const goScoreLabel = document.getElementById('go-score-label')!;
const goScoreValue = document.getElementById('go-score-value')!;
const goBestLabel = document.getElementById('go-best-label')!;
const goBestValue = document.getElementById('go-best-value')!;
const retryStageBtn = document.getElementById('retry-stage-btn') as HTMLButtonElement;
const goShipsBtn = document.getElementById('go-ships-btn') as HTMLButtonElement;
const replayBtn = document.getElementById('replay-btn') as HTMLButtonElement;
const titleBtn = document.getElementById('title-btn') as HTMLButtonElement;
const gamepadToast = document.getElementById('gamepad-toast')!;

type GameMode =
  | 'title'
  | 'hangar'
  | 'playing'
  | 'paused'
  | 'dying'
  | 'boss_defeated'
  | 'victory'
  | 'gameover';

interface Laser {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fromPlayer: boolean;
  damage: number;
  thickness: number;
  orbRadius?: number;
  color: string;
  glow: string;
  core: string;
}

interface HazardLane {
  startX: number;
  yCenter: number;
  halfHeight: number;
  phase: 'telegraph' | 'firing';
  timer: number;
  telegraphDuration: number;
  fireDuration: number;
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
  attackCycle: number;
  burstRemaining: number;
  burstTimer: number;
  chargeRatio: number;
  safeSlotIndex: number;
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

function resolveSelectedShip(): ShipConfig {
  const candidate = getShipConfig(career.selectedShipId);
  if (isShipUnlocked(candidate, career.bestScore)) {
    return candidate;
  }
  career.selectedShipId = SHIPS[0].id;
  saveCareer(career);
  return SHIPS[0];
}

let currentShipCfg: ShipConfig = resolveSelectedShip();
sound.enabled = career.soundEnabled;

let mode: GameMode = 'title';
let hangarReturnMode: 'title' | 'victory' | 'gameover' = 'title';
let hangarPage = currentShipCfg.page;
let elapsed = 0;

let stage = 1;
let stageWaves: WaveDefinition[] = buildStageWaves(1);
let waveIndex = 0;
let pendingSpawns: WaveSpawnItem[] = [];
let waveClock = 0;
let waveTransitionTimer = 0;

let score = 0;
let isNewBest = false;
let unlockedDuringRun = false;
let hearts = MAX_HEARTS;
let dyingTimer = 0;
let bossDefeatedTimer = 0;
let bossChainBurstTimer = 0;
let lastBossX = 0;
let lastBossY = 0;
let shakeTime = 0;
let shakeIntensity = 0;

let bannerTimer = 0;
let unlockToastTimer = 0;

const stars: Star[] = [];
const lasers: Laser[] = [];
const hazardLanes: HazardLane[] = [];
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

function getShipName(cfg: ShipConfig): string {
  return lang === 'ja' ? cfg.nameJa : cfg.nameEn;
}

function getBaseShipSize(): number {
  return Math.max(48, Math.min(62, Math.min(width, height) * 0.085));
}

function getShipDrawSize(): number {
  return getBaseShipSize() * currentShipCfg.sizeScale;
}

function getShipHitRadius(): number {
  return getBaseShipSize() * currentShipCfg.hitRadiusScale;
}

function getBossRadius(): number {
  return Math.max(66, Math.min(100, Math.min(width, height) * 0.14));
}

function getUltraBossRadius(): number {
  return Math.max(92, Math.min(144, Math.min(width, height) * 0.2));
}

function getMiniBossRadius(): number {
  return Math.max(36, Math.min(50, Math.min(width, height) * 0.068));
}

function getRegularAlienRadius(): number {
  return Math.max(21, Math.min(30, Math.min(width, height) * 0.04));
}

function formatWaveLabel(wIdx: number): string {
  const strings = t(lang);
  if (wIdx === 2) return strings.bossWave;
  if (wIdx >= 3) return strings.ultraBossWave;
  return `${strings.wave} ${wIdx + 1}/2`;
}

function showBanner(text: string, duration: number, isBoss = false): void {
  waveBannerText.textContent = text;
  waveBanner.classList.toggle('boss-warning', isBoss);
  waveBanner.classList.remove('hidden');
  bannerTimer = duration;
}

function hideBanner(): void {
  bannerTimer = 0;
  waveBanner.classList.add('hidden');
}

function showUnlockToast(shipCfg: ShipConfig): void {
  unlockToast.textContent = t(lang).unlockedToast(getShipName(shipCfg));
  unlockToast.classList.remove('hidden');
  unlockToastTimer = 3.2;
  sound.playWaveClear();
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

function updateBestScoreAndUnlocks(): void {
  const prevBest = career.bestScore;
  if (score > career.bestScore) {
    career.bestScore = score;
    isNewBest = true;
    saveCareer(career);

    for (const s of SHIPS) {
      if (s.unlockScore > 0 && prevBest < s.unlockScore && career.bestScore >= s.unlockScore) {
        unlockedDuringRun = true;
        showUnlockToast(s);
      }
    }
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

function renderShipPreviewCanvas(cfg: ShipConfig): HTMLCanvasElement {
  const preview = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = cfg.isMega ? 244 : 168;
  const cssH = cfg.isMega ? 132 : 102;
  preview.width = Math.round(cssW * dpr);
  preview.height = Math.round(cssH * dpr);
  preview.className = 'ship-preview-canvas';

  const pctx = preview.getContext('2d')!;
  pctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const previewSize = cfg.isMega ? 98 : 66 * Math.min(1.06, cfg.sizeScale);
  drawPlayerShip(pctx, cssW * 0.54, cssH * 0.51, 0, previewSize, 0.9, cfg, 0, false, 0, true);
  return preview;
}

function createPadlockSvg(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M7 11V7a5 5 0 0110 0v4M6 11h12a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a2 2 0 012-2z',
  );
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2.2');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(path);
  return svg;
}

function renderHangar(): void {
  const strings = t(lang);
  hangarPage = Math.max(0, Math.min(HANGAR_PAGE_COUNT - 1, hangarPage));
  hangarGrid.innerHTML = '';
  hangarBestValue.textContent = career.bestScore.toLocaleString();

  // Pagination controls
  hangarPrevBtn.textContent = `◀ ${strings.prevPage}`;
  hangarNextBtn.textContent = `${strings.nextPage} ▶`;
  hangarPrevBtn.disabled = hangarPage <= 0;
  hangarNextBtn.disabled = hangarPage >= HANGAR_PAGE_COUNT - 1;
  hangarPageLabel.textContent = strings.pageLabel(hangarPage + 1, HANGAR_PAGE_COUNT);

  hangarDots.innerHTML = '';
  for (let p = 0; p < HANGAR_PAGE_COUNT; p++) {
    const dotBtn = document.createElement('button');
    dotBtn.type = 'button';
    dotBtn.className = p === hangarPage ? 'page-dot active' : 'page-dot';
    dotBtn.setAttribute('aria-label', strings.pageLabel(p + 1, HANGAR_PAGE_COUNT));
    dotBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hangarPage = p;
      renderHangar();
    });
    hangarDots.appendChild(dotBtn);
  }

  const pageShips = SHIPS.filter((s) => s.page === hangarPage);
  for (const cfg of pageShips) {
    const unlocked = isShipUnlocked(cfg, career.bestScore);
    const isSelected = currentShipCfg.id === cfg.id;

    const card = document.createElement('div');
    card.className = [
      'ship-card',
      cfg.isMega ? 'mega-card' : '',
      unlocked ? 'unlocked' : 'locked',
      isSelected ? 'selected' : '',
    ]
      .filter(Boolean)
      .join(' ');
    card.dataset.shipId = cfg.id;

    const nameEl = document.createElement('div');
    nameEl.className = 'ship-name';
    nameEl.textContent = getShipName(cfg);

    const artWrap = document.createElement('div');
    artWrap.className = 'ship-art-wrap';
    artWrap.appendChild(renderShipPreviewCanvas(cfg));

    if (!unlocked) {
      const lockWrap = document.createElement('div');
      lockWrap.className = 'padlock-badge';
      const circle = document.createElement('div');
      circle.className = 'padlock-circle';
      circle.appendChild(createPadlockSvg());
      lockWrap.appendChild(circle);
      artWrap.appendChild(lockWrap);
    }

    const meta = document.createElement('div');
    meta.className = 'ship-meta';

    const laserChip = document.createElement('span');
    laserChip.className = 'stat-chip';
    const dot = document.createElement('span');
    dot.className = cfg.id === 'rainbow-quad' ? 'laser-dot rainbow' : 'laser-dot';
    if (cfg.id !== 'rainbow-quad') {
      dot.style.background = cfg.laserColor;
      dot.style.boxShadow = `0 0 8px ${cfg.laserColor}`;
    }
    laserChip.appendChild(dot);
    laserChip.appendChild(document.createTextNode(strings.lasers(cfg.laserCount)));
    meta.appendChild(laserChip);

    if (cfg.isMega) {
      const megaChip = document.createElement('span');
      megaChip.className = 'stat-chip chip-mega';
      megaChip.textContent = strings.megaTag;
      meta.appendChild(megaChip);
    }

    if (cfg.isFast) {
      const fastChip = document.createElement('span');
      fastChip.className = 'stat-chip chip-fast';
      fastChip.textContent = strings.fastTag;
      meta.appendChild(fastChip);
    }

    if (cfg.isSlowChallenge) {
      const slowChip = document.createElement('span');
      slowChip.className = 'stat-chip chip-slow';
      slowChip.textContent = strings.slowTag;
      meta.appendChild(slowChip);
    }

    if (cfg.scoreMultiplier > 1) {
      const bonusChip = document.createElement('span');
      bonusChip.className = 'stat-chip chip-bonus';
      bonusChip.textContent = strings.scoreBonusTag(cfg.scoreMultiplier);
      meta.appendChild(bonusChip);
    }

    const action = document.createElement('div');
    action.className = 'ship-action';
    if (!unlocked) {
      const lockPill = document.createElement('span');
      lockPill.className = 'lock-pill';
      lockPill.textContent = `🔒 ${strings.unlockAt(cfg.unlockScore)}`;
      action.appendChild(lockPill);
    } else if (isSelected) {
      const selectedPill = document.createElement('span');
      selectedPill.className = 'selected-pill';
      selectedPill.textContent = `✓ ${strings.selected}`;
      action.appendChild(selectedPill);
    } else {
      const choosePill = document.createElement('span');
      choosePill.className = 'choose-pill';
      choosePill.textContent = strings.select;
      action.appendChild(choosePill);
    }

    if (cfg.isMega) {
      const body = document.createElement('div');
      body.className = 'mega-card-body';
      const info = document.createElement('div');
      info.className = 'mega-card-info';
      info.appendChild(nameEl);
      info.appendChild(meta);
      info.appendChild(action);
      body.appendChild(artWrap);
      body.appendChild(info);
      card.appendChild(body);
    } else {
      card.appendChild(nameEl);
      card.appendChild(artWrap);
      card.appendChild(meta);
      card.appendChild(action);
    }

    if (unlocked) {
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.unlock();
        sound.playPlayerLaser();
        currentShipCfg = cfg;
        career.selectedShipId = cfg.id;
        saveCareer(career);
        renderHangar();
      });
    }

    hangarGrid.appendChild(card);
  }
}

function syncSoundUI(): void {
  const strings = t(lang);
  soundIconOn.classList.toggle('hidden', !sound.enabled);
  soundIconOff.classList.toggle('hidden', sound.enabled);
  soundBtn.setAttribute('aria-label', sound.enabled ? strings.soundOn : strings.soundOff);
}

function syncBossHud(): void {
  const boss = enemies.find((e) => e.kind === 'boss' || e.kind === 'superboss');
  const shouldShow = Boolean(boss) && (mode === 'playing' || mode === 'paused');
  bossHud.classList.toggle('hidden', !shouldShow);
  if (boss) {
    const strings = t(lang);
    bossNameLabel.textContent = boss.kind === 'superboss' ? strings.ultraBossName : strings.bossName;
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
  hangarBestLabel.textContent = strings.best;
  hangarBackBtn.textContent = `← ${strings.back}`;
  hangarTitle.textContent = strings.hangarTitle;
  shipSelectLabel.textContent = `🚀 ${strings.chooseShipBtn}`;

  stageText.textContent = `${strings.stage} ${stage}`;
  waveText.textContent = formatWaveLabel(waveIndex);
  hudWave.classList.toggle('boss-active', waveIndex >= 2);
  pauseBtn.setAttribute('aria-label', strings.pause);
  controlsHint.textContent = strings.controlsHint;

  if (currentShipCfg.scoreMultiplier > 1) {
    scoreMultBadge.textContent = `×${currentShipCfg.scoreMultiplier}`;
    scoreMultBadge.classList.remove('hidden');
  } else {
    scoreMultBadge.classList.add('hidden');
  }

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

  let showStats = false;
  if (career.bestScore > 0) {
    titleBest.textContent = `${strings.best}: ${career.bestScore.toLocaleString()}`;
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

  pauseTitle.textContent = strings.paused;
  pauseMeta.textContent = `${strings.stage} ${stage} · ${formatWaveLabel(waveIndex)}`;
  pauseSavedText.textContent = strings.progressSaved;
  resumeBtn.textContent = strings.resume;
  pauseRestartBtn.textContent = strings.restart;
  pauseTitleBtn.textContent = strings.saveAndTitle;

  victoryTitle.textContent = strings.victoryTitle;
  victorySubtitle.textContent = `${strings.stage} ${stage} · ${strings.victorySubtitle}`;
  victoryNewBest.textContent = strings.newBest;
  vicScoreLabel.textContent = strings.score;
  vicBestLabel.textContent = strings.best;
  nextStageBtn.textContent = `${strings.nextStage} (${strings.stage} ${stage + 1})`;
  victoryShipsBtn.textContent = unlockedDuringRun
    ? `✨ ${strings.chooseShipBtn}`
    : `🚀 ${strings.chooseShipBtn}`;
  victoryTitleBtn.textContent = strings.toTitle;

  gameoverTitle.textContent = strings.gameOver;
  newBestBadge.textContent = strings.newBest;
  goScoreLabel.textContent = strings.score;
  goBestLabel.textContent = strings.best;
  retryStageBtn.textContent = strings.retryStage;
  goShipsBtn.textContent = unlockedDuringRun
    ? `✨ ${strings.chooseShipBtn}`
    : `🚀 ${strings.chooseShipBtn}`;
  replayBtn.textContent = strings.playAgain;
  titleBtn.textContent = strings.toTitle;

  langToggle.querySelectorAll('span[data-lang]').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-lang') === lang);
  });

  syncSoundUI();
  syncBossHud();

  if (mode === 'hangar') {
    renderHangar();
  }
}

function syncModeUI(): void {
  const inGame =
    mode === 'playing' || mode === 'paused' || mode === 'dying' || mode === 'boss_defeated';
  hudLeft.classList.toggle('hidden', !inGame);
  hudScore.classList.toggle('hidden', !inGame);
  hangarBackBtn.classList.toggle('hidden', mode !== 'hangar');
  hangarBest.classList.toggle('hidden', mode !== 'hangar');
  pauseBtn.classList.toggle('hidden', mode !== 'playing');
  titleOverlay.classList.toggle('hidden', mode !== 'title');
  hangarOverlay.classList.toggle('hidden', mode !== 'hangar');
  pauseOverlay.classList.toggle('hidden', mode !== 'paused');
  victoryOverlay.classList.toggle('hidden', mode !== 'victory');
  gameoverOverlay.classList.toggle('hidden', mode !== 'gameover');

  if (!inGame) {
    hideBanner();
  }

  if (mode === 'hangar') {
    renderHangar();
  } else if (mode === 'victory') {
    vicScoreValue.textContent = score.toLocaleString();
    vicBestValue.textContent = career.bestScore.toLocaleString();
    victoryNewBest.classList.toggle('hidden', !isNewBest);
    victoryShipsBtn.classList.toggle('highlight-unlock', unlockedDuringRun);
  } else if (mode === 'gameover') {
    goScoreValue.textContent = score.toLocaleString();
    goBestValue.textContent = career.bestScore.toLocaleString();
    newBestBadge.classList.toggle('hidden', !isNewBest);
    goShipsBtn.classList.toggle('highlight-unlock', unlockedDuringRun);
  }

  syncBossHud();
  applyLanguage();
}

function openHangar(returnTo: 'title' | 'victory' | 'gameover'): void {
  sound.unlock();
  input.resetTouch();
  hangarReturnMode = returnTo;
  hangarPage = currentShipCfg.page;
  mode = 'hangar';
  syncModeUI();
}

function closeHangar(): void {
  input.resetTouch();
  mode = hangarReturnMode;
  syncModeUI();
}

function startWave(wIdx: number): void {
  waveIndex = wIdx;
  const def = stageWaves[waveIndex] ?? stageWaves[stageWaves.length - 1];
  pendingSpawns = def.spawns.map((s) => ({ ...s }));
  waveClock = 0;
  waveTransitionTimer = 0;
  hazardLanes.length = 0;
  escapingBossAlien.active = false;

  const strings = t(lang);
  if (def.isUltraBossWave) {
    showBanner(strings.ultraBossWarning, 2.8, true);
    sound.playBossWarning();
  } else if (def.isBossWave) {
    showBanner(strings.bossWarning, 2.4, true);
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
}): void {
  sound.unlock();
  input.resetTouch();

  stage = options.startStage;
  stageWaves = buildStageWaves(stage);
  hearts = Math.max(1, Math.min(MAX_HEARTS, options.startHearts));
  score = Math.max(0, options.startScore);
  isNewBest = false;
  unlockedDuringRun = false;
  currentShipCfg = resolveSelectedShip();

  mode = 'playing';
  shakeTime = 0;
  lasers.length = 0;
  hazardLanes.length = 0;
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

  scoreValue.textContent = score.toLocaleString();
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
  hazardLanes.length = 0;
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

hangarBackBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  closeHangar();
});

hangarPrevBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (hangarPage > 0) {
    hangarPage -= 1;
    renderHangar();
  }
});

hangarNextBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (hangarPage < HANGAR_PAGE_COUNT - 1) {
    hangarPage += 1;
    renderHangar();
  }
});

window.addEventListener('keydown', (e) => {
  if (mode !== 'hangar') return;
  if (e.code === 'ArrowLeft' && hangarPage > 0) {
    hangarPage -= 1;
    renderHangar();
  } else if (e.code === 'ArrowRight' && hangarPage < HANGAR_PAGE_COUNT - 1) {
    hangarPage += 1;
    renderHangar();
  }
});

shipSelectBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  openHangar('title');
});

victoryShipsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  openHangar('victory');
});

goShipsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  openHangar('gameover');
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
      safeSlotIndex: 1,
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
      safeSlotIndex: 1,
    });
  } else if (item.kind === 'boss') {
    const r = getBossRadius();
    const hp = 32 + (stage - 1) * 12;
    enemies.push({
      kind: 'boss',
      x: -r - 80,
      y: height * 0.5,
      anchorX: Math.max(r + 54, width * 0.22),
      anchorY: height * 0.5,
      radius: r,
      hp,
      maxHp: hp,
      phase: 0,
      pattern: 'hover',
      age: 0,
      fireTimer: 1.6,
      flashTimer: 0,
      popScale: 1,
      attackCycle: 0,
      burstRemaining: 0,
      burstTimer: 0,
      chargeRatio: 0,
      safeSlotIndex: 1,
    });
    syncBossHud();
  } else {
    // NEW EVEN BIGGER ULTRA BOSS UFO!
    const r = getUltraBossRadius();
    const hp = 62 + (stage - 1) * 22;
    enemies.push({
      kind: 'superboss',
      x: -r - 110,
      y: height * 0.5,
      anchorX: Math.max(r + 48, width * 0.2),
      anchorY: height * 0.5,
      radius: r,
      hp,
      maxHp: hp,
      phase: 0,
      pattern: 'hover',
      age: 0,
      fireTimer: 1.7,
      flashTimer: 0,
      popScale: 1,
      attackCycle: 0,
      burstRemaining: 0,
      burstTimer: 0,
      chargeRatio: 0,
      safeSlotIndex: 1,
    });
    syncBossHud();
  }
}

// Enemy Projectiles (Pink Lasers + Bullet-Hell Energy Orbs + Safe-Zone Hazard Lanes)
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
    color: '#ff47b6',
    glow: 'rgba(255, 46, 166, 0.52)',
    core: '#ffe6f5',
  });
}

function fireEnergyOrb(
  x: number,
  y: number,
  vx: number,
  vy: number,
  orbRadius = 9.5,
  color = '#ff2ea6',
  glow = 'rgba(255, 46, 166, 0.65)',
  core = '#ffffff',
): void {
  lasers.push({
    x,
    y,
    vx,
    vy,
    life: 7.0,
    fromPlayer: false,
    damage: 1,
    thickness: orbRadius,
    orbRadius,
    color,
    glow,
    core,
  });
}

/**
 * Classic Bullet-Hell Pattern 1: Full-height vertical wall of glowing orbs
 * with ONE clear, generous safe corridor (`safeSlot`: 0 = top, 1 = middle, 2 = bottom).
 */
function fireSafeCorridorOrbCurtain(
  originX: number,
  safeSlot: number,
  speed: number,
  isUltra: boolean,
): void {
  const topY = 82;
  const botY = height - 56;
  const span = Math.max(180, botY - topY);
  const gapHeight = Math.max(132, Math.min(180, span * (isUltra ? 0.25 : 0.28)));
  const slotCenters = [topY + span * 0.18, topY + span * 0.5, topY + span * 0.82];
  const safeCenterY = slotCenters[safeSlot % 3];
  const step = Math.max(26, Math.min(36, span / 16));

  for (let y = topY; y <= botY; y += step) {
    if (Math.abs(y - safeCenterY) < gapHeight * 0.5) continue;
    fireEnergyOrb(
      originX,
      y,
      speed,
      0,
      isUltra ? 9.5 : 8.5,
      isUltra ? '#ff2ea6' : '#d946ef',
      isUltra ? 'rgba(255, 46, 166, 0.68)' : 'rgba(217, 70, 239, 0.65)',
      '#fff5fc',
    );
  }
}

/**
 * Classic Bullet-Hell Pattern 2: 3 Horizontal Mega-Laser Lanes.
 * Telegraphs 2 lanes with pulsing warning rails leaving 1 wide SAFE LANE, then fires!
 */
function spawnSafeLaneLasers(boss: Enemy, safeLaneIndex: number): void {
  const topY = 86;
  const botY = height - 62;
  const span = Math.max(180, botY - topY);
  const laneHeight = span / 3;
  const halfH = laneHeight * 0.38;
  const startX = boss.x + boss.radius * 0.62;

  for (let lane = 0; lane < 3; lane++) {
    if (lane === safeLaneIndex) continue;
    const yCenter = topY + laneHeight * (lane + 0.5);
    hazardLanes.push({
      startX,
      yCenter,
      halfHeight: halfH,
      phase: 'telegraph',
      timer: 0,
      telegraphDuration: boss.kind === 'superboss' ? 0.98 : 1.08,
      fireDuration: 1.0,
    });
  }
}

/**
 * Classic Bullet-Hell Pattern 3: Expanding ring of glowing orbs with a wide safe escape wedge!
 */
function fireSafeWedgeOrbRing(
  x: number,
  y: number,
  orbCount: number,
  speed: number,
  safeCenterAngle: number,
  safeHalfWedge: number,
  altColor: boolean,
): void {
  for (let k = 0; k < orbCount; k++) {
    const a = (Math.PI * 2 * k) / orbCount;
    // Shortest angular difference to safe wedge center
    const diff = Math.atan2(Math.sin(a - safeCenterAngle), Math.cos(a - safeCenterAngle));
    if (Math.abs(diff) < safeHalfWedge) continue;
    fireEnergyOrb(
      x,
      y,
      Math.cos(a) * speed,
      Math.sin(a) * speed,
      9,
      altColor ? '#facc15' : '#c084fc',
      altColor ? 'rgba(250, 204, 21, 0.66)' : 'rgba(192, 132, 252, 0.66)',
      '#ffffff',
    );
  }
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
  const isUltra = kind === 'superboss';
  const ringColor = isUltra
    ? '#38bdf8'
    : kind === 'boss'
      ? '#ff47b6'
      : kind === 'miniboss'
        ? '#ffdf5e'
        : '#25ff9e';
  shockwaves.push({
    x,
    y,
    radius: radius * 0.3,
    maxRadius: radius * (isUltra ? 3.2 : kind === 'boss' ? 2.8 : 2.3),
    color: ringColor,
    life: isBig ? 0.52 : 0.32,
    maxLife: isBig ? 0.52 : 0.32,
  });
  shockwaves.push({
    x,
    y,
    radius: radius * 0.14,
    maxRadius: radius * 1.7,
    color: '#ffffff',
    life: 0.24,
    maxLife: 0.24,
  });

  const palette = isUltra
    ? ['#38bdf8', '#ffe01b', '#ff2ea6', '#ffffff', '#22ff66']
    : kind === 'boss'
      ? ['#ff47b6', '#38d3ec', '#8b5cf6', '#ffdf5e', '#ffffff']
      : kind === 'miniboss'
        ? ['#ff4757', '#48c6ff', '#ffd60a', '#ff66c4', '#ffffff']
        : ['#25ff9e', '#5bffb8', '#ff66c4', '#ffdf5e', '#ffffff'];

  const count = isUltra ? 72 : kind === 'boss' ? 54 : kind === 'miniboss' ? 30 : 18;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const spd = (isBig ? 105 : 75) + Math.random() * (isUltra ? 340 : isBig ? 280 : 190);
    const maxLife = (isBig ? 0.48 : 0.32) + Math.random() * 0.42;
    particles.push({
      x: x + (Math.random() - 0.5) * radius * 0.4,
      y: y + (Math.random() - 0.5) * radius * 0.4,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: (isBig ? 4.5 : 3) + Math.random() * (isUltra ? 7.5 : isBig ? 6 : 4),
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

  triggerShake(
    isUltra ? 0.6 : kind === 'boss' ? 0.42 : kind === 'miniboss' ? 0.24 : 0.12,
    isUltra ? 14 : kind === 'boss' ? 10 : kind === 'miniboss' ? 6.5 : 3.5,
  );
  sound.playExplosion(isBig);

  if (points > 0) {
    const isBoosted = currentShipCfg.scoreMultiplier > 1;
    scorePops.push({
      x,
      y: y - 10,
      text: isBoosted ? `+${points}!` : `+${points}`,
      color: isUltra || kind === 'boss' ? '#4ade80' : isBoosted ? '#fde047' : '#ffdf5e',
      life: 0.95,
      maxLife: 0.95,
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
    color: currentShipCfg.laserColor,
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
    updateBestScoreAndUnlocks();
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

  if (unlockToastTimer > 0) {
    unlockToastTimer -= dt;
    if (unlockToastTimer <= 0) {
      unlockToast.classList.add('hidden');
    }
  }
}

function updateHazardLanes(dt: number): void {
  const shipHitR = getShipHitRadius();
  for (let i = hazardLanes.length - 1; i >= 0; i--) {
    const lane = hazardLanes[i];
    lane.timer += dt;
    if (lane.phase === 'telegraph') {
      if (lane.timer >= lane.telegraphDuration) {
        lane.phase = 'firing';
        lane.timer = 0;
        triggerShake(0.18, 5);
        sound.playEnemyLaser();
      }
    } else {
      // Active blazing laser lane collision
      if (
        mode === 'playing' &&
        ship.invincibleTimer <= 0 &&
        ship.x > lane.startX &&
        Math.abs(ship.y - lane.yCenter) <= lane.halfHeight * 0.85 + shipHitR * 0.45
      ) {
        damagePlayer();
      }
      if (lane.timer >= lane.fireDuration) {
        hazardLanes.splice(i, 1);
      }
    }
  }
}

function updateBossBulletHell(en: Enemy, dt: number): void {
  const isUltra = en.kind === 'superboss';
  const isPhase2 = en.hp <= en.maxHp * 0.5;
  const topBound = 84;
  const bottomBound = height - 64;

  const bossTargetX = en.anchorX + Math.sin(en.age * 0.8) * (isUltra ? 22 : 30);
  en.x += (bossTargetX - en.x) * (1 - Math.exp(-2.0 * dt));

  const bossAmp = Math.max(
    45,
    (height - topBound - bottomBound - en.radius * 1.45) * (isUltra ? 0.36 : 0.44),
  );
  const bossFreq = isPhase2 ? 1.1 : 0.8;
  const bossTargetY = height * 0.5 + Math.sin(en.age * bossFreq) * bossAmp;
  en.y += (bossTargetY - en.y) * Math.min(1, 3.2 * dt);

  if (en.x <= en.radius * 0.38) return;

  const patternCount = isUltra ? 4 : 3;

  if (en.burstRemaining > 0) {
    en.chargeRatio = 0.85;
    en.burstTimer -= dt;
    if (en.burstTimer <= 0) {
      const pattern = en.attackCycle % patternCount;

      if (pattern === 0) {
        // Bullet-Hell Pattern 1: Shifting Safe-Corridor Orb Curtains!
        const nextSlot = (en.safeSlotIndex + 1 + (Math.random() < 0.35 ? 1 : 0)) % 3;
        en.safeSlotIndex = nextSlot;
        const speed = (isUltra ? 235 : 215) + (isPhase2 ? 32 : 0) + Math.min(45, stage * 12);
        fireSafeCorridorOrbCurtain(en.x + en.radius * 0.72, en.safeSlotIndex, speed, isUltra);
        sound.playEnemyLaser();
        en.burstTimer = isPhase2 ? 1.05 : 1.28;
      } else if (pattern === 1) {
        // Bullet-Hell Pattern 2: Telegraphed Safe-Lane Mega Laser Cage!
        const nextLane = (en.safeSlotIndex + 1) % 3;
        en.safeSlotIndex = nextLane;
        spawnSafeLaneLasers(en, en.safeSlotIndex);
        sound.playBossWarning();
        en.burstTimer = 2.35;
      } else if (pattern === 2) {
        // Bullet-Hell Pattern 3: Expanding Safe-Wedge Orb Rings!
        const orbCount = isUltra ? (isPhase2 ? 22 : 18) : 16;
        const speed = (isUltra ? 225 : 210) + Math.min(40, stage * 10);
        const safeWedgeAngle = Math.sin(en.age * 1.4 + en.burstRemaining * 1.1) * 0.45;
        const safeHalfWedge = isUltra ? (isPhase2 ? 0.42 : 0.48) : 0.52;
        fireSafeWedgeOrbRing(
          en.x + en.radius * 0.55,
          en.y + en.radius * 0.12,
          orbCount,
          speed,
          safeWedgeAngle,
          safeHalfWedge,
          en.burstRemaining % 2 === 0,
        );
        sound.playEnemyLaser();
        en.burstTimer = isPhase2 ? 0.82 : 0.98;
      } else {
        // Ultra Boss Pattern 4: Undulating Safe-Tunnel Orb Stream!
        const usableH = Math.max(200, height - 150);
        const tunnelHalf = Math.max(82, Math.min(108, usableH * 0.2));
        const tunnelCenter =
          height * 0.5 + Math.sin(en.age * 2.1) * (usableH * 0.24);
        const spd = 255 + (isPhase2 ? 30 : 0);
        const ox = en.x + en.radius * 0.72;

        // Upper & lower tunnel wall orbs
        fireEnergyOrb(ox, Math.max(76, tunnelCenter - tunnelHalf), spd, 0, 9.5, '#facc15', 'rgba(250, 204, 21, 0.7)', '#ffffff');
        fireEnergyOrb(ox, Math.min(height - 54, tunnelCenter + tunnelHalf), spd, 0, 9.5, '#facc15', 'rgba(250, 204, 21, 0.7)', '#ffffff');
        // Extra outer containment orbs so the middle tunnel is clearly the safe pocket
        if (tunnelCenter - tunnelHalf - 46 > 72) {
          fireEnergyOrb(ox, tunnelCenter - tunnelHalf - 46, spd, 0, 8.5, '#ff2ea6', 'rgba(255, 46, 166, 0.65)', '#fff0f8');
        }
        if (tunnelCenter + tunnelHalf + 46 < height - 50) {
          fireEnergyOrb(ox, tunnelCenter + tunnelHalf + 46, spd, 0, 8.5, '#ff2ea6', 'rgba(255, 46, 166, 0.65)', '#fff0f8');
        }
        sound.playEnemyLaser();
        en.burstTimer = 0.24;
      }

      en.burstRemaining -= 1;
      if (en.burstRemaining <= 0) {
        en.attackCycle += 1;
        en.fireTimer = isPhase2 ? 1.35 : 1.75;
        en.chargeRatio = 0;
      }
    }
  } else {
    en.fireTimer -= dt;
    en.chargeRatio = en.fireTimer < 0.7 ? Math.max(0, 1 - en.fireTimer / 0.7) : 0;
    if (en.fireTimer <= 0) {
      const pattern = en.attackCycle % patternCount;
      if (pattern === 0) {
        en.burstRemaining = isUltra ? 3 : 2;
      } else if (pattern === 1) {
        en.burstRemaining = isUltra && isPhase2 ? 2 : 1;
      } else if (pattern === 2) {
        en.burstRemaining = isUltra ? 3 : 2;
      } else {
        en.burstRemaining = isPhase2 ? 12 : 9;
      }
      en.burstTimer = 0;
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

      if (en.x > en.radius * 0.4) {
        en.fireTimer -= dt;
        if (en.fireTimer <= 0) {
          const dx = ship.x - en.x;
          const dy = ship.y - en.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const spd = 300 + Math.min(110, stage * 24);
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
      // BIG BOSS & ULTRA BOSS (classic bullet-hell safe-zone patterns!)
      updateBossBulletHell(en, dt);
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
        en.popScale = en.kind === 'boss' || en.kind === 'superboss' ? 1.04 : 1.15;
        spawnHitSparks(l.x, l.y, l.color);

        if (en.kind === 'boss' || en.kind === 'superboss') {
          syncBossHud();
        }

        if (en.hp <= 0) {
          const basePts =
            en.kind === 'superboss'
              ? 1000
              : en.kind === 'boss'
                ? 500
                : en.kind === 'miniboss'
                  ? 100
                  : 20;
          const pts = Math.round(basePts * currentShipCfg.scoreMultiplier);
          score += pts;
          scoreValue.textContent = score.toLocaleString();
          career.aliensDefeated += 1;
          updateBestScoreAndUnlocks();
          saveCareer(career);

          spawnEnemyExplosion(en.x, en.y, en.radius, en.kind, pts);

          if (en.kind === 'boss') {
            // Big Boss defeated -> heal +2 hearts & clear bullets before Ultra Boss wave!
            enemies.splice(i, 1);
            hazardLanes.length = 0;
            for (let k = lasers.length - 1; k >= 0; k--) {
              if (!lasers[k].fromPlayer) lasers.splice(k, 1);
            }
            hearts = Math.min(MAX_HEARTS, hearts + 2);
            renderHearts();
            syncBossHud();
            showBanner(t(lang).bigBossDefeatedHeal, 1.9, false);
            sound.playWaveClear();
            waveTransitionTimer = 2.1;
          } else if (en.kind === 'superboss') {
            // ULTRA BOSS defeated -> Grand Stage Victory!
            lastBossX = en.x;
            lastBossY = en.y;
            enemies.splice(i, 1);
            hazardLanes.length = 0;
            for (let k = lasers.length - 1; k >= 0; k--) {
              if (!lasers[k].fromPlayer) lasers.splice(k, 1);
            }
            syncBossHud();

            escapingBossAlien.active = true;
            escapingBossAlien.x = lastBossX;
            escapingBossAlien.y = lastBossY;
            escapingBossAlien.vx = -220;
            escapingBossAlien.vy = -170;
            escapingBossAlien.angle = 0;
            escapingBossAlien.radius = Math.max(32, Math.min(44, en.radius * 0.34));

            career.bossesDefeated += 1;
            career.highestStageCleared = Math.max(career.highestStageCleared, stage);
            saveCareer(career);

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
            bossDefeatedTimer = 2.2;
            bossChainBurstTimer = 0.24;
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
      if (Math.hypot(ship.x - en.x, ship.y - en.y) <= shipHitR + en.radius * 0.74) {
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

  // Move ship freely (touch auto-fires while finger is down to move!)
  if (state.dragTarget.active) {
    sound.unlock();
    const dx = state.dragTarget.x - ship.x;
    const dy = state.dragTarget.y - ship.y;
    const dist = Math.hypot(dx, dy);
    const follow = 1 - Math.exp(-(currentShipCfg.isSlowChallenge ? 12 : 22) * dt);

    let stepX = dx * follow;
    let stepY = dy * follow;
    if (currentShipCfg.dragSpeedCap !== null) {
      const maxStep = currentShipCfg.dragSpeedCap * dt;
      const stepLen = Math.hypot(stepX, stepY);
      if (stepLen > maxStep && stepLen > 0) {
        stepX = (stepX / stepLen) * maxStep;
        stepY = (stepY / stepLen) * maxStep;
      }
    }

    ship.x += stepX;
    ship.y += stepY;
    verticalVel = stepY / Math.max(dt, 0.008);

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

  const targetTilt = Math.max(-0.14, Math.min(0.14, -verticalVel / 1800));
  ship.tiltAngle += (targetTilt - ship.tiltAngle) * Math.min(1, 14 * dt);

  const shipSize = getShipDrawSize();
  const padX = Math.min(width * 0.14, shipSize * 0.56);
  const padTop = Math.max(76, Math.min(height * 0.16, shipSize * 0.56));
  const padBottom = Math.min(height * 0.14, shipSize * 0.54);
  ship.x = Math.min(Math.max(ship.x, padX), width - padX);
  ship.y = Math.min(Math.max(ship.y, padTop), height - padBottom);

  // Fire all cannons configured on the selected ship!
  ship.cooldown = Math.max(0, ship.cooldown - dt);
  if (state.fire && ship.cooldown <= 0) {
    sound.unlock();
    for (const c of currentShipCfg.cannons) {
      const lx = ship.x + c.x * shipSize;
      const ly = ship.y + c.y * shipSize;
      const vx = Math.cos(c.angle) * currentShipCfg.laserSpeed;
      const vy = Math.sin(c.angle) * currentShipCfg.laserSpeed;
      lasers.push({
        x: lx,
        y: ly,
        vx,
        vy,
        life: 2.0,
        fromPlayer: true,
        damage: currentShipCfg.laserDamage,
        thickness: currentShipCfg.laserCount >= 7 ? 3.8 : currentShipCfg.laserCount >= 4 ? 4.4 : 5.2,
        color: c.laserColor ?? currentShipCfg.laserColor,
        glow: c.laserGlow ?? currentShipCfg.laserGlow,
        core: c.laserCore ?? currentShipCfg.laserCore,
      });
    }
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

  // Update all lasers & bullet-hell orbs
  const shipHitR = getShipHitRadius();
  for (let i = lasers.length - 1; i >= 0; i--) {
    const l = lasers[i];
    l.x += l.vx * dt;
    l.y += l.vy * dt;
    l.life -= dt;
    if (l.life <= 0 || l.x < -50 || l.x > width + 50 || l.y < -50 || l.y > height + 50) {
      lasers.splice(i, 1);
      continue;
    }

    if (!l.fromPlayer && ship.invincibleTimer <= 0) {
      const hitDist = l.orbRadius ? shipHitR + l.orbRadius * 0.72 : shipHitR + 6;
      if (Math.hypot(l.x - ship.x, l.y - ship.y) <= hitDist) {
        lasers.splice(i, 1);
        damagePlayer();
      }
    }
  }

  updateHazardLanes(dt);
  updateEnemies(dt);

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
  const shipSize =
    Math.max(58, Math.min(82, minSide * 0.11)) * Math.min(1.38, currentShipCfg.sizeScale);

  // Currently selected player ship hovering heroically on the right side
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

  // Decorative laser volley matching the selected ship's cannon count & colors!
  const boltProgress = (elapsed * 0.9) % 1;
  const travel = boltProgress * (width * 0.34);
  for (const c of currentShipCfg.cannons) {
    const bx = shipX + c.x * shipSize - travel;
    const by = shipY + c.y * shipSize + Math.sin(c.angle) * travel * 0.5;
    if (bx > width * 0.32) {
      drawLaserBolt(
        ctx,
        bx,
        by,
        Math.cos(c.angle) * 520,
        Math.sin(c.angle) * 520,
        c.laserColor ?? currentShipCfg.laserColor,
        c.laserGlow ?? currentShipCfg.laserGlow,
        c.laserCore ?? currentShipCfg.laserCore,
        currentShipCfg.laserCount >= 7 ? 3.8 : currentShipCfg.laserCount >= 4 ? 4.4 : 5,
        0.055,
      );
    }
  }

  // Showcase the NEW massive ULTRA BOSS UFO on the left alongside Mini-Boss & aliens!
  const ultraR = Math.max(58, Math.min(86, minSide * 0.12));
  drawUltraBossShip(
    ctx,
    width * 0.17,
    height * 0.35 + Math.sin(elapsed * 1.3) * 8,
    ultraR,
    elapsed,
    0.18,
    false,
    1,
  );

  const miniR = Math.max(28, Math.min(40, minSide * 0.056));
  drawMiniBossShip(
    ctx,
    width * 0.27,
    height * 0.69 + Math.sin(elapsed * 1.9 + 1.4) * 7,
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
    width * 0.11,
    height * 0.67 + Math.sin(elapsed * 2.6 + 0.5) * 6,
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
    height * 0.48 + Math.sin(elapsed * 2.4 + 2.3) * 6,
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

  drawBackgroundSpace(ctx, width, height, elapsed, stars);

  if (mode === 'title') {
    drawTitleDiorama();
  } else if (mode === 'hangar') {
    // Keep starry Sun & Earth backdrop visible behind translucent Hangar
  } else {
    // Telegraphed & active bullet-hell horizontal laser lanes
    for (const lane of hazardLanes) {
      const dur = lane.phase === 'telegraph' ? lane.telegraphDuration : lane.fireDuration;
      const progress = Math.min(1, lane.timer / Math.max(0.01, dur));
      drawHazardLane(
        ctx,
        lane.startX,
        lane.yCenter,
        lane.halfHeight,
        width,
        lane.phase,
        progress,
        elapsed,
      );
    }

    // Lasers & Bullet-Hell Energy Orbs
    for (const l of lasers) {
      if (l.orbRadius) {
        drawEnergyOrb(ctx, l.x, l.y, l.orbRadius, l.color, l.glow, l.core, elapsed);
      } else {
        drawLaserBolt(
          ctx,
          l.x,
          l.y,
          l.vx,
          l.vy,
          l.color,
          l.glow,
          l.core,
          l.thickness,
          l.fromPlayer ? 0.032 : 0.042,
        );
      }
    }

    // Enemies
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
      } else if (en.kind === 'boss') {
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
      } else {
        drawUltraBossShip(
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

    // Escaping 3-antennae Boss Alien
    if (escapingBossAlien.active) {
      ctx.save();
      ctx.translate(escapingBossAlien.x, escapingBossAlien.y);
      ctx.rotate(escapingBossAlien.angle);
      drawBossAlien(ctx, 0, 0, escapingBossAlien.radius, elapsed, 0, ship.x, ship.y, true);
      ctx.restore();
    }

    // Player Spaceship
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
  } else if (mode === 'hangar') {
    if (state.pausePressed) {
      closeHangar();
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
      const bx = lastBossX + (Math.random() - 0.5) * 160;
      const by = lastBossY + (Math.random() - 0.5) * 130;
      spawnEnemyExplosion(bx, by, 48, 'boss', 0);
      bossChainBurstTimer = 0.32;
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

requestAnimationFrame(loop);
