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
 * Draws the player's spaceship faithfully based on IMG_3160.heic:
 * - Facing LEFT (-X)
 * - Saturated green rounded rear & lower fuselage with coral-red trim
 * - Sloped glossy blue cockpit canopy + red lower trim stripe
 * - Pointed red-orange nose
 * - Top-mounted red-orange turret cannon & bottom-mounted red-orange pod
 * - Flickering orange/red scalloped engine exhaust flame on the right (+X)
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
    ctx.arc(0, 0, size * 0.8, 0, Math.PI * 2);
    ctx.stroke();

    if (Math.floor(elapsed * 16) % 2 === 0) {
      ctx.globalAlpha = 0.48;
    }
  }

  // Subtle banking tilt when climbing/diving
  ctx.rotate(tiltAngle);

  // Unit scale so ship proportions match IMG_3160.heic cleanly
  const u = size / 60;
  ctx.scale(u, u);

  // 1. Rear Rocket Flame (+X side)
  if (flameScale > 0) {
    const flicker = (isPaused ? 1.0 : 0.86 + Math.random() * 0.3) * flameScale;
    const fx = 28;
    const fl = 22 * flicker;

    // Outer scalloped bright red flame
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

    // Inner bright orange-gold core
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(fx, -5.5);
    ctx.lineTo(fx + fl * 0.62, -7.5);
    ctx.quadraticCurveTo(fx + fl * 0.86, 0, fx + fl * 0.58, 7);
    ctx.lineTo(fx, 6);
    ctx.closePath();
    ctx.fill();

    // Hot yellow center spark
    ctx.fillStyle = '#fff066';
    ctx.beginPath();
    ctx.moveTo(fx, -2.5);
    ctx.lineTo(fx + fl * 0.38, 0);
    ctx.lineTo(fx, 3);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Top red-orange periscope/turret laser cannon (IMG_3160.heic)
  ctx.fillStyle = shipCfg.trimColor;
  ctx.strokeStyle = shipCfg.trimDark;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Vertical stalk rising from upper cockpit roof, curving forward to a pointed barrel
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

  // Bright highlight on top turret barrel
  ctx.fillStyle = 'rgba(255, 220, 195, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-7, -31.5, 6.5, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Bottom red-orange L-shaped cannon/pod underneath front hull (IMG_3160.heic)
  ctx.fillStyle = shipCfg.trimColor;
  ctx.strokeStyle = shipCfg.trimDark;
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

  // Glowing cyan tip on bottom pod
  ctx.fillStyle = shipCfg.laserColor;
  ctx.beginPath();
  ctx.roundRect(-31, 23, 4.5, 5, 2);
  ctx.fill();

  // 4. Main Green Hull (rounded rear cabin + forward lower fuselage)
  const hullGrad = ctx.createLinearGradient(0, -18, 0, 18);
  hullGrad.addColorStop(0, shipCfg.hullHighlight);
  hullGrad.addColorStop(0.45, shipCfg.hullPrimary);
  hullGrad.addColorStop(1, shipCfg.hullDark);

  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = shipCfg.trimColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  // Start at nose front-left, sweep up sloped cockpit roofline to rounded back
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

  // 5. Sloped Blue Glass Cockpit Canopy (wedge on upper front half)
  const canopyGrad = ctx.createLinearGradient(-14, -6, 6, 4);
  canopyGrad.addColorStop(0, shipCfg.canopyTop);
  canopyGrad.addColorStop(1, shipCfg.canopyBottom);

  ctx.fillStyle = canopyGrad;
  ctx.strokeStyle = shipCfg.trimColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-25, 3);
  ctx.lineTo(7, -14);
  ctx.lineTo(7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp glossy reflection streak on cockpit glass
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(-16, -1);
  ctx.lineTo(3, -11);
  ctx.lineTo(4, -7);
  ctx.lineTo(-10, 1);
  ctx.closePath();
  ctx.fill();

  // 6. Red-orange forward nose beak & lower cockpit trim stripe (IMG_3160.heic)
  ctx.fillStyle = shipCfg.trimColor;
  ctx.strokeStyle = shipCfg.trimDark;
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

  // Crisp highlight on green rear hull
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.roundRect(12, -12, 6, 22, 3);
  ctx.fill();

  // 7. Electric Blue Muzzle Flash when firing
  if (muzzleFlash > 0) {
    const mf = Math.min(1, muzzleFlash / 0.075);
    ctx.save();
    ctx.globalAlpha = mf;
    const glow = ctx.createRadialGradient(-44, 2, 1, -44, 2, 15 * mf);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.45, shipCfg.muzzleColor);
    glow.addColorStop(1, 'rgba(0, 194, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-44, 2, 15 * mf, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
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
