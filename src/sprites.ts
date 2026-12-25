import type { ShipConfig } from './ships';

export interface Star {
  x: number;
  y: number;
  r: number;
  speed: number;
  alpha: number;
  tint: 'white' | 'blue' | 'warm';
  twinklePhase: number;
}

export function drawBackgroundSpace(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsed: number,
  stars: Star[],
): void {
  // Deep indigo space backdrop matching IMG_3158.PNG
  const bgGrad = ctx.createRadialGradient(
    width * 0.52,
    height * 0.38,
    Math.min(width, height) * 0.08,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.85,
  );
  bgGrad.addColorStop(0, '#1c0558');
  bgGrad.addColorStop(0.55, '#120042');
  bgGrad.addColorStop(1, '#090024');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Drifting twinkling stars
  for (const s of stars) {
    const twinkle = 0.68 + 0.32 * Math.sin(elapsed * 2.4 + s.twinklePhase);
    const a = s.alpha * twinkle;
    if (s.tint === 'warm') {
      ctx.fillStyle = `rgba(255, 224, 178, ${a})`;
    } else if (s.tint === 'blue') {
      ctx.fillStyle = `rgba(173, 224, 255, ${a})`;
    } else {
      ctx.fillStyle = `rgba(240, 246, 255, ${a})`;
    }
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const minSide = Math.min(width, height);

  // 1. Huge bright red Sun in upper-center background (IMG_3158.PNG)
  const sunX = width * 0.54;
  const sunY = height * 0.34;
  const sunR = Math.max(92, minSide * 0.31);
  const sunPulse = 1 + Math.sin(elapsed * 1.1) * 0.012;

  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.scale(sunPulse, sunPulse);

  // Warm crimson outer corona
  const coronaGrad = ctx.createRadialGradient(0, 0, sunR * 0.78, 0, 0, sunR * 1.38);
  coronaGrad.addColorStop(0, 'rgba(255, 42, 68, 0.38)');
  coronaGrad.addColorStop(0.5, 'rgba(255, 46, 76, 0.14)');
  coronaGrad.addColorStop(1, 'rgba(255, 30, 60, 0)');
  ctx.fillStyle = coronaGrad;
  ctx.beginPath();
  ctx.arc(0, 0, sunR * 1.38, 0, Math.PI * 2);
  ctx.fill();

  // Saturated glowing red sun body
  const sunGrad = ctx.createRadialGradient(-sunR * 0.22, -sunR * 0.22, sunR * 0.1, 0, 0, sunR);
  sunGrad.addColorStop(0, '#ff4d5a');
  sunGrad.addColorStop(0.65, '#ff263c');
  sunGrad.addColorStop(1, '#d9142c');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(0, 0, sunR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle bright upper rim glow
  ctx.strokeStyle = 'rgba(255, 145, 130, 0.35)';
  ctx.lineWidth = Math.max(2, sunR * 0.025);
  ctx.beginPath();
  ctx.arc(0, 0, sunR * 0.97, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();
  ctx.restore();

  // 2. Bright blue Earth with green continents on the right side (IMG_3158.PNG)
  const earthR = Math.max(82, minSide * 0.27);
  const earthX = width + earthR * 0.28;
  const earthY = height * 0.66;

  ctx.save();
  ctx.translate(earthX, earthY);

  // Atmospheric blue glow
  const atmoGrad = ctx.createRadialGradient(0, 0, earthR * 0.88, 0, 0, earthR * 1.24);
  atmoGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  atmoGrad.addColorStop(0.55, 'rgba(14, 165, 233, 0.16)');
  atmoGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = atmoGrad;
  ctx.beginPath();
  ctx.arc(0, 0, earthR * 1.24, 0, Math.PI * 2);
  ctx.fill();

  // Clip inside Earth sphere for oceans + continents + shading
  ctx.beginPath();
  ctx.arc(0, 0, earthR, 0, Math.PI * 2);
  ctx.clip();

  // Vibrant ocean blue gradient
  const oceanGrad = ctx.createRadialGradient(-earthR * 0.38, -earthR * 0.3, earthR * 0.1, 0, 0, earthR);
  oceanGrad.addColorStop(0, '#38b6ff');
  oceanGrad.addColorStop(0.55, '#0b84ff');
  oceanGrad.addColorStop(1, '#004ec2');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(-earthR, -earthR, earthR * 2, earthR * 2);

  // Saturated emerald-green continents inspired by IMG_3158.PNG
  const landGrad = ctx.createLinearGradient(-earthR * 0.8, -earthR * 0.6, 0, earthR * 0.8);
  landGrad.addColorStop(0, '#5ef068');
  landGrad.addColorStop(1, '#26c949');
  ctx.fillStyle = landGrad;

  // Upper curving continent (heart/boot shape on top-left of Earth)
  ctx.beginPath();
  ctx.moveTo(-earthR * 0.82, -earthR * 0.28);
  ctx.bezierCurveTo(
    -earthR * 0.92,
    -earthR * 0.56,
    -earthR * 0.42,
    -earthR * 0.72,
    -earthR * 0.22,
    -earthR * 0.45,
  );
  ctx.bezierCurveTo(
    -earthR * 0.08,
    -earthR * 0.22,
    -earthR * 0.32,
    -earthR * 0.05,
    -earthR * 0.55,
    -earthR * 0.08,
  );
  ctx.bezierCurveTo(
    -earthR * 0.72,
    -earthR * 0.1,
    -earthR * 0.78,
    -earthR * 0.16,
    -earthR * 0.82,
    -earthR * 0.28,
  );
  ctx.closePath();
  ctx.fill();

  // Mid-center oval island
  ctx.beginPath();
  ctx.ellipse(-earthR * 0.32, earthR * 0.19, earthR * 0.2, earthR * 0.26, 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Southern sweeping curved continent
  ctx.beginPath();
  ctx.moveTo(-earthR * 0.78, earthR * 0.32);
  ctx.bezierCurveTo(
    -earthR * 0.66,
    earthR * 0.62,
    -earthR * 0.28,
    earthR * 0.76,
    earthR * 0.05,
    earthR * 0.68,
  );
  ctx.bezierCurveTo(
    -earthR * 0.04,
    earthR * 0.86,
    -earthR * 0.56,
    earthR * 0.88,
    -earthR * 0.84,
    earthR * 0.48,
  );
  ctx.closePath();
  ctx.fill();

  // Crisp light rim along Earth's sun-facing edge
  ctx.strokeStyle = 'rgba(186, 236, 255, 0.55)';
  ctx.lineWidth = Math.max(3, earthR * 0.03);
  ctx.beginPath();
  ctx.arc(0, 0, earthR - 1.5, Math.PI * 0.68, Math.PI * 1.42);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the selected player spaceship faithfully based on IMG_3165.heic:
 * - earth-fighter (Top-Left): Green/red/blue starter ship with top turret & bottom pod
 * - tri-striker (Bottom-Left): Blue-nosed red/green/yellow ship with purple belly mark & 2 orange wing cannons (3 lasers)
 * - rainbow-quad (Top-Right): 4-pronged green/blue nose, purple canopy, rainbow striped hull & emerald tail (4 lasers)
 * - ace-glider (Bottom-Right): Large coral-outlined blue/teal/white cruiser with purple visor & yellow belly details (1 laser, slow, x2.5 score)
 */
export function drawPlayerShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tiltAngle: number,
  size: number,
  flameScale: number,
  shipCfg: ShipConfig,
  muzzleFlash: number,
  invincible: boolean,
  elapsed: number,
  isPaused: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);

  if (invincible) {
    const pulse = 0.45 + 0.35 * Math.sin(elapsed * 22);
    ctx.strokeStyle = `rgba(56, 232, 255, ${pulse})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    if (Math.floor(elapsed * 16) % 2 === 0) {
      ctx.globalAlpha = 0.48;
    }
  }

  ctx.rotate(tiltAngle);

  const u = size / 60;
  ctx.scale(u, u);

  const flicker = flameScale > 0 ? (isPaused ? 1.0 : 0.86 + Math.random() * 0.3) * flameScale : 0;

  switch (shipCfg.id) {
    case 'tri-striker':
      drawTriStrikerBody(ctx, flicker);
      break;
    case 'rainbow-quad':
      drawRainbowQuadBody(ctx, flicker);
      break;
    case 'ace-glider':
      drawAceGliderBody(ctx, flicker);
      break;
    case 'red-fortress':
      drawRedFortressBody(ctx, flicker);
      break;
    case 'gold-wing':
      drawGoldWingBody(ctx, flicker);
      break;
    case 'red-viper':
      drawRedViperBody(ctx, flicker);
      break;
    case 'mega-titan':
      drawMegaTitanBody(ctx, flicker);
      break;
    case 'comet-striker':
      drawCometStrikerBody(ctx, flicker);
      break;
    case 'solar-bolt':
      drawSolarBoltBody(ctx, flicker);
      break;
    case 'phantom-red':
      drawPhantomRedBody(ctx, flicker);
      break;
    case 'crimson-blade':
      drawCrimsonBladeBody(ctx, flicker);
      break;
    case 'shadow-jet':
      drawShadowJetBody(ctx, flicker);
      break;
    case 'inferno-stealth':
      drawInfernoStealthBody(ctx, flicker);
      break;
    case 'earth-fighter':
    default:
      drawEarthFighterBody(ctx, flicker, shipCfg.laserColor);
      break;
  }

  // Multi-cannon muzzle flashes aligned with each ship's cannons
  if (muzzleFlash > 0) {
    const mf = Math.min(1, muzzleFlash / 0.075);
    ctx.save();
    ctx.globalAlpha = mf;
    for (const c of shipCfg.cannons) {
      const mx = c.x * 60;
      const my = c.y * 60;
      const col = c.laserColor ?? shipCfg.muzzleColor;
      const r = shipCfg.laserCount > 1 ? 10.5 * mf : 14 * mf;
      const glow = ctx.createRadialGradient(mx, my, 1, mx, my, r);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.5, col);
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawEarthFighterBody(ctx: CanvasRenderingContext2D, flicker: number, laserColor: string): void {
  const hullPrimary = '#22c55e';
  const hullDark = '#15803d';
  const hullHighlight = '#4ade80';
  const trimColor = '#ff4d2e';
  const trimDark = '#c82814';

  // 1. Rear Rocket Flame (+X side)
  if (flicker > 0) {
    const fx = 28;
    const fl = 22 * flicker;

    ctx.fillStyle = '#ff3131';
    ctx.strokeStyle = '#ff6b4a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx, -9);
    ctx.lineTo(fx + fl * 0.85, -13);
    ctx.quadraticCurveTo(fx + fl * 1.15, -6, fx + fl * 0.9, -1);
    ctx.quadraticCurveTo(fx + fl * 1.28, 3, fx + fl * 0.92, 8);
    ctx.quadraticCurveTo(fx + fl * 1.05, 14, fx + fl * 0.7, 13);
    ctx.lineTo(fx, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(fx, -5.5);
    ctx.lineTo(fx + fl * 0.62, -7.5);
    ctx.quadraticCurveTo(fx + fl * 0.86, 0, fx + fl * 0.58, 7);
    ctx.lineTo(fx, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff066';
    ctx.beginPath();
    ctx.moveTo(fx, -2.5);
    ctx.lineTo(fx + fl * 0.38, 0);
    ctx.lineTo(fx, 3);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Top red-orange periscope/turret laser cannon
  ctx.fillStyle = trimColor;
  ctx.strokeStyle = trimDark;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(1, -14);
  ctx.lineTo(5, -28);
  ctx.lineTo(1, -34);
  ctx.lineTo(-16, -33);
  ctx.quadraticCurveTo(-22, -31.5, -16, -28.5);
  ctx.lineTo(-2, -28.5);
  ctx.lineTo(-4, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 220, 195, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-7, -31.5, 6.5, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Bottom red-orange L-shaped cannon/pod
  ctx.fillStyle = trimColor;
  ctx.strokeStyle = trimDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, 14);
  ctx.lineTo(-10, 21);
  ctx.lineTo(-28, 21);
  ctx.quadraticCurveTo(-31, 21, -31, 25);
  ctx.quadraticCurveTo(-31, 30, -27, 30);
  ctx.lineTo(-7, 30);
  ctx.quadraticCurveTo(-2, 30, -2, 24);
  ctx.lineTo(-2, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = laserColor;
  ctx.beginPath();
  ctx.roundRect(-31, 23, 4.5, 5, 2);
  ctx.fill();

  // 4. Main Green Hull
  const hullGrad = ctx.createLinearGradient(0, -18, 0, 18);
  hullGrad.addColorStop(0, hullHighlight);
  hullGrad.addColorStop(0.45, hullPrimary);
  hullGrad.addColorStop(1, hullDark);

  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-34, 2);
  ctx.lineTo(8, -17);
  ctx.quadraticCurveTo(25, -20, 29, -4);
  ctx.lineTo(31, 13);
  ctx.quadraticCurveTo(31, 17, 25, 17);
  ctx.lineTo(-28, 16);
  ctx.quadraticCurveTo(-35, 16, -34, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5. Sloped Blue Cockpit Canopy
  const canopyGrad = ctx.createLinearGradient(-14, -6, 6, 4);
  canopyGrad.addColorStop(0, '#38bdf8');
  canopyGrad.addColorStop(1, '#0284c7');

  ctx.fillStyle = canopyGrad;
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-25, 3);
  ctx.lineTo(7, -14);
  ctx.lineTo(7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(-16, -1);
  ctx.lineTo(3, -11);
  ctx.lineTo(4, -7);
  ctx.lineTo(-10, 1);
  ctx.closePath();
  ctx.fill();

  // 6. Red-orange forward nose beak & lower cockpit trim stripe
  ctx.fillStyle = trimColor;
  ctx.strokeStyle = trimDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-43, 1.5);
  ctx.lineTo(-24, -1.5);
  ctx.lineTo(6, 2.5);
  ctx.lineTo(6, 7.2);
  ctx.lineTo(-26, 7.5);
  ctx.lineTo(-36, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.roundRect(12, -12, 6, 22, 3);
  ctx.fill();
}

/**
 * Bottom-Left Ship from IMG_3165.heic (3 Lasers):
 * Sleek bullet hull with sky-blue pointed nose/canopy, red upper rear, green middle band,
 * bright yellow lower hull with vertical purple stripe, and top + bottom orange wing laser cannons!
 */
function drawTriStrikerBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  if (flicker > 0) {
    const fx = 31;
    const fl = 21 * flicker;
    ctx.fillStyle = '#ff6b1a';
    ctx.beginPath();
    ctx.moveTo(fx, -11);
    ctx.lineTo(fx + fl, -4);
    ctx.lineTo(fx + fl * 1.18, 0);
    ctx.lineTo(fx + fl, 5);
    ctx.lineTo(fx, 11);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffe135';
    ctx.beginPath();
    ctx.moveTo(fx, -6);
    ctx.lineTo(fx + fl * 0.72, 0);
    ctx.lineTo(fx, 6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.lineJoin = 'round';
  const drawOrangeWingCannon = (yDir: -1 | 1) => {
    const grad = ctx.createLinearGradient(-28, yDir * 24, 4, yDir * 24);
    grad.addColorStop(0, '#ffb703');
    grad.addColorStop(0.5, '#ff7b00');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.moveTo(-27, yDir * 25.5);
    ctx.lineTo(4, yDir * 20.5);
    ctx.lineTo(6, yDir * 27.5);
    ctx.lineTo(-22, yDir * 28.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(-26, yDir * 26.2, 2.3, 0, Math.PI * 2);
    ctx.fill();
  };
  drawOrangeWingCannon(-1);
  drawOrangeWingCannon(1);

  const defineHullPath = () => {
    ctx.beginPath();
    ctx.moveTo(-40, 3);
    ctx.quadraticCurveTo(-24, -17, 6, -21);
    ctx.lineTo(28, -22);
    ctx.lineTo(32, 16);
    ctx.quadraticCurveTo(8, 21, -26, 17);
    ctx.quadraticCurveTo(-39, 15, -40, 3);
    ctx.closePath();
  };

  ctx.save();
  defineHullPath();
  ctx.clip();

  const yellowGrad = ctx.createLinearGradient(0, -2, 0, 22);
  yellowGrad.addColorStop(0, '#ffe838');
  yellowGrad.addColorStop(1, '#f5b800');
  ctx.fillStyle = yellowGrad;
  ctx.fillRect(-45, -26, 84, 52);

  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.moveTo(-26, 1);
  ctx.lineTo(34, -4);
  ctx.lineTo(34, 4);
  ctx.lineTo(-24, 6);
  ctx.closePath();
  ctx.fill();

  const redGrad = ctx.createLinearGradient(0, -23, 0, -2);
  redGrad.addColorStop(0, '#ff4757');
  redGrad.addColorStop(1, '#dc2626');
  ctx.fillStyle = redGrad;
  ctx.beginPath();
  ctx.moveTo(-24, -2);
  ctx.lineTo(34, -24);
  ctx.lineTo(34, -4);
  ctx.lineTo(-24, 2);
  ctx.closePath();
  ctx.fill();

  const blueGrad = ctx.createLinearGradient(-40, -14, 10, 14);
  blueGrad.addColorStop(0, '#7dd3fc');
  blueGrad.addColorStop(0.55, '#38bdf8');
  blueGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = blueGrad;
  ctx.beginPath();
  ctx.moveTo(-42, 4);
  ctx.quadraticCurveTo(-24, -18, 10, -22);
  ctx.lineTo(8, -11);
  ctx.lineTo(-14, -4);
  ctx.lineTo(-16, 19);
  ctx.lineTo(-42, 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.quadraticCurveTo(-12, -14, 4, -18);
  ctx.lineTo(2, -13);
  ctx.quadraticCurveTo(-12, -10, -22, -3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8b5cf6';
  ctx.strokeStyle = '#6d28d9';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-2, 4.5, 5.2, 14, 2.5);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  defineHullPath();
  ctx.strokeStyle = '#ff8c24';
  ctx.lineWidth = 2.7;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Top-Right Ship from IMG_3165.heic (4 Lasers):
 * Long sleek rainbow-striped rocket with 4 sharp alternating lime-green & sky-blue front prongs,
 * royal-purple triangular cockpit wedge, horizontal rainbow bands, coral-red outline & emerald tail!
 */
function drawRainbowQuadBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  if (flicker > 0) {
    const fx = 34;
    const fl = 22 * flicker;
    ctx.fillStyle = '#ff47b6';
    ctx.beginPath();
    ctx.moveTo(fx, -11);
    ctx.lineTo(fx + fl, -4);
    ctx.lineTo(fx + fl * 1.25, 0);
    ctx.lineTo(fx + fl, 5);
    ctx.lineTo(fx, 11);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.moveTo(fx, -6.5);
    ctx.lineTo(fx + fl * 0.78, 0);
    ctx.lineTo(fx, 6.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(fx, -3);
    ctx.lineTo(fx + fl * 0.42, 0);
    ctx.lineTo(fx, 3);
    ctx.closePath();
    ctx.fill();
  }

  const prongs = [
    { tipX: -39, tipY: -19, baseTopY: -22, baseBotY: -11, fill: '#4ade80' },
    { tipX: -45, tipY: -6, baseTopY: -13, baseBotY: 0, fill: '#38bdf8' },
    { tipX: -44, tipY: 7, baseTopY: 0, baseBotY: 13, fill: '#4ade80' },
    { tipX: -38, tipY: 20, baseTopY: 11, baseBotY: 22, fill: '#38bdf8' },
  ];
  for (const p of prongs) {
    ctx.fillStyle = p.fill;
    ctx.strokeStyle = '#ff5c70';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.tipX, p.tipY);
    ctx.lineTo(-20, p.baseTopY);
    ctx.lineTo(-20, p.baseBotY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(p.tipX + 4, p.tipY);
    ctx.lineTo(-22, (p.baseTopY + p.baseBotY) * 0.5 - 2);
    ctx.lineTo(-22, (p.baseTopY + p.baseBotY) * 0.5 + 1);
    ctx.closePath();
    ctx.fill();
  }

  const defineBodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-21, -21);
    ctx.quadraticCurveTo(0, -25, 24, -17);
    ctx.quadraticCurveTo(35, -14, 36, 0);
    ctx.quadraticCurveTo(35, 16, 22, 19);
    ctx.quadraticCurveTo(-2, 22, -21, 19);
    ctx.closePath();
  };

  ctx.save();
  defineBodyPath();
  ctx.clip();

  const bands = [
    { y: -26, h: 12, color: '#38bdf8' },
    { y: -14, h: 9.5, color: '#4ade80' },
    { y: -4.5, h: 9.5, color: '#ffe033' },
    { y: 5, h: 8, color: '#38bdf8' },
    { y: 13, h: 11, color: '#f472b6' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.fillRect(-24, b.y, 64, b.h);
  }

  const canopyGrad = ctx.createLinearGradient(-20, -24, 14, -4);
  canopyGrad.addColorStop(0, '#c084fc');
  canopyGrad.addColorStop(0.5, '#9333ea');
  canopyGrad.addColorStop(1, '#6b21a8');
  ctx.fillStyle = canopyGrad;
  ctx.strokeStyle = '#ff5c70';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -23);
  ctx.lineTo(14, -17);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(-17, -18);
  ctx.lineTo(3, -15);
  ctx.lineTo(-17, -7);
  ctx.closePath();
  ctx.fill();

  const tailGrad = ctx.createLinearGradient(24, -18, 36, 18);
  tailGrad.addColorStop(0, '#4ade80');
  tailGrad.addColorStop(0.5, '#22c55e');
  tailGrad.addColorStop(1, '#15803d');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.ellipse(31, 0, 7.5, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  defineBodyPath();
  ctx.strokeStyle = '#ff5c70';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Bottom-Right Ship from IMG_3165.heic (1 Laser, Slower, x2.5 Score Challenge Ship):
 * Bold rounded-wedge white/blue/teal cruiser with coral-red outlines, purple visor accent,
 * turquoise nose blade, yellow L-stripe & purple-outlined red belly fin, and yellow rear emblem!
 */
function drawAceGliderBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  if (flicker > 0) {
    const fx = 28;
    const fl = 18 * flicker;
    ctx.fillStyle = '#14b8a6';
    ctx.beginPath();
    ctx.moveTo(fx, -9);
    ctx.lineTo(fx + fl, -3);
    ctx.lineTo(fx + fl * 1.15, 2);
    ctx.lineTo(fx + fl * 0.9, 9);
    ctx.lineTo(fx, 11);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(fx, -4.5);
    ctx.lineTo(fx + fl * 0.65, 1);
    ctx.lineTo(fx, 6);
    ctx.closePath();
    ctx.fill();
  }

  const defineCruiserPath = () => {
    ctx.beginPath();
    ctx.moveTo(-42, 6);
    ctx.lineTo(-10, -23);
    ctx.quadraticCurveTo(4, -29, 17, -21);
    ctx.lineTo(29, -15);
    ctx.quadraticCurveTo(33, 6, 22, 24);
    ctx.quadraticCurveTo(-4, 33, -28, 19);
    ctx.closePath();
  };

  ctx.save();
  defineCruiserPath();
  ctx.clip();

  const whiteGrad = ctx.createLinearGradient(0, -15, 0, 30);
  whiteGrad.addColorStop(0, '#ffffff');
  whiteGrad.addColorStop(1, '#dbeafe');
  ctx.fillStyle = whiteGrad;
  ctx.fillRect(-48, -32, 88, 68);

  const cabinGrad = ctx.createLinearGradient(-16, -26, 16, -2);
  cabinGrad.addColorStop(0, '#7dd3fc');
  cabinGrad.addColorStop(0.55, '#38bdf8');
  cabinGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = cabinGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(3, -29);
  ctx.lineTo(20, -21);
  ctx.lineTo(10, -2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8b5cf6';
  ctx.beginPath();
  ctx.moveTo(4, -18);
  ctx.lineTo(15, -16);
  ctx.lineTo(11, -7);
  ctx.lineTo(2, -10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(5, -13.5);
  ctx.lineTo(13.5, -12.5);
  ctx.stroke();

  const tealGrad = ctx.createLinearGradient(-42, 6, 14, -4);
  tealGrad.addColorStop(0, '#2dd4bf');
  tealGrad.addColorStop(0.6, '#14b8a6');
  tealGrad.addColorStop(1, '#0d9488');
  ctx.fillStyle = tealGrad;
  ctx.beginPath();
  ctx.moveTo(-44, 7);
  ctx.lineTo(-17, -14);
  ctx.lineTo(14, -2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.lineTo(-16, -10);
  ctx.lineTo(-12, -7);
  ctx.lineTo(-27, 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-17, 5);
  ctx.lineTo(-19, 17);
  ctx.lineTo(-4, 21);
  ctx.stroke();

  ctx.fillStyle = '#ff5a3c';
  ctx.strokeStyle = '#8b5cf6';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-7, 7);
  ctx.lineTo(2, 7);
  ctx.lineTo(1, 21);
  ctx.quadraticCurveTo(-8, 17, -6, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -9);
  ctx.quadraticCurveTo(28, -9, 25, -2);
  ctx.quadraticCurveTo(21, 5, 19, 1);
  ctx.stroke();

  ctx.strokeStyle = '#ff5c6c';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(14, -2);
  ctx.moveTo(19, -22);
  ctx.lineTo(10, -2);
  ctx.moveTo(14, -2);
  ctx.lineTo(22, 24);
  ctx.moveTo(-43, 6.5);
  ctx.lineTo(14, -2);
  ctx.stroke();

  ctx.restore();

  defineCruiserPath();
  ctx.strokeStyle = '#ff5c6c';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Top-Left Red Ship from image.png (3 Orange Lasers):
 * Chunky vertical crimson-red fortress hull with 2 forward cyan/turquoise triangular blades
 * and 3 stacked glowing red-and-yellow thrusters along the right back edge.
 */
function drawRedFortressBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  // 1. Three stacked glowing rounded thrusters on the right (+X)
  const thrusters = [
    { y: -17, rx: 12, ry: 7.5 },
    { y: 1, rx: 18, ry: 10.5 },
    { y: 17, rx: 14, ry: 7 },
  ];
  for (const th of thrusters) {
    const f = flicker > 0 ? flicker : 0.85;
    const tx = 17;
    const len = th.rx * f;

    // Outer red flame dome
    ctx.fillStyle = '#ff334b';
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(tx, th.y - th.ry);
    ctx.quadraticCurveTo(tx + len * 1.25, th.y - th.ry * 0.65, tx + len * 1.15, th.y);
    ctx.quadraticCurveTo(tx + len * 1.25, th.y + th.ry * 0.65, tx, th.y + th.ry);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright yellow thruster core
    ctx.fillStyle = '#ffe033';
    ctx.beginPath();
    ctx.moveTo(tx, th.y - th.ry * 0.48);
    ctx.quadraticCurveTo(tx + len * 0.8, th.y, tx, th.y + th.ry * 0.48);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Two sharp forward-pointing cyan/turquoise triangular nose blades (-X)
  const drawCyanBlade = (tipX: number, tipY: number, topY: number, botY: number) => {
    const grad = ctx.createLinearGradient(tipX, topY, -14, botY);
    grad.addColorStop(0, '#5eead4');
    grad.addColorStop(0.55, '#2dd4bf');
    grad.addColorStop(1, '#0d9488');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#ff3b4e';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(-14, topY);
    ctx.lineTo(-14, botY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular blade gleam
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(tipX + 4, tipY);
    ctx.lineTo(-16, (topY + botY) * 0.5 - 2);
    ctx.lineTo(-16, (topY + botY) * 0.5 + 1);
    ctx.closePath();
    ctx.fill();
  };
  drawCyanBlade(-35, -20.5, -25, -13);
  drawCyanBlade(-35, 14.5, 8, 20.5);

  // Center orange cannon port between the two cyan prongs
  ctx.fillStyle = '#ff7a18';
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-24, -4, 11, 8, 3);
  ctx.fill();
  ctx.stroke();

  // 3. Bold vertical crimson-red main hull block
  const hullGrad = ctx.createLinearGradient(-16, -26, 18, 26);
  hullGrad.addColorStop(0, '#ff4d5a');
  hullGrad.addColorStop(0.5, '#ef233c');
  hullGrad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = '#ff6b78';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-16, -26, 34, 52, 6);
  ctx.fill();
  ctx.stroke();

  // Vertical red armor panel stripes matching image.png
  ctx.strokeStyle = 'rgba(127, 29, 29, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -24);
  ctx.lineTo(-4, 24);
  ctx.moveTo(7, -24);
  ctx.lineTo(7, 24);
  ctx.stroke();

  // Crisp glossy highlight bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.beginPath();
  ctx.roundRect(-11, -21, 4.5, 42, 2);
  ctx.fill();
}

/**
 * Middle-Left Gold Ship from image.png (3 Gold Lasers, x1.5 Score):
 * Metallic gold hull with swept upper & lower gold wing-cannon stalks,
 * glossy sky-blue sloped cockpit canopy, pointed nose, and 3 glowing red-gold thrusters!
 */
function drawGoldWingBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  const drawMiniFlame = (fx: number, fy: number, scale: number) => {
    const f = (flicker > 0 ? flicker : 0.85) * scale;
    const fl = 15 * f;
    ctx.fillStyle = '#ff3b4e';
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 5.5 * scale);
    ctx.quadraticCurveTo(fx + fl * 1.2, fy - 4 * scale, fx + fl * 1.1, fy);
    ctx.quadraticCurveTo(fx + fl * 1.2, fy + 4 * scale, fx, fy + 5.5 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe838';
    ctx.beginPath();
    ctx.moveTo(fx, fy - 2.6 * scale);
    ctx.quadraticCurveTo(fx + fl * 0.72, fy, fx, fy + 2.6 * scale);
    ctx.closePath();
    ctx.fill();
  };

  // 1. Three glowing red-and-gold rear thrusters (top wing, center hull, bottom wing)
  drawMiniFlame(10, -17, 0.85);
  drawMiniFlame(23, 2, 1.0);
  drawMiniFlame(12, 19, 0.8);

  const goldGrad = ctx.createLinearGradient(-34, -34, 24, 34);
  goldGrad.addColorStop(0, '#fef08a');
  goldGrad.addColorStop(0.32, '#f5c542');
  goldGrad.addColorStop(0.68, '#d49b1a');
  goldGrad.addColorStop(1, '#9a6b08');

  // 2. Tall swept-back upper gold wing stalk + forward cannon pod
  ctx.fillStyle = goldGrad;
  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 2.1;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -9);
  ctx.lineTo(-1, -33);
  ctx.lineTo(-22, -33);
  ctx.quadraticCurveTo(-29, -31, -24, -25.5);
  ctx.lineTo(-9, -24);
  ctx.lineTo(10, -30);
  ctx.lineTo(6, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing gold emitter tip on top cannon
  ctx.fillStyle = '#fff9c4';
  ctx.beginPath();
  ctx.arc(-26, -29.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 3. Swept-back lower gold wing stalk + forward blocky cannon pod
  ctx.fillStyle = goldGrad;
  ctx.strokeStyle = '#854d0e';
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.lineTo(6, 22);
  ctx.lineTo(-25, 22);
  ctx.lineTo(-27, 32);
  ctx.lineTo(14, 32);
  ctx.lineTo(14, 21);
  ctx.lineTo(2, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing gold emitter tip on bottom cannon
  ctx.fillStyle = '#fff9c4';
  ctx.beginPath();
  ctx.arc(-26, 28, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 4. Central sloped gold fuselage + pointed gold nose cone
  ctx.fillStyle = goldGrad;
  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-41, 2.5);
  ctx.lineTo(-18, -12);
  ctx.lineTo(18, -13);
  ctx.quadraticCurveTo(25, -12, 25, 0);
  ctx.lineTo(24, 12);
  ctx.quadraticCurveTo(23, 16, 16, 16);
  ctx.lineTo(-24, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Nose separation seam line
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-25, -7);
  ctx.lineTo(-25, 14);
  ctx.stroke();

  // 5. Glossy sky-blue sloped cockpit canopy
  const canopyGrad = ctx.createLinearGradient(-22, -12, -2, -2);
  canopyGrad.addColorStop(0, '#7dd3fc');
  canopyGrad.addColorStop(0.5, '#38bdf8');
  canopyGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = canopyGrad;
  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-23, -6);
  ctx.lineTo(-4, -14);
  ctx.lineTo(-2, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Metallic specular shine on gold hull
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.roundRect(-14, -7, 26, 4.5, 2);
  ctx.fill();
}

/**
 * Bottom-Right Sleek Red Ship from image.png (3 Fast Orange Lasers):
 * Razor-sharp crimson interceptor with turquoise cockpit glass, iconic cyan "W" emblem,
 * two long thin forward-swept red wing blades, and a bright red-yellow rear thruster!
 */
function drawRedViperBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  // 1. Rear engine flame (+X)
  if (flicker > 0) {
    const fx = 28;
    const fl = 22 * flicker;
    ctx.fillStyle = '#ff2e44';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx, -8);
    ctx.quadraticCurveTo(fx + fl * 1.15, -7, fx + fl * 1.25, 1);
    ctx.quadraticCurveTo(fx + fl * 1.1, 9, fx, 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe033';
    ctx.beginPath();
    ctx.moveTo(fx, -4.5);
    ctx.quadraticCurveTo(fx + fl * 0.78, 0.5, fx, 4.5);
    ctx.closePath();
    ctx.fill();
  }

  const redGrad = ctx.createLinearGradient(-46, -18, 28, 18);
  redGrad.addColorStop(0, '#ff4d5e');
  redGrad.addColorStop(0.5, '#ef233c');
  redGrad.addColorStop(1, '#991b1b');

  // 2. Top & bottom long razor-thin red wing-blade cannons
  ctx.fillStyle = redGrad;
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';

  // Top sleek red blade sweeping forward to (-40, -23)
  ctx.beginPath();
  ctx.moveTo(8, -14);
  ctx.lineTo(14, -24);
  ctx.lineTo(-40, -23);
  ctx.lineTo(-30, -19);
  ctx.lineTo(4, -18.5);
  ctx.lineTo(-2, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom sleek red blade sweeping forward to (-46, 23)
  ctx.beginPath();
  ctx.moveTo(10, 14);
  ctx.lineTo(4, 24);
  ctx.lineTo(-46, 23);
  ctx.lineTo(-34, 19);
  ctx.lineTo(-2, 19.5);
  ctx.lineTo(2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing orange tips on wing blades
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(-40, -22.5, 2.2, 0, Math.PI * 2);
  ctx.arc(-45, 22.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 3. Razor-sharp crimson-red wedge fuselage
  ctx.fillStyle = redGrad;
  ctx.strokeStyle = '#ff6b78';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-49, 1);
  ctx.lineTo(12, -16);
  ctx.lineTo(29, -11);
  ctx.lineTo(28, 15);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. Narrow glossy turquoise-cyan triangular cockpit glass
  const glassGrad = ctx.createLinearGradient(-34, -4, 2, -10);
  glassGrad.addColorStop(0, '#5eead4');
  glassGrad.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-36, -1.5);
  ctx.lineTo(2, -12.5);
  ctx.lineTo(4, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5. Iconic bright turquoise "W" emblem on the side panel (from image.png!)
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(5, -6);
  ctx.lineTo(9, 4);
  ctx.lineTo(13, -2);
  ctx.lineTo(17, 4);
  ctx.lineTo(21, -6);
  ctx.stroke();

  // Crisp bright highlight edge
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-14, -7);
  ctx.lineTo(-14, -4);
  ctx.closePath();
  ctx.fill();
}

/**
 * Top-Right BIG SHIP from image.png (7 Green Lasers!):
 * Massive multi-colored faceted battleship with dark-green outlines,
 * 7 long dark-green purple-tipped laser cannons, turquoise nose, royal-blue upper edge,
 * yellow top deck, crimson core, rainbow-striped rear fin, orange lower hull with double-circle window,
 * green "W" underside fin, and jagged emerald thruster blast!
 */
function drawMegaTitanBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  // 1. Jagged green-outlined energy thruster blast on the right (+X)
  if (flicker > 0) {
    const fx = 28;
    const fl = 14 * flicker;
    ctx.fillStyle = '#22ff66';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fx, -12);
    ctx.lineTo(fx + fl * 1.1, -9);
    ctx.lineTo(fx + fl * 0.7, -3);
    ctx.lineTo(fx + fl * 1.25, 1);
    ctx.lineTo(fx + fl * 0.65, 6);
    ctx.lineTo(fx + fl * 1.05, 11);
    ctx.lineTo(fx, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ecfff2';
    ctx.beginPath();
    ctx.moveTo(fx, -6);
    ctx.lineTo(fx + fl * 0.68, 0);
    ctx.lineTo(fx, 6);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Underside green "W" zigzag fin (matching image.png!)
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, 26);
  ctx.lineTo(1, 33);
  ctx.lineTo(4.5, 27.5);
  ctx.lineTo(8, 33);
  ctx.lineTo(11, 26);
  ctx.stroke();

  // 3. Seven long dark-green purple-tipped laser cannons extending forward (-X)
  const cannonBarrels = [
    { x1: -2, y1: -30, x2: -38.4, y2: -31.2, w: 4.0 },
    { x1: -6, y1: -22, x2: -40.8, y2: -22.2, w: 3.4 },
    { x1: -16, y1: -11, x2: -37.2, y2: -10.8, w: 3.0 },
    { x1: -24, y1: 0, x2: -32.4, y2: 0.0, w: 3.0 },
    { x1: -20, y1: 10, x2: -36.0, y2: 10.2, w: 3.0 },
    { x1: -8, y1: 22.5, x2: -40.8, y2: 22.8, w: 3.6 },
    { x1: -4, y1: 27, x2: -42.0, y2: 31.2, w: 4.0 },
  ];

  for (const b of cannonBarrels) {
    // Sleek dark emerald-green barrel
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = b.w + 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2 + 4, b.y2);
    ctx.stroke();

    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = b.w * 0.65;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2 + 4, b.y2);
    ctx.stroke();

    // Glowing royal-purple emitter tip (matching image.png!)
    ctx.fillStyle = '#a855f7';
    ctx.strokeStyle = '#6b21a8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(b.x2 + 1.5, b.y2, 3.4, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 4. Massive Faceted Multi-Color Battleship Hull
  const defineMegaPath = () => {
    ctx.beginPath();
    ctx.moveTo(-31, 0);
    ctx.lineTo(-4, -26);
    ctx.lineTo(11, -26);
    ctx.lineTo(31, -18);
    ctx.lineTo(30, 0);
    ctx.lineTo(26, 26);
    ctx.lineTo(-6, 25);
    ctx.closePath();
  };

  ctx.save();
  defineMegaPath();
  ctx.clip();

  // Lower massive swept bright orange belly
  const orangeGrad = ctx.createLinearGradient(-20, 0, 26, 28);
  orangeGrad.addColorStop(0, '#fb923c');
  orangeGrad.addColorStop(0.55, '#f97316');
  orangeGrad.addColorStop(1, '#c2410c');
  ctx.fillStyle = orangeGrad;
  ctx.fillRect(-35, -30, 72, 62);

  // Middle wide crimson-red armor dome/core
  const redCoreGrad = ctx.createLinearGradient(-20, -14, 18, 8);
  redCoreGrad.addColorStop(0, '#f87171');
  redCoreGrad.addColorStop(0.5, '#ef4444');
  redCoreGrad.addColorStop(1, '#b91c1c');
  ctx.fillStyle = redCoreGrad;
  ctx.beginPath();
  ctx.moveTo(-24, 1);
  ctx.quadraticCurveTo(-2, -16, 16, -6);
  ctx.lineTo(20, 4);
  ctx.quadraticCurveTo(-2, 9, -24, 3);
  ctx.closePath();
  ctx.fill();

  // Top-center bright sunny yellow trapezoid deck
  const yellowGrad = ctx.createLinearGradient(0, -27, 0, -6);
  yellowGrad.addColorStop(0, '#fef08a');
  yellowGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = yellowGrad;
  ctx.beginPath();
  ctx.moveTo(-6, -27);
  ctx.lineTo(12, -27);
  ctx.lineTo(18, -6);
  ctx.lineTo(-14, -6);
  ctx.closePath();
  ctx.fill();

  // Upper-front royal blue diagonal armor edge
  const blueGrad = ctx.createLinearGradient(-30, 0, -4, -26);
  blueGrad.addColorStop(0, '#60a5fa');
  blueGrad.addColorStop(0.5, '#2563eb');
  blueGrad.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = blueGrad;
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.lineTo(-4, -27);
  ctx.lineTo(-1, -21);
  ctx.lineTo(-19, -2);
  ctx.closePath();
  ctx.fill();

  // Left nose bright turquoise-cyan triangle
  const tealGrad = ctx.createLinearGradient(-32, 0, -16, 0);
  tealGrad.addColorStop(0, '#5eead4');
  tealGrad.addColorStop(1, '#14b8a6');
  ctx.fillStyle = tealGrad;
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.lineTo(-18, -6);
  ctx.lineTo(-15, 6);
  ctx.closePath();
  ctx.fill();

  // Upper-right multi-striped rear section (purple, blue, orange, silver, charcoal, red!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(11, -27);
  ctx.lineTo(33, -19);
  ctx.lineTo(31, 0);
  ctx.lineTo(18, 2);
  ctx.closePath();
  ctx.clip();

  const rearStripes = [
    { y: -27, h: 8, color: '#a855f7' },
    { y: -19, h: 4, color: '#3b82f6' },
    { y: -15, h: 3.5, color: '#f97316' },
    { y: -11.5, h: 4.5, color: '#94a3b8' },
    { y: -7, h: 4.5, color: '#1e293b' },
    { y: -2.5, h: 6, color: '#ef4444' },
  ];
  for (const s of rearStripes) {
    ctx.fillStyle = s.color;
    ctx.fillRect(10, s.y, 26, s.h);
  }
  ctx.restore();

  // Iconic dark-green-outlined double-circle / figure-8 emblem on orange lower hull
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(1.5, 13.5, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.arc(6.5, 13.5, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Small dark intake vent on right orange hull
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(20, 12.5, 4.5, 1.8, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Crisp internal dark-green facet seam lines matching image.png
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-31, 0);
  ctx.lineTo(30, 0);
  ctx.moveTo(-4, -26);
  ctx.lineTo(-16, -2);
  ctx.moveTo(11, -26);
  ctx.lineTo(19, 2);
  ctx.moveTo(11, 2);
  ctx.lineTo(6, 25);
  ctx.stroke();

  ctx.restore();

  // Bold emerald-green outer border framing Mega Titan
  defineMegaPath();
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Bottom-Left Tri-Color Jet from earth_defense.png (3 Emerald-Cyan Lasers, Fast):
 * Black pointed nose, sky-blue cockpit dome, yellow/red/green fuselage with turquoise rim,
 * swept black wings with forward cannons, silver segmented engine nozzle & fiery rocket flame!
 */
function drawCometStrikerBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  // 1. Fiery rear exhaust flame (+X)
  if (flicker > 0) {
    const fx = 36;
    const fl = 20 * flicker;
    ctx.fillStyle = '#ff3b5c';
    ctx.beginPath();
    ctx.moveTo(fx, -7.5);
    ctx.quadraticCurveTo(fx + fl * 1.15, -5, fx + fl * 1.3, 0);
    ctx.quadraticCurveTo(fx + fl * 1.15, 5, fx, 7.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(fx, -4);
    ctx.quadraticCurveTo(fx + fl * 0.85, 0, fx, 4);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Swept charcoal-black top & bottom wings with forward black laser cannons
  const drawWing = (yDir: -1 | 1) => {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, yDir * 11);
    ctx.lineTo(-4, yDir * 33);
    ctx.lineTo(4, yDir * 32);
    ctx.lineTo(-4, yDir * 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Forward-pointing black wing cannon spike
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-22, yDir * 26.5);
    ctx.lineTo(-8, yDir * 24.5);
    ctx.lineTo(-8, yDir * 28.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  drawWing(-1);
  drawWing(1);

  // 3. Silver-gray segmented rear cylindrical engine nozzle
  const nozzleGrad = ctx.createLinearGradient(0, -10, 0, 10);
  nozzleGrad.addColorStop(0, '#e2e8f0');
  nozzleGrad.addColorStop(0.5, '#94a3b8');
  nozzleGrad.addColorStop(1, '#475569');
  ctx.fillStyle = nozzleGrad;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(17, -9.5, 20, 19, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(24, -9);
  ctx.lineTo(24, 9);
  ctx.moveTo(31, -9);
  ctx.lineTo(31, 9);
  ctx.stroke();

  // 4. Aerodynamic Tri-Color Fuselage (yellow, crimson-red, emerald-green, turquoise bottom rim!)
  const defineHull = () => {
    ctx.beginPath();
    ctx.moveTo(-40, 2);
    ctx.quadraticCurveTo(-24, -15, -2, -14);
    ctx.quadraticCurveTo(14, -13, 21, -7);
    ctx.lineTo(21, 9);
    ctx.quadraticCurveTo(10, 16, -14, 15);
    ctx.quadraticCurveTo(-31, 14, -40, 2);
    ctx.closePath();
  };

  ctx.save();
  defineHull();
  ctx.clip();

  // Base crimson-red front/lower body
  ctx.fillStyle = '#ef233c';
  ctx.fillRect(-44, -18, 70, 38);

  // Emerald-green tapered rear half
  const greenGrad = ctx.createLinearGradient(0, -14, 22, 12);
  greenGrad.addColorStop(0, '#4ade80');
  greenGrad.addColorStop(1, '#16a34a');
  ctx.fillStyle = greenGrad;
  ctx.beginPath();
  ctx.moveTo(-6, -16);
  ctx.lineTo(24, -14);
  ctx.lineTo(24, 16);
  ctx.lineTo(8, 16);
  ctx.closePath();
  ctx.fill();

  // Bright yellow upper-mid wedge behind cockpit
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-18, -15);
  ctx.lineTo(-2, -16);
  ctx.lineTo(1, 2);
  ctx.lineTo(-20, -2);
  ctx.closePath();
  ctx.fill();

  // Turquoise lower accent stripe
  ctx.fillStyle = '#2dd4bf';
  ctx.beginPath();
  ctx.moveTo(-30, 11);
  ctx.quadraticCurveTo(-10, 13, 12, 8);
  ctx.lineTo(12, 16);
  ctx.lineTo(-32, 16);
  ctx.closePath();
  ctx.fill();

  // Glossy sky-blue rounded cockpit bubble
  const canopyGrad = ctx.createLinearGradient(-32, -12, -10, -2);
  canopyGrad.addColorStop(0, '#bae6fd');
  canopyGrad.addColorStop(0.55, '#38bdf8');
  canopyGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = canopyGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-22, -6.5, 11.5, 5.8, -0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  defineHull();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // 5. Sharp black pointed nose cone (-X)
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-49, 2.5);
  ctx.lineTo(-36, -4);
  ctx.lineTo(-36, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/**
 * Center-Right Yellow Ship from earth_defense.png (3 Electric Cyan-Yellow Lasers, Fast):
 * Golden-yellow sleek trident ship with 3 pink-tipped forward prongs, green/cyan accent,
 * orange "Z" lightning bolt mark, and a big flaring hot-pink exhaust!
 */
function drawSolarBoltBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  // 1. Flaring hot-pink / magenta engine exhaust (+X)
  if (flicker > 0) {
    const fx = 24;
    const fl = 22 * flicker;
    ctx.fillStyle = '#ff3b8d';
    ctx.strokeStyle = '#be185d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(fx, -9);
    ctx.quadraticCurveTo(fx + fl * 0.9, -14, fx + fl * 1.15, -4);
    ctx.quadraticCurveTo(fx + fl * 1.32, 1, fx + fl * 1.1, 7);
    ctx.quadraticCurveTo(fx + fl * 0.85, 14, fx, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe838';
    ctx.beginPath();
    ctx.moveTo(fx, -4.5);
    ctx.quadraticCurveTo(fx + fl * 0.7, 0, fx, 4.5);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Three forward golden-yellow prongs tipped with hot-pink emitters
  const prongs = [
    { tipX: -38, tipY: -13, baseY1: -14, baseY2: -5 },
    { tipX: -47, tipY: 1, baseY1: -7, baseY2: 8 },
    { tipX: -38, tipY: 15, baseY1: 7, baseY2: 16 },
  ];
  for (const p of prongs) {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 1.9;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.tipX, p.tipY);
    ctx.lineTo(-14, p.baseY1);
    ctx.lineTo(-14, p.baseY2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hot-pink tip accent
    ctx.fillStyle = '#ff479c';
    ctx.beginPath();
    ctx.ellipse(p.tipX + 2.5, p.tipY, 3.8, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Sleek bright golden-yellow main fuselage
  const bodyGrad = ctx.createLinearGradient(-28, -16, 26, 16);
  bodyGrad.addColorStop(0, '#fef08a');
  bodyGrad.addColorStop(0.55, '#fde047');
  bodyGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-26, -11);
  ctx.quadraticCurveTo(-8, -17, 6, -15);
  ctx.lineTo(26, -11);
  ctx.lineTo(26, 12);
  ctx.lineTo(6, 15);
  ctx.quadraticCurveTo(-12, 17, -26, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Emerald-green & cyan cockpit accent near upper front
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(-8, -8, 6.5, 2.8, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(-6, -7.2, 3.2, 1.6, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Bold orange "Z" lightning bolt emblem on rear hull (from earth_defense.png!)
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(4, -7);
  ctx.lineTo(18, -7);
  ctx.lineTo(5, 5);
  ctx.lineTo(19, 5);
  ctx.stroke();
}

/**
 * Upper-Middle-Left Pink-Red Ship from earth_defense.png (5 Rose-Crimson Lasers, Fast):
 * Sleek rose-red diamond fuselage with sky-blue pointed nose, blue S-curve stripe,
 * and floating top & bottom rose-red speed fins!
 */
function drawPhantomRedBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  if (flicker > 0) {
    const fx = 28;
    const fl = 20 * flicker;
    ctx.fillStyle = '#ff3b7a';
    ctx.beginPath();
    ctx.moveTo(fx, -7);
    ctx.lineTo(fx + fl * 1.15, 0);
    ctx.lineTo(fx, 7);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffe4ef';
    ctx.beginPath();
    ctx.moveTo(fx, -3.5);
    ctx.lineTo(fx + fl * 0.65, 0);
    ctx.lineTo(fx, 3.5);
    ctx.closePath();
    ctx.fill();
  }

  // Top & bottom sleek rose-red floating speed fins
  const drawFin = (yDir: -1 | 1) => {
    ctx.fillStyle = '#fb3774';
    ctx.strokeStyle = '#be123c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-27, yDir * 24);
    ctx.lineTo(14, yDir * 20);
    ctx.lineTo(20, yDir * 26);
    ctx.lineTo(-18, yDir * 27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  drawFin(-1);
  drawFin(1);

  // Sleek diamond rose-crimson fuselage
  const hullGrad = ctx.createLinearGradient(-46, -14, 28, 14);
  hullGrad.addColorStop(0, '#ff6b9d');
  hullGrad.addColorStop(0.5, '#f43f5e');
  hullGrad.addColorStop(1, '#be123c');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-47, 0);
  ctx.quadraticCurveTo(-20, -16, 8, -15);
  ctx.lineTo(29, -11);
  ctx.lineTo(29, 11);
  ctx.lineTo(8, 15);
  ctx.quadraticCurveTo(-20, 16, -47, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sky-blue pointed nose tip
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-47, 0);
  ctx.lineTo(-27, -7);
  ctx.lineTo(-27, 7);
  ctx.closePath();
  ctx.fill();

  // Curved sky-blue S-stripe on rear hull
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -9);
  ctx.bezierCurveTo(2, -4, 18, 4, 6, 10);
  ctx.stroke();
}

/**
 * Middle-Left Vertical Pink Saw-Wing Ship from earth_defense.png (5 Purple Lasers):
 * Tall vertical pink-red starfighter with 4 jagged sawtooth spikes on each wing,
 * glowing cyan core window, and sturdy rear thruster!
 */
function drawCrimsonBladeBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  if (flicker > 0) {
    const fx = 23;
    const fl = 18 * flicker;
    ctx.fillStyle = '#d946ef';
    ctx.beginPath();
    ctx.moveTo(fx, -9);
    ctx.lineTo(fx + fl * 1.15, 0);
    ctx.lineTo(fx, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5d0fe';
    ctx.beginPath();
    ctx.moveTo(fx, -4.5);
    ctx.lineTo(fx + fl * 0.65, 0);
    ctx.lineTo(fx, 4.5);
    ctx.closePath();
    ctx.fill();
  }

  const pinkGrad = ctx.createLinearGradient(-30, -34, 24, 34);
  pinkGrad.addColorStop(0, '#ff6b93');
  pinkGrad.addColorStop(0.5, '#e11d48');
  pinkGrad.addColorStop(1, '#9f1239');

  // 1. Tall vertical wings with 4 jagged sawtooth teeth along both leading edges!
  ctx.fillStyle = pinkGrad;
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Top wing tip
  ctx.moveTo(-4, -36);
  // 4 jagged sawtooth spikes down top leading edge
  ctx.lineTo(-18, -30);
  ctx.lineTo(-9, -26);
  ctx.lineTo(-22, -21);
  ctx.lineTo(-11, -16);
  ctx.lineTo(-24, -12);
  ctx.lineTo(-12, -7);
  // Central nose prow
  ctx.lineTo(-34, 0);
  ctx.lineTo(-12, 7);
  // 4 jagged sawtooth spikes down bottom leading edge
  ctx.lineTo(-24, 12);
  ctx.lineTo(-11, 16);
  ctx.lineTo(-22, 21);
  ctx.lineTo(-9, 26);
  ctx.lineTo(-18, 30);
  ctx.lineTo(-4, 36);
  // Back edge + rear thruster block
  ctx.lineTo(7, 13);
  ctx.lineTo(24, 10);
  ctx.lineTo(24, -10);
  ctx.lineTo(7, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Central glowing cyan-blue core window (matching earth_defense.png!)
  const coreGrad = ctx.createRadialGradient(-2, 0, 1, -2, 0, 9);
  coreGrad.addColorStop(0, '#e0f2fe');
  coreGrad.addColorStop(0.5, '#38bdf8');
  coreGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = coreGrad;
  ctx.strokeStyle = '#881337';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-8, -6.5, 13, 13, 4);
  ctx.fill();
  ctx.stroke();

  // Crisp highlight lines along wings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -30);
  ctx.lineTo(-2, -12);
  ctx.moveTo(-2, 12);
  ctx.lineTo(-2, 30);
  ctx.stroke();
}

/**
 * Top-Right Black Stealth Jet from earth_defense.png (6 Purple Lasers, Fast):
 * Jet-black sleek fighter with purple sloped canopy, swept wings packed with 3 blasters each,
 * diagonal tail fin with purple/crimson tip, and glowing red rear thruster!
 */
function drawShadowJetBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  // 1. Glowing red-pink circular rear thruster (+X)
  const f = flicker > 0 ? flicker : 0.9;
  ctx.fillStyle = '#ff3b5c';
  ctx.strokeStyle = '#be123c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(27 + 4 * f, 0, 8 * f, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fecdd3';
  ctx.beginPath();
  ctx.ellipse(26 + 2 * f, 0, 4 * f, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Diagonal rear tail fin with purple & crimson tip
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(8, -6);
  ctx.lineTo(28, -26);
  ctx.lineTo(34, -22);
  ctx.lineTo(18, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Purple + red tip stripes on tail fin
  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.moveTo(21, -19);
  ctx.lineTo(27, -25);
  ctx.lineTo(31, -22);
  ctx.lineTo(25, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(25, -23);
  ctx.lineTo(28, -26);
  ctx.lineTo(34, -22);
  ctx.lineTo(30, -19);
  ctx.closePath();
  ctx.fill();

  // 3. Swept-back black wings with 3 forward-pointing gun barrels per wing!
  const drawArmedWing = (yDir: -1 | 1) => {
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, yDir * 5);
    ctx.lineTo(12, yDir * 33);
    ctx.lineTo(20, yDir * 30);
    ctx.lineTo(2, yDir * 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3 wing-mounted blasters pointing left
    const gunYs = [12, 21, 30];
    const gunXs = [-26, -21, -16];
    for (let k = 0; k < 3; k++) {
      const gy = yDir * gunYs[k];
      const gx = gunXs[k];
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx + 16, gy);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(gx, gy, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawArmedWing(-1);
  drawArmedWing(1);

  // 4. Sleek jet-black stealth fuselage
  const stealthGrad = ctx.createLinearGradient(-44, -8, 28, 10);
  stealthGrad.addColorStop(0, '#334155');
  stealthGrad.addColorStop(0.5, '#0f172a');
  stealthGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = stealthGrad;
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-46, 1);
  ctx.lineTo(-14, -9);
  ctx.lineTo(26, -8);
  ctx.lineTo(27, 8);
  ctx.lineTo(-16, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5. Royal-purple sloped cockpit canopy
  const canopyGrad = ctx.createLinearGradient(-28, -5, -4, -9);
  canopyGrad.addColorStop(0, '#d8b4fe');
  canopyGrad.addColorStop(0.55, '#a855f7');
  canopyGrad.addColorStop(1, '#6b21a8');
  ctx.fillStyle = canopyGrad;
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-29, -2);
  ctx.lineTo(-6, -9);
  ctx.lineTo(-4, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/**
 * Bottom-Right Heavy Black Fire-Wing Stealth Jet from earth_defense.png (8 Crimson-Gold Lasers, Ultimate!):
 * Jet-black heavy fighter with sky-blue nose tip, red-and-white flame emblem on fuselage,
 * 4 gun barrels per wing + blazing yellow/red booster flames along BOTH wing trailing edges!
 */
function drawInfernoStealthBody(ctx: CanvasRenderingContext2D, flicker: number): void {
  const f = flicker > 0 ? flicker : 0.9;

  // 1. Rear crimson engine flame (+X)
  ctx.fillStyle = '#ff3b4e';
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(25, -7);
  ctx.quadraticCurveTo(25 + 16 * f, -5, 25 + 18 * f, 0);
  ctx.quadraticCurveTo(25 + 16 * f, 5, 25, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(25, -3.5);
  ctx.quadraticCurveTo(25 + 10 * f, 0, 25, 3.5);
  ctx.closePath();
  ctx.fill();

  // 2. Armed swept black wings WITH wing-mounted yellow/red flame boosters (earth_defense.png!)
  const drawFireWing = (yDir: -1 | 1) => {
    // Wing-mounted trailing flames (3 fiery jets along the back of each wing!)
    const wingFlamePts = [
      { x: -1, y: yDir * 14 },
      { x: 5, y: yDir * 22 },
      { x: 10, y: yDir * 30 },
    ];
    for (const wf of wingFlamePts) {
      const fl = 11 * f;
      ctx.fillStyle = '#ff3b4e';
      ctx.beginPath();
      ctx.moveTo(wf.x, wf.y - 3.5);
      ctx.lineTo(wf.x + fl, wf.y);
      ctx.lineTo(wf.x, wf.y + 3.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(wf.x, wf.y - 1.8);
      ctx.lineTo(wf.x + fl * 0.65, wf.y);
      ctx.lineTo(wf.x, wf.y + 1.8);
      ctx.closePath();
      ctx.fill();
    }

    // Swept black wing blade
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, yDir * 5);
    ctx.lineTo(8, yDir * 35);
    ctx.lineTo(17, yDir * 32);
    ctx.lineTo(0, yDir * 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4 gun barrels along the leading edge of each wing (8 total!)
    const gunYs = [7.5, 16, 25, 33.5];
    const gunXs = [-27.5, -22.5, -18, -13];
    for (let k = 0; k < 4; k++) {
      const gy = yDir * gunYs[k];
      const gx = gunXs[k];
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx + 16, gy);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      ctx.fillStyle = '#ffdf5e';
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawFireWing(-1);
  drawFireWing(1);

  // 3. Heavy sleek jet-black fuselage
  const bodyGrad = ctx.createLinearGradient(-46, -9, 26, 10);
  bodyGrad.addColorStop(0, '#3f3f46');
  bodyGrad.addColorStop(0.5, '#09090b');
  bodyGrad.addColorStop(1, '#27272a');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#71717a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-47, 1);
  ctx.lineTo(-14, -9);
  ctx.lineTo(26, -9);
  ctx.lineTo(26, 9);
  ctx.lineTo(-16, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. Sharp sky-blue nose glass tip (from earth_defense.png!)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-47, 1);
  ctx.lineTo(-30, -4.5);
  ctx.lineTo(-30, 4.5);
  ctx.closePath();
  ctx.fill();

  // 5. Bold red & white flame emblem on the fuselage side (from earth_defense.png!)
  ctx.fillStyle = '#ff3b4e';
  ctx.beginPath();
  ctx.moveTo(-6, 5);
  ctx.quadraticCurveTo(-2, -9, 9, -6);
  ctx.lineTo(15, 6);
  ctx.lineTo(7, 1);
  ctx.lineTo(2, 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-1, 3);
  ctx.quadraticCurveTo(2, -4, 7, -2);
  ctx.lineTo(10, 4);
  ctx.lineTo(5, 1);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws the regular mint-green alien with 2 antennae (inspired by IMG_3158.PNG).
 */
export function drawRegularAlien(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  elapsed: number,
  phase: number,
  targetX: number,
  targetY: number,
  flash: boolean,
  popScale = 1,
): void {
  drawMintAlienBody(ctx, x, y, radius, elapsed, phase, targetX, targetY, 2, flash, popScale, false);
}

/**
 * Draws the 3-antennae Boss Alien from IMG_3158.PNG (used on title art & boss defeat retreat!).
 */
export function drawBossAlien(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  elapsed: number,
  phase: number,
  targetX: number,
  targetY: number,
  dizzy = false,
): void {
  drawMintAlienBody(ctx, x, y, radius, elapsed, phase, targetX, targetY, 3, false, 1, dizzy);
}

function drawMintAlienBody(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  elapsed: number,
  phase: number,
  targetX: number,
  targetY: number,
  antennaeCount: 2 | 3,
  flash: boolean,
  popScale: number,
  dizzy: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(popScale, popScale);

  const wiggle = Math.sin(elapsed * 5.2 + phase) * 0.12;
  const r = radius;

  // Antennae (2 for regular aliens, 3 for the boss alien like IMG_3158.PNG)
  const drawAntenna = (baseX: number, baseY: number, tipX: number, tipY: number, bulbR: number) => {
    ctx.strokeStyle = flash ? '#ffffff' : '#18f28d';
    ctx.lineWidth = Math.max(2.6, r * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo((baseX + tipX) * 0.5, tipY + r * 0.12, tipX, tipY);
    ctx.stroke();

    ctx.fillStyle = flash ? '#ffffff' : '#4dffb0';
    ctx.beginPath();
    ctx.ellipse(tipX, tipY, bulbR * 1.25, bulbR * 0.85, Math.atan2(tipY - baseY, tipX - baseX), 0, Math.PI * 2);
    ctx.fill();
  };

  if (antennaeCount === 2) {
    drawAntenna(
      -r * 0.42,
      -r * 0.65,
      -r * (0.85 + wiggle),
      -r * (1.24 - wiggle * 0.4),
      r * 0.17,
    );
    drawAntenna(
      r * 0.42,
      -r * 0.65,
      r * (0.88 - wiggle),
      -r * (1.22 + wiggle * 0.4),
      r * 0.17,
    );
  } else {
    // 3 antennae matching IMG_3158.PNG: left curved out, tall center, right angled out
    drawAntenna(
      -r * 0.52,
      -r * 0.55,
      -r * (1.05 + wiggle),
      -r * (0.82 - wiggle * 0.3),
      r * 0.15,
    );
    drawAntenna(
      0,
      -r * 0.78,
      r * wiggle * 0.6,
      -r * 1.44,
      r * 0.21,
    );
    drawAntenna(
      r * 0.48,
      -r * 0.62,
      r * (1.12 - wiggle),
      -r * (1.18 + wiggle * 0.4),
      r * 0.17,
    );
  }

  // Round saturated mint-green body
  const bodyGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.12, 0, 0, r * 1.05);
  if (flash) {
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(1, '#bbf7d0');
  } else {
    bodyGrad.addColorStop(0, '#5bffb8');
    bodyGrad.addColorStop(0.55, '#19f08a');
    bodyGrad.addColorStop(1, '#00b862');
  }
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.02, r * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glossy soft highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.42, r * 0.32, r * 0.15, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Cute expressive big white eyes (matching IMG_3158.PNG)
  const lookAngle = Math.atan2(targetY - y, targetX - x);
  const pupilOffX = Math.cos(lookAngle) * r * 0.08;
  const pupilOffY = Math.sin(lookAngle) * r * 0.06;
  const blink = !dizzy && Math.sin(elapsed * 1.7 + phase * 3.1) > 0.985;

  const eyes = [
    { ex: -r * 0.34, ey: -r * 0.08, tilt: -0.22 },
    { ex: r * 0.34, ey: -r * 0.06, tilt: 0.2 },
  ];

  for (const eye of eyes) {
    ctx.save();
    ctx.translate(eye.ex, eye.ey);
    ctx.rotate(eye.tilt);

    if (dizzy) {
      // Dizzy X-eyes when boss alien is sent spinning!
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(2, r * 0.1);
      ctx.lineCap = 'round';
      const s = r * 0.18;
      ctx.beginPath();
      ctx.moveTo(-s, -s);
      ctx.lineTo(s, s);
      ctx.moveTo(s, -s);
      ctx.lineTo(-s, s);
      ctx.stroke();
    } else if (blink) {
      ctx.strokeStyle = '#073b22';
      ctx.lineWidth = Math.max(2, r * 0.09);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, 0);
      ctx.lineTo(r * 0.22, 0);
      ctx.stroke();
    } else {
      // Big white almond/oval sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.25, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jet-black pupil looking toward the player
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(pupilOffX, pupilOffY, r * 0.115, 0, Math.PI * 2);
      ctx.fill();

      // Tiny white eye sparkle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pupilOffX - r * 0.035, pupilOffY - r * 0.04, r * 0.038, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws the Mini-Boss Alien Spaceship faithfully based on IMG_3161.heic:
 * - Opaque bright blue dome on top (aliens hidden inside!)
 * - Saturated crimson-red horizontal middle hull band
 * - Coral-red outline/trim
 * - Three glowing yellow rounded pods underneath
 */
export function drawMiniBossShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  elapsed: number,
  phase: number,
  hpRatio: number,
  flash: boolean,
  popScale = 1,
): void {
  drawSaucerShip(ctx, x, y, radius, elapsed, phase, hpRatio, 0, flash, popScale, {
    domeTop: '#48c6ff',
    domeMid: '#1898eb',
    domeBottom: '#0369a1',
    bandTop: '#ff4757',
    bandBottom: '#cf1530',
    outline: '#ff5263',
    podGlowColor: 'rgba(255, 224, 53, 0.5)',
    showInlineHp: hpRatio < 1,
  });
}

/**
 * Draws the Big Boss Spaceship faithfully based on IMG_3164.heic:
 * - Massive opaque teal-blue dome on top (aliens hidden inside!)
 * - Wide crisp white / silver-white horizontal middle hull band
 * - Saturated royal-purple outline/trim
 * - Three huge glowing golden-yellow bottom pods
 */
export function drawBigBossShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  elapsed: number,
  chargeRatio: number,
  flash: boolean,
  popScale = 1,
): void {
  drawSaucerShip(ctx, x, y, radius, elapsed, 0, 1, chargeRatio, flash, popScale, {
    domeTop: '#38d3ec',
    domeMid: '#0ea5c6',
    domeBottom: '#03648a',
    bandTop: '#ffffff',
    bandBottom: '#dce7f5',
    outline: '#8b5cf6',
    podGlowColor: chargeRatio > 0.25 ? 'rgba(255, 62, 172, 0.72)' : 'rgba(255, 232, 56, 0.55)',
    showInlineHp: false,
  });
}

interface SaucerPalette {
  domeTop: string;
  domeMid: string;
  domeBottom: string;
  bandTop: string;
  bandBottom: string;
  outline: string;
  podGlowColor: string;
  showInlineHp: boolean;
}

function drawSaucerShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  elapsed: number,
  phase: number,
  hpRatio: number,
  chargeRatio: number,
  flash: boolean,
  popScale: number,
  palette: SaucerPalette,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(popScale, popScale);

  // Gentle ominous hover bob & tilt
  const tilt = Math.sin(elapsed * 2.1 + phase) * 0.045;
  ctx.rotate(tilt);

  const r = radius;
  const lineW = Math.max(2.6, r * 0.068);
  const pulse = 0.85 + 0.15 * Math.sin(elapsed * 7 + phase) + chargeRatio * 0.3;

  // 1. Three glowing yellow bottom pods (matching IMG_3161.heic & IMG_3164.heic exact layout!)
  // Soft glow beneath pods
  const glowGrad = ctx.createRadialGradient(0, r * 0.56, r * 0.1, 0, r * 0.58, r * 1.05);
  glowGrad.addColorStop(0, palette.podGlowColor);
  glowGrad.addColorStop(1, 'rgba(255, 224, 53, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.58, r * 1.05, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  const podGrad = ctx.createLinearGradient(0, r * 0.25, 0, r * 0.88);
  podGrad.addColorStop(0, flash ? '#ffffff' : '#fff066');
  podGrad.addColorStop(0.55, flash ? '#fef08a' : '#ffd60a');
  podGrad.addColorStop(1, flash ? '#fde047' : '#f59e0b');

  ctx.fillStyle = podGrad;
  ctx.strokeStyle = flash ? '#ffffff' : palette.outline;
  ctx.lineWidth = lineW;
  ctx.lineJoin = 'round';

  // Left small curved fin/pod
  ctx.beginPath();
  ctx.moveTo(-r * 0.94, r * 0.34);
  ctx.quadraticCurveTo(-r * 0.96, r * 0.64, -r * 0.78, r * 0.68);
  ctx.quadraticCurveTo(-r * 0.64, r * 0.58, -r * 0.6, r * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Middle large rounded yellow dome pod
  ctx.beginPath();
  ctx.moveTo(-r * 0.58, r * 0.35);
  ctx.bezierCurveTo(-r * 0.54, r * 0.88, r * 0.04, r * 0.92, r * 0.12, r * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right large rounded yellow dome pod
  ctx.beginPath();
  ctx.moveTo(r * 0.14, r * 0.38);
  ctx.bezierCurveTo(r * 0.22, r * 0.92, r * 0.86, r * 0.94, r * 0.88, r * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Energy charge shimmer inside pods (especially dramatic on Big Boss before firing!)
  if (chargeRatio > 0.15) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, chargeRatio * 0.85) * Math.min(1.2, pulse);
    ctx.fillStyle = '#ff47b6';
    ctx.beginPath();
    ctx.arc(-r * 0.22, r * 0.58, r * 0.16 * chargeRatio, 0, Math.PI * 2);
    ctx.arc(r * 0.5, r * 0.58, r * 0.16 * chargeRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Opaque Saturated Blue Dome Top (aliens inside are completely hidden!)
  const domeGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.45, r * 0.1, 0, -r * 0.1, r * 1.15);
  if (flash) {
    domeGrad.addColorStop(0, '#ffffff');
    domeGrad.addColorStop(1, '#bae6fd');
  } else {
    domeGrad.addColorStop(0, palette.domeTop);
    domeGrad.addColorStop(0.55, palette.domeMid);
    domeGrad.addColorStop(1, palette.domeBottom);
  }

  ctx.fillStyle = domeGrad;
  ctx.strokeStyle = flash ? '#ffffff' : palette.outline;
  ctx.lineWidth = lineW;
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, r * 0.04);
  ctx.bezierCurveTo(-r * 0.72, -r * 0.98, r * 0.62, -r * 1.06, r * 0.94, -r * 0.02);
  ctx.lineTo(r * 0.94, r * 0.12);
  ctx.lineTo(-r * 0.92, r * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy specular shine curved across opaque dome
  ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.24, -r * 0.42, r * 0.38, r * 0.15, -0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.52, r * 0.14, r * 0.055, -0.38, 0, Math.PI * 2);
  ctx.fill();

  // 3. Wide Horizontal Middle Hull Band (Red for Mini-Boss, White for Big Boss!)
  const bandGrad = ctx.createLinearGradient(0, -r * 0.05, 0, r * 0.45);
  if (flash) {
    bandGrad.addColorStop(0, '#ffffff');
    bandGrad.addColorStop(1, '#ffe4e6');
  } else {
    bandGrad.addColorStop(0, palette.bandTop);
    bandGrad.addColorStop(1, palette.bandBottom);
  }

  ctx.fillStyle = bandGrad;
  ctx.strokeStyle = flash ? '#ffffff' : palette.outline;
  ctx.lineWidth = lineW;
  ctx.beginPath();
  ctx.moveTo(-r * 0.96, r * 0.02);
  ctx.quadraticCurveTo(0, -r * 0.06, r * 0.98, r * 0.08);
  ctx.lineTo(r * 0.92, r * 0.42);
  ctx.quadraticCurveTo(0, r * 0.34, -r * 0.98, r * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle horizontal sheen stripe along the middle hull band
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.beginPath();
  ctx.roundRect(-r * 0.78, r * 0.07, r * 1.54, r * 0.08, r * 0.04);
  ctx.fill();

  // Optional compact HP bar below Mini-Boss when damaged
  if (palette.showInlineHp) {
    ctx.rotate(-tilt);
    const barW = r * 1.4;
    const barH = 6;
    const bx = -barW / 2;
    const by = r * 0.98;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(bx - 1, by - 1, barW + 2, barH + 2, 4);
    ctx.fill();

    ctx.fillStyle = hpRatio > 0.4 ? '#ffdf5e' : '#ff4757';
    ctx.beginPath();
    ctx.roundRect(bx, by, barW * Math.max(0, hpRatio), barH, 3);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws glowing lasers (electric blue for player, hot pink for aliens).
 */
export function drawLaserBolt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  color: string,
  glow: string,
  core: string,
  thickness = 5,
  tailSeconds = 0.032,
): void {
  const tx = x - vx * tailSeconds;
  const ty = y - vy * tailSeconds;

  ctx.save();
  ctx.lineCap = 'round';

  // Outer vibrant glow
  ctx.strokeStyle = glow;
  ctx.lineWidth = thickness * 2.3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tx, ty);
  ctx.stroke();

  // Main saturated beam
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tx, ty);
  ctx.stroke();

  // Bright core
  ctx.strokeStyle = core;
  ctx.lineWidth = Math.max(1.8, thickness * 0.42);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tx, ty);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the NEW EVEN BIGGER ULTRA BOSS UFO faithfully based on the top of earth_defense.png:
 * - Massive wide opaque electric sky-blue dome
 * - Crisp pure-white middle hull band with a distinct black-outlined visor slit on the right
 * - Bold jet-black outline framing the entire silhouette
 * - Three giant wide glowing golden-yellow bottom pods spanning the full base!
 */
export function drawUltraBossShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  elapsed: number,
  chargeRatio: number,
  flash: boolean,
  popScale = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(popScale, popScale);

  const tilt = Math.sin(elapsed * 1.4) * 0.03;
  ctx.rotate(tilt);

  const r = radius;
  const lineW = Math.max(3.2, r * 0.056);
  const outline = flash ? '#ffffff' : '#0f172a';
  const pulse = 0.85 + 0.15 * Math.sin(elapsed * 8) + chargeRatio * 0.35;

  // Dramatic dark-cyan/magenta aura behind the massive Ultra Boss
  const auraGrad = ctx.createRadialGradient(0, 0, r * 0.65, 0, 0, r * 1.32);
  auraGrad.addColorStop(
    0,
    chargeRatio > 0.2 ? 'rgba(255, 46, 166, 0.38)' : 'rgba(56, 189, 248, 0.25)',
  );
  auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
  ctx.fill();

  // 1. Three giant wide glowing yellow bottom pods spanning the entire width (earth_defense.png!)
  const podGlow = ctx.createRadialGradient(0, r * 0.52, r * 0.15, 0, r * 0.56, r * 1.15);
  podGlow.addColorStop(
    0,
    chargeRatio > 0.2 ? 'rgba(255, 56, 172, 0.72)' : 'rgba(255, 232, 56, 0.55)',
  );
  podGlow.addColorStop(1, 'rgba(255, 224, 53, 0)');
  ctx.fillStyle = podGlow;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.56, r * 1.12, r * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  const podGrad = ctx.createLinearGradient(0, r * 0.32, 0, r * 0.88);
  podGrad.addColorStop(0, flash ? '#ffffff' : '#fff37a');
  podGrad.addColorStop(0.55, flash ? '#fef08a' : '#ffe01b');
  podGrad.addColorStop(1, flash ? '#fde047' : '#eab308');

  ctx.fillStyle = podGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = lineW;
  ctx.lineJoin = 'round';

  // Left wide yellow pod
  ctx.beginPath();
  ctx.moveTo(-r * 0.98, r * 0.35);
  ctx.bezierCurveTo(-r * 1.06, r * 0.76, -r * 0.38, r * 0.86, -r * 0.22, r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center wide yellow pod
  ctx.beginPath();
  ctx.moveTo(-r * 0.24, r * 0.4);
  ctx.bezierCurveTo(-r * 0.14, r * 0.88, r * 0.38, r * 0.9, r * 0.46, r * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right wide yellow pod
  ctx.beginPath();
  ctx.moveTo(r * 0.44, r * 0.42);
  ctx.bezierCurveTo(r * 0.48, r * 0.88, r * 0.94, r * 0.82, r * 0.96, r * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing bullet-hell charge cores inside all 3 pods
  if (chargeRatio > 0.12) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.9, chargeRatio * 0.9) * Math.min(1.2, pulse);
    ctx.fillStyle = '#ff2ea6';
    ctx.beginPath();
    ctx.arc(-r * 0.62, r * 0.56, r * 0.14 * chargeRatio, 0, Math.PI * 2);
    ctx.arc(r * 0.11, r * 0.6, r * 0.15 * chargeRatio, 0, Math.PI * 2);
    ctx.arc(r * 0.7, r * 0.56, r * 0.14 * chargeRatio, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Massive opaque electric sky-blue dome
  const domeGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.46, r * 0.12, 0, -r * 0.1, r * 1.2);
  if (flash) {
    domeGrad.addColorStop(0, '#ffffff');
    domeGrad.addColorStop(1, '#bae6fd');
  } else {
    domeGrad.addColorStop(0, '#7dd3fc');
    domeGrad.addColorStop(0.5, '#29b6f6');
    domeGrad.addColorStop(1, '#0277bd');
  }

  ctx.fillStyle = domeGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = lineW;
  ctx.beginPath();
  ctx.moveTo(-r * 0.92, r * 0.08);
  ctx.bezierCurveTo(-r * 0.86, -r * 0.98, r * 0.82, -r * 1.02, r * 1.0, r * 0.04);
  ctx.lineTo(r * 0.98, r * 0.16);
  ctx.lineTo(-r * 0.94, r * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy specular dome highlights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.24, -r * 0.44, r * 0.42, r * 0.15, -0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.54, r * 0.16, r * 0.055, -0.28, 0, Math.PI * 2);
  ctx.fill();

  // 3. Wide crisp pure-white horizontal hull band
  const bandGrad = ctx.createLinearGradient(0, r * 0.02, 0, r * 0.46);
  bandGrad.addColorStop(0, '#ffffff');
  bandGrad.addColorStop(1, flash ? '#ffe4e6' : '#e2e8f0');

  ctx.fillStyle = bandGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = lineW;
  ctx.beginPath();
  ctx.moveTo(-r * 0.96, r * 0.08);
  ctx.quadraticCurveTo(0, r * 0.02, r * 1.0, r * 0.06);
  ctx.lineTo(r * 0.96, r * 0.42);
  ctx.quadraticCurveTo(0, r * 0.48, -r * 0.98, r * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature right-side black-outlined visor slit on the white band (earth_defense.png!)
  ctx.fillStyle = chargeRatio > 0.2 ? '#ff2ea6' : '#38bdf8';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.2, r * 0.036);
  ctx.beginPath();
  ctx.moveTo(r * 0.28, r * 0.19);
  ctx.lineTo(r * 0.52, r * 0.17);
  ctx.lineTo(r * 0.5, r * 0.27);
  ctx.lineTo(r * 0.3, r * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a classic bullet-hell luminous plasma energy orb with crisp high-contrast core.
 */
export function drawEnergyOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  glow: string,
  core: string,
  elapsed: number,
): void {
  const pulse = 1 + Math.sin(elapsed * 14 + x * 0.05) * 0.08;
  const r = radius * pulse;

  ctx.save();
  // Soft outer neon halo
  const halo = ctx.createRadialGradient(x, y, r * 0.25, x, y, r * 2.1);
  halo.addColorStop(0, glow);
  halo.addColorStop(1, 'rgba(255, 46, 166, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Saturated outer orb ring
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp bright white-hot center so hitbox & safe gaps are crystal clear
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a telegraphed bullet-hell horizontal laser lane (safe-zone pattern!).
 * - 'telegraph': pulsing warning rails so player clearly moves into the open safe lane
 * - 'firing': blazing full-width plasma beam across the hazard lane
 */
export function drawHazardLane(
  ctx: CanvasRenderingContext2D,
  startX: number,
  yCenter: number,
  halfHeight: number,
  width: number,
  phase: 'telegraph' | 'firing',
  progress: number,
  elapsed: number,
): void {
  const beamW = Math.max(0, width - startX);
  if (beamW <= 0) return;

  ctx.save();
  if (phase === 'telegraph') {
    const blink = 0.45 + 0.45 * Math.sin(elapsed * 26);
    const fillAlpha = (0.12 + progress * 0.16) * blink;

    // Soft danger lane tint
    ctx.fillStyle = `rgba(255, 46, 166, ${fillAlpha})`;
    ctx.fillRect(startX, yCenter - halfHeight, beamW, halfHeight * 2);

    // Crisp dashed warning borders top & bottom
    ctx.strokeStyle = `rgba(255, 110, 199, ${0.55 + 0.4 * blink})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -elapsed * 120;
    ctx.beginPath();
    ctx.moveTo(startX, yCenter - halfHeight);
    ctx.lineTo(width, yCenter - halfHeight);
    ctx.moveTo(startX, yCenter + halfHeight);
    ctx.lineTo(width, yCenter + halfHeight);
    ctx.stroke();

    // Growing center lock-on line as firing nears
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(255, 230, 245, ${0.3 + progress * 0.6})`;
    ctx.lineWidth = 2 + progress * 4;
    ctx.beginPath();
    ctx.moveTo(startX, yCenter);
    ctx.lineTo(width, yCenter);
    ctx.stroke();
  } else {
    // Blazing active mega-laser corridor!
    const flicker = 0.92 + 0.12 * Math.sin(elapsed * 45);
    const h = halfHeight * flicker;

    const grad = ctx.createLinearGradient(0, yCenter - h, 0, yCenter + h);
    grad.addColorStop(0, 'rgba(255, 46, 166, 0.15)');
    grad.addColorStop(0.2, 'rgba(255, 46, 166, 0.85)');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(0.8, 'rgba(255, 46, 166, 0.85)');
    grad.addColorStop(1, 'rgba(255, 46, 166, 0.15)');

    ctx.fillStyle = grad;
    ctx.fillRect(startX, yCenter - h, beamW, h * 2);

    // Inner bright hot-white beam core
    ctx.fillStyle = '#fff5fb';
    ctx.fillRect(startX, yCenter - h * 0.34, beamW, h * 0.68);
  }
  ctx.restore();
}
