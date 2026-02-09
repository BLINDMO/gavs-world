/**
 * Gav's World - Card Art Generator
 * Generates stylized placeholder art for all 161 cards + avatars
 * Uses SVG → PNG via sharp
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'assets');
const WIDTH = 512;
const HEIGHT = 384;

// ========== COLOR PALETTES ==========
const ABILITY_COLORS = {
  flying:       { primary: '#60a5fa', secondary: '#1e40af', accent: '#93c5fd', bg: '#0c1929' },
  taunt:        { primary: '#9ca3af', secondary: '#4b5563', accent: '#d1d5db', bg: '#1a1a2a' },
  stealth:      { primary: '#7c3aed', secondary: '#3b0764', accent: '#a78bfa', bg: '#0f0520' },
  regenerate:   { primary: '#22c55e', secondary: '#065f46', accent: '#86efac', bg: '#052e16' },
  burn:         { primary: '#ef4444', secondary: '#7f1d1d', accent: '#fbbf24', bg: '#1c0a0a' },
  poison:       { primary: '#22c55e', secondary: '#14532d', accent: '#a3e635', bg: '#0a1c0a' },
  lifesteal:    { primary: '#dc2626', secondary: '#450a0a', accent: '#f87171', bg: '#1a0505' },
  freeze:       { primary: '#38bdf8', secondary: '#0c4a6e', accent: '#e0f2fe', bg: '#082030' },
  armor:        { primary: '#6b7280', secondary: '#374151', accent: '#9ca3af', bg: '#111827' },
  divine_shield:{ primary: '#fbbf24', secondary: '#78350f', accent: '#fef3c7', bg: '#1c1507' },
  phase:        { primary: '#818cf8', secondary: '#312e81', accent: '#c7d2fe', bg: '#0f0e2a' },
  charge:       { primary: '#f97316', secondary: '#7c2d12', accent: '#fed7aa', bg: '#1c0f05' },
  double_strike:{ primary: '#ef4444', secondary: '#7f1d1d', accent: '#fca5a5', bg: '#1c0a0a' },
  thorns:       { primary: '#16a34a', secondary: '#14532d', accent: '#86efac', bg: '#051c0e' },
  vampiric:     { primary: '#991b1b', secondary: '#450a0a', accent: '#f87171', bg: '#1a0505' },
  // Special abilities
  time_loop:    { primary: '#a78bfa', secondary: '#4c1d95', accent: '#e9d5ff', bg: '#1a0a30' },
  natures_embrace:{ primary: '#4ade80', secondary: '#166534', accent: '#bbf7d0', bg: '#052e16' },
  consume:      { primary: '#6366f1', secondary: '#312e81', accent: '#a5b4fc', bg: '#0a0a2a' },
  eternal_rebirth:{ primary: '#fb923c', secondary: '#c2410c', accent: '#fed7aa', bg: '#1c1005' },
  thunder_reign:{ primary: '#fbbf24', secondary: '#92400e', accent: '#fef9c3', bg: '#1c1507' },
  devourer:     { primary: '#1e1b4b', secondary: '#0f0a2a', accent: '#6366f1', bg: '#050520' },
  // Default
  default:      { primary: '#6b7280', secondary: '#374151', accent: '#d1d5db', bg: '#111827' }
};

const RARITY_GLOW = {
  common:    { color: '#9ca3af', intensity: 0.15 },
  uncommon:  { color: '#22c55e', intensity: 0.25 },
  rare:      { color: '#3b82f6', intensity: 0.35 },
  legendary: { color: '#f59e0b', intensity: 0.5  },
  mythical:  { color: '#a855f7', intensity: 0.6  },
  ritual:    { color: '#991b1b', intensity: 0.5  }
};

const TYPE_SYMBOLS = {
  creature: { shapes: 'creature', style: 'organic' },
  spell:    { shapes: 'energy', style: 'radial' },
  trap:     { shapes: 'mechanical', style: 'angular' },
  equipment:{ shapes: 'weapon', style: 'solid' },
  ritual:   { shapes: 'ancient', style: 'mystical' }
};

// ========== SVG GENERATORS ==========

function getColors(card) {
  const ability = card.ability || 'default';
  return ABILITY_COLORS[ability] || ABILITY_COLORS.default;
}

function seededRandom(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) {
    s = ((s << 5) - s) + seed.charCodeAt(i);
    s |= 0;
  }
  return function() {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function generateCreatureShapes(rand, colors, w, h) {
  let shapes = '';
  const cx = w / 2;
  const cy = h / 2 - 20;

  // Main body - abstract creature form
  const bodyW = 80 + rand() * 100;
  const bodyH = 60 + rand() * 80;
  shapes += `<ellipse cx="${cx}" cy="${cy}" rx="${bodyW}" ry="${bodyH}"
    fill="url(#bodyGrad)" opacity="0.7" />`;

  // Eyes (two glowing circles)
  const eyeSpread = 25 + rand() * 30;
  const eyeY = cy - bodyH * 0.2;
  const eyeSize = 6 + rand() * 8;
  shapes += `<circle cx="${cx - eyeSpread}" cy="${eyeY}" r="${eyeSize}" fill="${colors.accent}" opacity="0.9">
    <animate attributeName="opacity" values="0.9;0.5;0.9" dur="${2 + rand() * 2}s" repeatCount="indefinite"/>
  </circle>`;
  shapes += `<circle cx="${cx + eyeSpread}" cy="${eyeY}" r="${eyeSize}" fill="${colors.accent}" opacity="0.9">
    <animate attributeName="opacity" values="0.9;0.5;0.9" dur="${2 + rand() * 2}s" repeatCount="indefinite"/>
  </circle>`;

  // Appendages/features
  const numFeatures = 3 + Math.floor(rand() * 4);
  for (let i = 0; i < numFeatures; i++) {
    const angle = (i / numFeatures) * Math.PI * 2 + rand() * 0.5;
    const dist = bodyW * 0.7 + rand() * 40;
    const fx = cx + Math.cos(angle) * dist;
    const fy = cy + Math.sin(angle) * dist * 0.7;
    const fSize = 15 + rand() * 30;
    shapes += `<circle cx="${fx}" cy="${fy}" r="${fSize}"
      fill="${colors.primary}" opacity="${0.3 + rand() * 0.3}"
      filter="url(#glow)" />`;
  }

  // Energy trails
  for (let i = 0; i < 5; i++) {
    const startX = cx + (rand() - 0.5) * bodyW * 2;
    const startY = cy + (rand() - 0.5) * bodyH * 2;
    const endX = cx + (rand() - 0.5) * bodyW;
    const endY = cy + (rand() - 0.5) * bodyH;
    const midX = (startX + endX) / 2 + (rand() - 0.5) * 60;
    const midY = (startY + endY) / 2 + (rand() - 0.5) * 60;
    shapes += `<path d="M${startX},${startY} Q${midX},${midY} ${endX},${endY}"
      stroke="${colors.accent}" stroke-width="${1 + rand() * 2}" fill="none"
      opacity="${0.2 + rand() * 0.3}" stroke-linecap="round" />`;
  }

  return shapes;
}

function generateSpellShapes(rand, colors, w, h) {
  let shapes = '';
  const cx = w / 2;
  const cy = h / 2;

  // Central energy orb
  const orbSize = 40 + rand() * 40;
  shapes += `<circle cx="${cx}" cy="${cy}" r="${orbSize}" fill="url(#bodyGrad)" opacity="0.8" filter="url(#glow)" />`;
  shapes += `<circle cx="${cx}" cy="${cy}" r="${orbSize * 0.6}" fill="${colors.accent}" opacity="0.4" filter="url(#glow)" />`;

  // Radiating energy lines
  const numRays = 8 + Math.floor(rand() * 8);
  for (let i = 0; i < numRays; i++) {
    const angle = (i / numRays) * Math.PI * 2;
    const innerR = orbSize * 1.2;
    const outerR = orbSize * 1.5 + rand() * 80;
    const x1 = cx + Math.cos(angle) * innerR;
    const y1 = cy + Math.sin(angle) * innerR;
    const x2 = cx + Math.cos(angle) * outerR;
    const y2 = cy + Math.sin(angle) * outerR;
    shapes += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
      stroke="${colors.primary}" stroke-width="${1 + rand() * 3}"
      opacity="${0.3 + rand() * 0.4}" stroke-linecap="round" />`;
  }

  // Orbiting particles
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + rand();
    const dist = orbSize * 1.5 + rand() * 50;
    const px = cx + Math.cos(angle) * dist;
    const py = cy + Math.sin(angle) * dist * 0.8;
    const pSize = 3 + rand() * 6;
    shapes += `<circle cx="${px}" cy="${py}" r="${pSize}" fill="${colors.accent}" opacity="${0.4 + rand() * 0.4}" />`;
  }

  // Magic circle
  shapes += `<circle cx="${cx}" cy="${cy}" r="${orbSize * 1.8}"
    fill="none" stroke="${colors.primary}" stroke-width="1"
    opacity="0.2" stroke-dasharray="8,8" />`;

  return shapes;
}

function generateTrapShapes(rand, colors, w, h) {
  let shapes = '';
  const cx = w / 2;
  const cy = h / 2;

  // Warning triangle
  const triSize = 80 + rand() * 40;
  const triPoints = `${cx},${cy - triSize} ${cx + triSize * 0.866},${cy + triSize * 0.5} ${cx - triSize * 0.866},${cy + triSize * 0.5}`;
  shapes += `<polygon points="${triPoints}" fill="none"
    stroke="${colors.primary}" stroke-width="3" opacity="0.6" />`;

  // Inner symbol
  shapes += `<polygon points="${triPoints}" fill="url(#bodyGrad)" opacity="0.2"
    transform="scale(0.6) translate(${cx * 0.67}, ${cy * 0.67})" />`;

  // Exclamation/danger mark
  shapes += `<rect x="${cx - 6}" y="${cy - 35}" width="12" height="40" rx="3"
    fill="${colors.accent}" opacity="0.7" />`;
  shapes += `<circle cx="${cx}" cy="${cy + 20}" r="7" fill="${colors.accent}" opacity="0.7" />`;

  // Chain links around edge
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + rand() * 0.3;
    const dist = triSize * 1.3;
    const lx = cx + Math.cos(angle) * dist;
    const ly = cy + Math.sin(angle) * dist * 0.8;
    shapes += `<ellipse cx="${lx}" cy="${ly}" rx="10" ry="15"
      fill="none" stroke="${colors.primary}" stroke-width="2"
      opacity="${0.3 + rand() * 0.3}"
      transform="rotate(${angle * 180 / Math.PI}, ${lx}, ${ly})" />`;
  }

  // Rune marks
  for (let i = 0; i < 4; i++) {
    const rx = cx + (rand() - 0.5) * triSize * 1.5;
    const ry = cy + (rand() - 0.5) * triSize;
    const runeSize = 8 + rand() * 12;
    shapes += `<text x="${rx}" y="${ry}" fill="${colors.accent}" opacity="${0.3 + rand() * 0.2}"
      font-size="${runeSize}" text-anchor="middle" font-family="serif">&#x2620;</text>`;
  }

  return shapes;
}

function generateEquipmentShapes(rand, colors, w, h) {
  let shapes = '';
  const cx = w / 2;
  const cy = h / 2;

  // Weapon/shield silhouette
  const isWeapon = rand() > 0.3;
  if (isWeapon) {
    // Sword/blade shape
    const bladeLen = 100 + rand() * 60;
    const bladeW = 12 + rand() * 8;
    const angle = -30 + rand() * 60;
    shapes += `<g transform="rotate(${angle}, ${cx}, ${cy})">
      <rect x="${cx - bladeW / 2}" y="${cy - bladeLen}" width="${bladeW}" height="${bladeLen}"
        rx="2" fill="url(#bodyGrad)" opacity="0.8" />
      <rect x="${cx - bladeW * 1.5}" y="${cy}" width="${bladeW * 3}" height="${bladeW * 0.6}"
        rx="2" fill="${colors.accent}" opacity="0.6" />
      <rect x="${cx - bladeW * 0.4}" y="${cy + bladeW * 0.6}" width="${bladeW * 0.8}" height="${bladeLen * 0.3}"
        rx="3" fill="${colors.primary}" opacity="0.5" />
    </g>`;
  } else {
    // Shield shape
    const shieldW = 70 + rand() * 40;
    const shieldH = 80 + rand() * 40;
    shapes += `<ellipse cx="${cx}" cy="${cy}" rx="${shieldW}" ry="${shieldH}"
      fill="url(#bodyGrad)" opacity="0.6" />`;
    shapes += `<ellipse cx="${cx}" cy="${cy}" rx="${shieldW - 10}" ry="${shieldH - 10}"
      fill="none" stroke="${colors.accent}" stroke-width="2" opacity="0.5" />`;
    // Emblem
    shapes += `<circle cx="${cx}" cy="${cy}" r="${shieldW * 0.3}"
      fill="${colors.accent}" opacity="0.3" />`;
  }

  // Sparkle effects
  for (let i = 0; i < 8; i++) {
    const sx = cx + (rand() - 0.5) * 200;
    const sy = cy + (rand() - 0.5) * 160;
    const sSize = 2 + rand() * 5;
    shapes += `<circle cx="${sx}" cy="${sy}" r="${sSize}" fill="${colors.accent}" opacity="${0.3 + rand() * 0.5}" filter="url(#glow)" />`;
  }

  return shapes;
}

function generateRitualShapes(rand, colors, w, h) {
  let shapes = '';
  const cx = w / 2;
  const cy = h / 2;

  // Pentagram / magic circle
  const circleR = 80 + rand() * 30;
  shapes += `<circle cx="${cx}" cy="${cy}" r="${circleR}"
    fill="none" stroke="${colors.primary}" stroke-width="2" opacity="0.5" />`;
  shapes += `<circle cx="${cx}" cy="${cy}" r="${circleR + 15}"
    fill="none" stroke="${colors.primary}" stroke-width="1" opacity="0.3" stroke-dasharray="4,6" />`;

  // Star points
  const numPoints = 5;
  let starPoints = '';
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(angle) * circleR;
    const y = cy + Math.sin(angle) * circleR;
    starPoints += `${x},${y} `;
  }
  // Connect every other point for pentagram
  const pts = starPoints.trim().split(' ');
  for (let i = 0; i < numPoints; i++) {
    const p1 = pts[i].split(',');
    const p2 = pts[(i + 2) % numPoints].split(',');
    shapes += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"
      stroke="${colors.accent}" stroke-width="1.5" opacity="0.4" />`;
  }

  // Central crystal/shard
  const shardW = 20 + rand() * 15;
  const shardH = 40 + rand() * 25;
  shapes += `<polygon points="${cx},${cy - shardH} ${cx + shardW},${cy} ${cx},${cy + shardH} ${cx - shardW},${cy}"
    fill="url(#bodyGrad)" opacity="0.8" filter="url(#glow)" />`;

  // Ancient runes around circle
  const runes = ['\u2721', '\u2726', '\u2727', '\u2729', '\u272A', '\u2736'];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const rx = cx + Math.cos(angle) * (circleR + 30);
    const ry = cy + Math.sin(angle) * (circleR + 30);
    shapes += `<text x="${rx}" y="${ry}" fill="${colors.accent}" opacity="0.4"
      font-size="16" text-anchor="middle" dominant-baseline="central">${runes[i % runes.length]}</text>`;
  }

  // Mystical particles
  for (let i = 0; i < 15; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * circleR * 1.5;
    const px = cx + Math.cos(angle) * dist;
    const py = cy + Math.sin(angle) * dist;
    const pSize = 1 + rand() * 3;
    shapes += `<circle cx="${px}" cy="${py}" r="${pSize}" fill="${colors.accent}" opacity="${0.2 + rand() * 0.4}" />`;
  }

  return shapes;
}

function generateParticles(rand, colors, w, h, count = 30) {
  let shapes = '';
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const size = 1 + rand() * 3;
    const opacity = 0.1 + rand() * 0.4;
    shapes += `<circle cx="${x}" cy="${y}" r="${size}" fill="${colors.accent}" opacity="${opacity}" />`;
  }
  return shapes;
}

function generateCardSVG(card) {
  const colors = getColors(card);
  const glow = RARITY_GLOW[card.rarity] || RARITY_GLOW.common;
  const rand = seededRandom(card.id + card.name);
  const w = WIDTH;
  const h = HEIGHT;

  let shapes = '';
  const type = card.type;

  if (type === 'creature') {
    shapes = generateCreatureShapes(rand, colors, w, h);
  } else if (type === 'spell') {
    shapes = generateSpellShapes(rand, colors, w, h);
  } else if (type === 'trap') {
    shapes = generateTrapShapes(rand, colors, w, h);
  } else if (type === 'equipment') {
    shapes = generateEquipmentShapes(rand, colors, w, h);
  } else if (type === 'ritual') {
    shapes = generateRitualShapes(rand, colors, w, h);
  }

  const particles = generateParticles(rand, colors, w, h);

  // Background gradient angle
  const bgAngle = Math.floor(rand() * 360);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <!-- Main background gradient -->
    <linearGradient id="bgGrad" gradientTransform="rotate(${bgAngle})">
      <stop offset="0%" stop-color="${colors.bg}" />
      <stop offset="50%" stop-color="${mixColor(colors.bg, colors.secondary, 0.3)}" />
      <stop offset="100%" stop-color="${colors.bg}" />
    </linearGradient>

    <!-- Body gradient -->
    <radialGradient id="bodyGrad" cx="50%" cy="40%">
      <stop offset="0%" stop-color="${colors.accent}" stop-opacity="0.8" />
      <stop offset="50%" stop-color="${colors.primary}" stop-opacity="0.6" />
      <stop offset="100%" stop-color="${colors.secondary}" stop-opacity="0.3" />
    </radialGradient>

    <!-- Glow filter -->
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- Vignette -->
    <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="transparent" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.6)" />
    </radialGradient>

    <!-- Rarity glow overlay -->
    <radialGradient id="rarityGlow" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="${glow.color}" stop-opacity="${glow.intensity}" />
      <stop offset="100%" stop-color="${glow.color}" stop-opacity="0" />
    </radialGradient>

    <!-- Noise texture -->
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
  </defs>

  <!-- Background -->
  <rect width="${w}" height="${h}" fill="url(#bgGrad)" />

  <!-- Subtle noise texture -->
  <rect width="${w}" height="${h}" filter="url(#noise)" opacity="0.04" />

  <!-- Rarity glow -->
  <rect width="${w}" height="${h}" fill="url(#rarityGlow)" />

  <!-- Main shapes -->
  <g>
    ${shapes}
  </g>

  <!-- Ambient particles -->
  ${particles}

  <!-- Vignette -->
  <rect width="${w}" height="${h}" fill="url(#vignette)" />
</svg>`;

  return svg;
}

// Mix two hex colors
function mixColor(c1, c2, ratio) {
  const parse = (c) => {
    const hex = c.replace('#', '');
    return [
      parseInt(hex.substring(0, 2), 16),
      parseInt(hex.substring(2, 4), 16),
      parseInt(hex.substring(4, 6), 16)
    ];
  };
  try {
    const [r1, g1, b1] = parse(c1);
    const [r2, g2, b2] = parse(c2);
    const r = Math.round(r1 + (r2 - r1) * ratio);
    const g = Math.round(g1 + (g2 - g1) * ratio);
    const b = Math.round(b1 + (b2 - b1) * ratio);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  } catch {
    return c1;
  }
}

// ========== AVATAR GENERATOR ==========
function generateAvatarSVG(avatarClass) {
  const AVATAR_COLORS = {
    warrior:     { primary: '#ef4444', secondary: '#7f1d1d', accent: '#fca5a5', bg: '#1c0a0a' },
    mage:        { primary: '#7c3aed', secondary: '#3b0764', accent: '#c4b5fd', bg: '#0f0520' },
    rogue:       { primary: '#6b7280', secondary: '#1f2937', accent: '#d1d5db', bg: '#111827' },
    healer:      { primary: '#22c55e', secondary: '#065f46', accent: '#bbf7d0', bg: '#052e16' },
    knight:      { primary: '#3b82f6', secondary: '#1e3a8a', accent: '#93c5fd', bg: '#0c1929' },
    ranger:      { primary: '#84cc16', secondary: '#365314', accent: '#d9f99d', bg: '#0f1c05' },
    necromancer: { primary: '#a855f7', secondary: '#581c87', accent: '#d8b4fe', bg: '#150a27' },
    druid:       { primary: '#14b8a6', secondary: '#134e4a', accent: '#99f6e4', bg: '#042f2e' }
  };

  const colors = AVATAR_COLORS[avatarClass] || AVATAR_COLORS.warrior;
  const rand = seededRandom(avatarClass);
  const w = 256;
  const h = 256;
  const cx = w / 2;
  const cy = h / 2;

  // Head shape
  let classShape = '';
  // Helmet/head based on class
  classShape += `<circle cx="${cx}" cy="${cy - 10}" r="55" fill="url(#avatarBody)" opacity="0.8" />`;
  // Eyes
  classShape += `<circle cx="${cx - 18}" cy="${cy - 20}" r="5" fill="${colors.accent}" opacity="0.9" />`;
  classShape += `<circle cx="${cx + 18}" cy="${cy - 20}" r="5" fill="${colors.accent}" opacity="0.9" />`;
  // Class-specific feature
  if (avatarClass === 'warrior' || avatarClass === 'knight') {
    // Helmet
    classShape += `<path d="M${cx - 45},${cy - 10} Q${cx},${cy - 80} ${cx + 45},${cy - 10}"
      fill="${colors.primary}" opacity="0.6" />`;
  } else if (avatarClass === 'mage' || avatarClass === 'necromancer') {
    // Hat/hood
    classShape += `<path d="M${cx - 50},${cy - 10} L${cx},${cy - 90} L${cx + 50},${cy - 10}"
      fill="${colors.secondary}" opacity="0.7" />`;
    classShape += `<circle cx="${cx}" cy="${cy - 75}" r="8" fill="${colors.accent}" opacity="0.7" filter="url(#glow)" />`;
  } else if (avatarClass === 'rogue') {
    // Hood
    classShape += `<ellipse cx="${cx}" cy="${cy - 30}" rx="50" ry="40" fill="${colors.secondary}" opacity="0.6" />`;
  } else if (avatarClass === 'healer' || avatarClass === 'druid') {
    // Halo/wreath
    classShape += `<circle cx="${cx}" cy="${cy - 40}" r="35" fill="none"
      stroke="${colors.accent}" stroke-width="3" opacity="0.5" />`;
  } else if (avatarClass === 'ranger') {
    // Hood with feather
    classShape += `<ellipse cx="${cx}" cy="${cy - 30}" rx="48" ry="38" fill="${colors.secondary}" opacity="0.5" />`;
    classShape += `<path d="M${cx + 35},${cy - 50} Q${cx + 50},${cy - 80} ${cx + 40},${cy - 90}"
      stroke="${colors.accent}" stroke-width="2" fill="none" opacity="0.7" />`;
  }
  // Shoulders/body hint at bottom
  classShape += `<ellipse cx="${cx}" cy="${cy + 65}" rx="65" ry="35" fill="${colors.primary}" opacity="0.4" />`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="avatarBg" cx="50%" cy="40%">
      <stop offset="0%" stop-color="${colors.secondary}" />
      <stop offset="100%" stop-color="${colors.bg}" />
    </radialGradient>
    <radialGradient id="avatarBody" cx="50%" cy="40%">
      <stop offset="0%" stop-color="${colors.accent}" stop-opacity="0.6" />
      <stop offset="100%" stop-color="${colors.primary}" stop-opacity="0.4" />
    </radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <radialGradient id="vignetteA" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="transparent" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.5)" />
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#avatarBg)" />
  <rect width="${w}" height="${h}" rx="12" fill="url(#avatarBg)" />
  ${classShape}
  <rect width="${w}" height="${h}" fill="url(#vignetteA)" />
</svg>`;

  return svg;
}

// ========== CARD DATA (inline to avoid ESM import issues) ==========
const createCreature = (id, name, rarity, cost, attack, health, ability, abilityText, flavor) => ({
  id, name, type: 'creature', rarity, cost, attack, health, ability, abilityText,
  art: `/assets/cards/creatures/${id}.png`, flavor
});
const createSpell = (id, name, rarity, cost, ability, abilityText, flavor) => ({
  id, name, type: 'spell', rarity, cost, attack: 0, health: 0, ability, abilityText,
  art: `/assets/cards/spells/${id}.png`, flavor
});
const createTrap = (id, name, rarity, cost, ability, abilityText, flavor) => ({
  id, name, type: 'trap', rarity, cost, attack: 0, health: 0, ability, abilityText,
  art: `/assets/cards/traps/${id}.png`, flavor
});
const createEquipment = (id, name, rarity, cost, attack, health, ability, abilityText, flavor) => ({
  id, name, type: 'equipment', rarity, cost, attack, health, ability, abilityText,
  art: `/assets/cards/equipment/${id}.png`, flavor
});
const createMythical = (id, name, cost, attack, health, ability, abilityText, flavor) => ({
  id, name, type: 'creature', rarity: 'mythical', cost, attack, health, ability, abilityText,
  art: `/assets/cards/mythical/${id}.png`, flavor
});
const createRitual = (id, name, flavor) => ({
  id, name, type: 'ritual', rarity: 'ritual', cost: 0, attack: 0, health: 0,
  ability: 'ritual_piece', abilityText: 'Collect all 5 Ritual pieces to win instantly!',
  art: `/assets/cards/ritual/${id}.png`, flavor
});

// All cards
const ALL_CARDS = [
  // Common Creatures (30)
  createCreature('c001', 'Forest Sprite', 'common', 1, 15, 20, null, '', 'A tiny guardian of the woods.'),
  createCreature('c002', 'Cave Bat', 'common', 1, 18, 15, 'flying', 'Flying', 'Lurks in the darkest caverns.'),
  createCreature('c003', 'Goblin Scout', 'common', 1, 20, 18, null, '', 'Always first to spot trouble.'),
  createCreature('c004', 'River Otter', 'common', 1, 15, 25, null, '', 'Playful but surprisingly fierce.'),
  createCreature('c005', 'Ember Fox', 'common', 1, 22, 15, null, '', 'Its tail glows with inner fire.'),
  createCreature('c006', 'Stone Golem Jr', 'common', 2, 18, 35, 'taunt', 'Taunt', 'A smaller but sturdy defender.'),
  createCreature('c007', 'Poison Toad', 'common', 1, 15, 20, 'poison', 'Poison', 'Touch at your own risk.'),
  createCreature('c008', 'Wild Boar', 'common', 2, 28, 25, 'charge', 'Charge', 'Charges without thinking twice.'),
  createCreature('c009', 'Mushroom Soldier', 'common', 1, 16, 22, null, '', 'Sprouts from battlefields.'),
  createCreature('c010', 'Skeleton Warrior', 'common', 2, 25, 20, null, '', 'Risen to fight once more.'),
  createCreature('c011', 'Frost Wisp', 'common', 1, 18, 18, 'freeze', 'Freeze', 'Cold to the touch.'),
  createCreature('c012', 'Sand Scarab', 'common', 1, 20, 20, null, '', 'Scuttles across dunes.'),
  createCreature('c013', 'Vine Creeper', 'common', 2, 22, 30, null, '', 'Entangles the unwary.'),
  createCreature('c014', 'Spark Elemental', 'common', 1, 25, 15, null, '', 'Pure electrical energy.'),
  createCreature('c015', 'Rock Crab', 'common', 2, 15, 40, 'armor', 'Armor', 'Nearly impenetrable shell.'),
  createCreature('c016', 'Shadow Cat', 'common', 1, 20, 18, 'stealth', 'Stealth', 'Hunts from the shadows.'),
  createCreature('c017', 'Flame Imp', 'common', 2, 28, 18, 'burn', 'Burn', 'Hot-headed troublemaker.'),
  createCreature('c018', 'Water Sprite', 'common', 1, 15, 22, null, '', 'Dances on pond surfaces.'),
  createCreature('c019', 'Thornling', 'common', 2, 20, 28, 'thorns', 'Thorns', 'A walking patch of brambles.'),
  createCreature('c020', 'Dust Devil', 'common', 1, 22, 16, null, '', 'Whirls through desert winds.'),
  createCreature('c021', 'Iron Beetle', 'common', 2, 18, 32, null, '', 'Metallic exoskeleton.'),
  createCreature('c022', 'Zombie Rat', 'common', 1, 18, 18, null, '', 'Undead and unafraid.'),
  createCreature('c023', 'Pixie', 'common', 1, 15, 15, 'flying', 'Flying', 'Mischievous forest spirit.'),
  createCreature('c024', 'Clay Soldier', 'common', 2, 22, 28, null, '', 'Molded for battle.'),
  createCreature('c025', 'Swamp Frog', 'common', 1, 16, 24, null, '', 'Croaks ominously.'),
  createCreature('c026', 'Fire Ant', 'common', 1, 20, 15, 'burn', 'Burn', 'Burns anything it touches.'),
  createCreature('c027', 'Ghost Wisp', 'common', 2, 24, 20, 'phase', 'Phase', 'Immune to physical harm.'),
  createCreature('c028', 'Jungle Spider', 'common', 1, 22, 18, null, '', 'Weaves deadly webs.'),
  createCreature('c029', 'Mountain Goat', 'common', 2, 26, 26, null, '', 'Sure-footed fighter.'),
  createCreature('c030', 'Crystal Shard', 'common', 1, 18, 20, null, '', 'A living fragment of magic.'),
  // Uncommon Creatures (30)
  createCreature('c031', 'Wolf Pack Leader', 'uncommon', 2, 35, 30, 'charge', 'Charge', 'Leads the hunt.'),
  createCreature('c032', 'Armored Knight', 'uncommon', 3, 32, 50, 'taunt', 'Taunt', 'Sworn to protect.'),
  createCreature('c033', 'Wind Hawk', 'uncommon', 2, 40, 25, 'flying', 'Flying', 'Strikes from above.'),
  createCreature('c034', 'Lava Hound', 'uncommon', 3, 38, 45, 'burn', 'Burn', 'Born from molten rock.'),
  createCreature('c035', 'Ice Elemental', 'uncommon', 3, 35, 40, 'freeze', 'Freeze', 'Chills to the bone.'),
  createCreature('c036', 'Vampire Bat', 'uncommon', 2, 32, 28, 'lifesteal', 'Lifesteal', 'Drains life essence.'),
  createCreature('c037', 'Earth Guardian', 'uncommon', 3, 30, 55, 'armor', 'Armor', 'Protector of the land.'),
  createCreature('c038', 'Shadow Assassin', 'uncommon', 3, 45, 30, 'stealth', 'Stealth', 'Death from darkness.'),
  createCreature('c039', 'Thunder Wolf', 'uncommon', 3, 42, 35, null, '', 'Howls with lightning.'),
  createCreature('c040', 'Poison Serpent', 'uncommon', 2, 35, 32, 'poison', 'Poison', 'Venomous and deadly.'),
  createCreature('c041', 'Forest Troll', 'uncommon', 3, 38, 48, 'regenerate', 'Regenerate', 'Heals rapidly.'),
  createCreature('c042', 'Storm Crow', 'uncommon', 2, 38, 28, 'flying', 'Flying', 'Herald of tempests.'),
  createCreature('c043', 'Magma Golem', 'uncommon', 3, 40, 42, 'burn', 'Burn', 'Living lava.'),
  createCreature('c044', 'Frost Giant Jr', 'uncommon', 3, 36, 50, 'freeze', 'Freeze', 'Young but powerful.'),
  createCreature('c045', 'Dark Cultist', 'uncommon', 2, 35, 35, null, '', 'Worships the void.'),
  createCreature('c046', 'Holy Paladin', 'uncommon', 3, 32, 45, 'divine_shield', 'Divine Shield', 'Protected by light.'),
  createCreature('c047', 'Venomous Hydra', 'uncommon', 3, 44, 38, 'poison', 'Poison', 'Two heads, twice the venom.'),
  createCreature('c048', 'Spirit Bear', 'uncommon', 3, 40, 45, null, '', 'Guardian of ancient forests.'),
  createCreature('c049', 'Fire Dancer', 'uncommon', 2, 38, 30, 'burn', 'Burn', 'Dances with flames.'),
  createCreature('c050', 'Stone Sentinel', 'uncommon', 3, 30, 60, 'taunt', 'Taunt', 'Immovable guardian.'),
  createCreature('c051', 'Plague Rat', 'uncommon', 2, 34, 32, 'poison', 'Poison', 'Carrier of disease.'),
  createCreature('c052', 'Lightning Sprite', 'uncommon', 2, 42, 26, null, '', 'Pure electric fury.'),
  createCreature('c053', 'Bone Warrior', 'uncommon', 3, 40, 40, null, '', 'Ancient undead soldier.'),
  createCreature('c054', 'Sea Serpent', 'uncommon', 3, 45, 38, null, '', 'Terror of the depths.'),
  createCreature('c055', 'Wraith', 'uncommon', 3, 42, 35, 'phase', 'Phase', 'Between worlds.'),
  createCreature('c056', 'Dire Wolf', 'uncommon', 2, 38, 35, null, '', 'Larger and fiercer.'),
  createCreature('c057', 'Crystal Guardian', 'uncommon', 3, 35, 48, 'armor', 'Armor', 'Made of pure crystal.'),
  createCreature('c058', 'Harpy', 'uncommon', 2, 36, 30, 'flying', 'Flying', 'Screeches with fury.'),
  createCreature('c059', 'Moss Giant', 'uncommon', 3, 38, 52, 'regenerate', 'Regenerate', 'Covered in healing moss.'),
  createCreature('c060', 'Night Stalker', 'uncommon', 3, 48, 32, 'stealth', 'Stealth', 'Hunts under moonlight.'),
  // Rare Creatures (25)
  createCreature('c061', 'Dragon Whelp', 'rare', 3, 50, 45, 'flying', 'Flying', 'A young dragon full of potential.'),
  createCreature('c062', 'Ancient Treant', 'rare', 4, 45, 70, 'regenerate', 'Regenerate', 'Centuries of wisdom.'),
  createCreature('c063', 'Phoenix Hatchling', 'rare', 4, 55, 40, 'burn', 'Burn', 'Born from ashes.'),
  createCreature('c064', 'Frost Wyrm', 'rare', 4, 52, 55, 'freeze', 'Freeze', 'Ice incarnate.'),
  createCreature('c065', 'Shadow Dragon', 'rare', 4, 58, 48, 'stealth', 'Stealth', 'Darkness given form.'),
  createCreature('c066', 'Thunder Titan', 'rare', 4, 55, 60, null, '', 'Storms at his command.'),
  createCreature('c067', 'Vampire Lord', 'rare', 4, 52, 50, 'lifesteal', 'Lifesteal', 'Master of the night.'),
  createCreature('c068', 'Earth Colossus', 'rare', 4, 48, 75, 'taunt', 'Taunt', 'Mountain made flesh.'),
  createCreature('c069', 'Arcane Golem', 'rare', 4, 55, 55, 'phase', 'Phase', 'Infused with magic.'),
  createCreature('c070', 'Hellhound Alpha', 'rare', 3, 52, 45, 'burn', 'Burn', 'Leader of the infernal pack.'),
  createCreature('c071', 'Celestial Angel', 'rare', 4, 50, 55, 'divine_shield', 'Divine Shield', 'Messenger of light.'),
  createCreature('c072', 'Plague Bearer', 'rare', 3, 48, 50, 'poison', 'Poison', 'Spreads corruption.'),
  createCreature('c073', 'War Elephant', 'rare', 4, 55, 65, 'charge', 'Charge', 'Unstoppable force.'),
  createCreature('c074', 'Spectral Knight', 'rare', 4, 52, 52, 'phase', 'Phase', 'Ghost of a fallen warrior.'),
  createCreature('c075', 'Inferno Drake', 'rare', 4, 58, 48, 'burn', 'Burn', 'Breathes liquid fire.'),
  createCreature('c076', 'Kraken Spawn', 'rare', 4, 50, 60, null, '', 'Child of the deep.'),
  createCreature('c077', 'Storm Elemental', 'rare', 3, 55, 45, null, '', 'Living thunderstorm.'),
  createCreature('c078', 'Lich', 'rare', 4, 52, 55, null, '', 'Undead sorcerer supreme.'),
  createCreature('c079', 'Manticore', 'rare', 4, 55, 50, 'poison', 'Poison', 'Deadly tail strikes.'),
  createCreature('c080', 'Griffin', 'rare', 4, 52, 52, 'flying', 'Flying', 'Noble beast of legend.'),
  createCreature('c081', 'Chaos Knight', 'rare', 4, 58, 48, 'double_strike', 'Double Strike', 'Attacks with fury.'),
  createCreature('c082', 'Basilisk', 'rare', 3, 50, 50, null, '', 'Deadly gaze.'),
  createCreature('c083', 'Djinn', 'rare', 4, 52, 55, 'flying', 'Flying', 'Grants no wishes.'),
  createCreature('c084', 'Wyvern', 'rare', 4, 55, 50, 'flying', 'Flying', 'Cousin to dragons.'),
  createCreature('c085', 'Demon Hunter', 'rare', 3, 55, 45, 'double_strike', 'Double Strike', 'Slays the wicked.'),
  // Legendary Creatures (13)
  createCreature('c086', 'Elder Dragon', 'legendary', 5, 70, 80, 'flying', 'Flying', 'Ancient beyond measure.'),
  createCreature('c087', 'World Tree Guardian', 'legendary', 5, 60, 90, 'regenerate', 'Regenerate', 'Protects all life.'),
  createCreature('c088', 'Infernal Overlord', 'legendary', 5, 75, 65, 'burn', 'Burn', 'Ruler of the underworld.'),
  createCreature('c089', 'Frost Titan', 'legendary', 5, 65, 80, 'freeze', 'Freeze', 'Winter personified.'),
  createCreature('c090', 'Archangel', 'legendary', 5, 70, 70, 'divine_shield', 'Divine Shield', "Heaven's champion."),
  createCreature('c091', 'Death Knight', 'legendary', 5, 75, 60, 'lifesteal', 'Lifesteal', 'Commander of undeath.'),
  createCreature('c092', 'Primordial Hydra', 'legendary', 5, 55, 85, 'regenerate', 'Regenerate', 'Grows ever stronger.'),
  createCreature('c093', 'Void Stalker', 'legendary', 5, 80, 55, 'stealth', 'Stealth', 'Hunter from beyond.'),
  createCreature('c094', 'Thunder God Avatar', 'legendary', 5, 72, 68, null, '', 'Divine lightning embodied.'),
  createCreature('c095', 'Ancient Sphinx', 'legendary', 5, 65, 75, 'phase', 'Phase', 'Keeper of riddles.'),
  createCreature('c096', 'Behemoth', 'legendary', 5, 60, 90, 'taunt', 'Taunt', 'Largest land creature.'),
  createCreature('c097', 'Soul Reaper', 'legendary', 5, 78, 58, 'lifesteal', 'Lifesteal', 'Harvests the fallen.'),
  createCreature('c098', 'Elemental Lord', 'legendary', 5, 68, 72, 'double_strike', 'Double Strike', 'Master of all elements.'),
  // Mythical Creatures (6)
  createMythical('mythical_chronos', 'Chronos, Time Keeper', 6, 65, 65, 'time_loop', 'Time Loop', 'Time bends to his will.'),
  createMythical('mythical_gaia', 'Gaia, World Mother', 6, 50, 100, 'natures_embrace', "Nature's Embrace", 'Mother of all living things.'),
  createMythical('mythical_void_emperor', 'Void Emperor', 6, 80, 60, 'consume', 'Consume', 'The void hungers eternally.'),
  createMythical('mythical_celestial_phoenix', 'Celestial Phoenix', 6, 70, 70, 'eternal_rebirth', 'Eternal Rebirth', 'Death is but a moment.'),
  createMythical('mythical_storm_sovereign', 'Storm Sovereign', 6, 60, 75, 'thunder_reign', 'Thunder Reign', 'The skies obey her command.'),
  createMythical('mythical_abyss_dragon', 'Abyss Dragon', 6, 85, 80, 'devourer', 'Devourer', 'From the deepest darkness.'),
  // Spells (22)
  createSpell('s001', 'Fireball', 'common', 2, 'damage_30', 'Deal 30 damage.', 'Classic and effective.'),
  createSpell('s002', 'Lightning Bolt', 'common', 1, 'damage_20', 'Deal 20 damage.', 'Swift and deadly.'),
  createSpell('s003', 'Meteor Strike', 'rare', 4, 'damage_60', 'Deal 60 damage.', 'From the heavens.'),
  createSpell('s004', 'Shadow Bolt', 'uncommon', 2, 'damage_35', 'Deal 35 damage.', 'Dark magic unleashed.'),
  createSpell('s005', 'Flame Wave', 'uncommon', 3, 'aoe_20', 'Deal 20 AOE damage.', 'Sweeping destruction.'),
  createSpell('s006', 'Healing Light', 'common', 2, 'heal_30', 'Restore 30 HP.', 'Blessed recovery.'),
  createSpell('s007', 'Mass Heal', 'rare', 4, 'heal_all_20', 'Heal all allies 20 HP.', 'Group restoration.'),
  createSpell('s008', 'Divine Restoration', 'legendary', 5, 'heal_50', 'Restore 50 HP.', 'A miracle of healing.'),
  createSpell('s009', 'Ice Storm', 'rare', 4, 'aoe_25_freeze', 'Deal 25 AOE + freeze.', "Winter's wrath."),
  createSpell('s010', 'Apocalypse', 'legendary', 6, 'destroy_all', 'Destroy ALL creatures.', 'The end of everything.'),
  createSpell('s011', 'Earthquake', 'uncommon', 3, 'aoe_15', 'Deal 15 damage to all.', 'The ground trembles.'),
  createSpell('s012', 'Polymorph', 'rare', 3, 'polymorph', 'Transform into a 1/1.', 'Baa!'),
  createSpell('s013', 'Mind Control', 'legendary', 6, 'mind_control', 'Take an enemy creature.', 'Your will is mine.'),
  createSpell('s014', 'Time Warp', 'legendary', 5, 'extra_turn', 'Take an extra turn.', 'Bend time itself.'),
  createSpell('s015', 'Draw Power', 'common', 1, 'draw_2', 'Draw 2 cards.', 'Knowledge is power.'),
  createSpell('s016', 'Energy Surge', 'uncommon', 0, 'energy_2', 'Gain 2 energy.', 'Pure magical energy.'),
  createSpell('s017', 'Silence', 'common', 1, 'silence', 'Remove all abilities.', 'Shh...'),
  createSpell('s018', 'Blessing', 'uncommon', 2, 'buff_10_10', 'Give +10 ATK and +10 HP.', 'Divine empowerment.'),
  createSpell('s019', 'Curse', 'uncommon', 2, 'debuff_10_10', 'Give -10 ATK and -10 HP.', 'Wicked hex.'),
  createSpell('s020', 'Resurrection', 'rare', 4, 'resurrect', 'Revive a random creature.', 'Rise again!'),
  createSpell('s021', 'Banish', 'rare', 3, 'banish', 'Remove from the game.', 'Gone forever.'),
  createSpell('s022', 'Copy', 'legendary', 4, 'copy', 'Copy any creature.', 'Imitation is flattery.'),
  // Traps (20)
  createTrap('t001', 'Mirror Force', 'rare', 3, 'mirror_force', 'Destroy attacking creature.', 'Your doom.'),
  createTrap('t002', 'Spike Trap', 'common', 1, 'damage_attacker_20', 'Deal 20 to attacker.', 'Watch your step.'),
  createTrap('t003', 'Shield Wall', 'uncommon', 2, 'block_attack', 'Negate one attack.', 'Impenetrable defense.'),
  createTrap('t004', 'Frost Trap', 'common', 1, 'freeze_attacker', 'Freeze the attacker.', 'Frozen in place.'),
  createTrap('t005', 'Thorn Barrier', 'uncommon', 2, 'reflect_damage', 'Reflect 50% damage.', 'Pain for pain.'),
  createTrap('t006', 'Counter Spell', 'rare', 2, 'counter_spell', 'Negate a spell.', 'Magic denied.'),
  createTrap('t007', 'Mind Trap', 'uncommon', 2, 'redirect_spell', 'Redirect a spell.', 'Twisted intentions.'),
  createTrap('t008', 'Mana Drain', 'rare', 3, 'steal_energy', 'Steal 2 energy.', 'Power siphoned.'),
  createTrap('t009', 'Spell Shield', 'common', 1, 'block_spell', 'Block next spell.', 'Magical ward.'),
  createTrap('t010', 'Nullify', 'uncommon', 2, 'remove_buffs', 'Remove all buffs.', 'Back to basics.'),
  createTrap('t011', 'Death Trap', 'legendary', 4, 'destroy_creature', 'Destroy trigger creature.', 'Instant death.'),
  createTrap('t012', 'Explosion', 'rare', 3, 'aoe_trap_25', 'Deal 25 AOE damage.', 'Boom!'),
  createTrap('t013', 'Poison Gas', 'uncommon', 2, 'poison_all', 'Poison all enemies.', 'Toxic fumes.'),
  createTrap('t014', 'Bear Trap', 'common', 1, 'damage_attacker_30', 'Deal 30 to attacker.', 'Snap!'),
  createTrap('t015', 'Curse Trap', 'uncommon', 2, 'curse_attacker', 'Reduce ATK/HP by 15.', 'Hexed!'),
  createTrap('t016', 'Life Drain Trap', 'rare', 3, 'lifedrain_trap', 'Drain 20 HP, heal hero.', 'Your life force.'),
  createTrap('t017', 'Confusion Trap', 'uncommon', 2, 'confuse', 'Attacker attacks allies.', 'Friend or foe?'),
  createTrap('t018', 'Capture Trap', 'legendary', 4, 'capture', 'Take the attacker.', "Now you're mine."),
  createTrap('t019', 'Burn Trap', 'common', 1, 'burn_attacker', 'Set attacker on fire.', 'Feel the heat.'),
  createTrap('t020', 'Delay Trap', 'common', 1, 'skip_turn', 'Skip attacker turn.', 'Time stops for you.'),
  // Equipment (10)
  createEquipment('e001', 'Flame Sword', 'rare', 3, 15, 0, 'burn_attack', '+15 ATK, Burn.', 'Forged in dragon fire.'),
  createEquipment('e002', 'Thunder Hammer', 'rare', 3, 20, 0, 'stun_attack', '+20 ATK, Stun.', 'Lightning strikes twice.'),
  createEquipment('e003', 'Void Blade', 'legendary', 4, 25, 0, 'lifesteal_attack', '+25 ATK, Lifesteal.', 'Drains life essence.'),
  createEquipment('e004', 'Frost Axe', 'uncommon', 2, 12, 0, 'freeze_attack', '+12 ATK, Freeze.', 'Chilling strikes.'),
  createEquipment('e005', 'Poison Dagger', 'uncommon', 2, 10, 0, 'poison_attack', '+10 ATK, Poison.', 'Coated in venom.'),
  createEquipment('e006', 'Iron Shield', 'common', 2, 0, 20, 'block_5', '+20 HP, Block 5.', 'Sturdy protection.'),
  createEquipment('e007', 'Crystal Armor', 'rare', 3, 0, 30, 'spell_resist', '+30 HP, Spell Resist.', 'Magical defense.'),
  createEquipment('e008', 'Shadow Cloak', 'uncommon', 2, 5, 10, 'stealth_equip', '+5/+10, Stealth.', 'Vanish from sight.'),
  createEquipment('e009', 'Angel Wings', 'legendary', 4, 10, 20, 'flying_equip', '+10/+20, Flying.', 'Ascend to the skies.'),
  createEquipment('e010', 'Crown of Thorns', 'rare', 3, 8, 15, 'thorns_equip', '+8/+15, Thorns.', 'Pain is power.'),
  // Ritual (5)
  createRitual('ritual_shard_creation', 'Shard of Creation', 'The spark that began existence.'),
  createRitual('ritual_shard_power', 'Shard of Power', 'Raw energy crystallized.'),
  createRitual('ritual_shard_knowledge', 'Shard of Knowledge', 'All wisdom contained within.'),
  createRitual('ritual_shard_spirit', 'Shard of Spirit', 'The essence of life itself.'),
  createRitual('ritual_ancestral_awakening', 'Ancestral Awakening', 'The final piece. Victory awaits.')
];

// Map equipment abilities to colors
const EQUIP_ABILITY_MAP = {
  burn_attack: 'burn',
  stun_attack: 'charge',
  lifesteal_attack: 'lifesteal',
  freeze_attack: 'freeze',
  poison_attack: 'poison',
  block_5: 'armor',
  spell_resist: 'phase',
  stealth_equip: 'stealth',
  flying_equip: 'flying',
  thorns_equip: 'thorns'
};

// Map spell/trap abilities to colors
const SPELL_ABILITY_MAP = {
  damage_20: 'burn', damage_30: 'burn', damage_35: 'stealth', damage_60: 'burn',
  aoe_15: 'charge', aoe_20: 'burn', aoe_25_freeze: 'freeze',
  heal_30: 'regenerate', heal_all_20: 'regenerate', heal_50: 'divine_shield',
  destroy_all: 'vampiric', polymorph: 'phase', mind_control: 'stealth',
  extra_turn: 'time_loop', draw_2: 'flying', energy_2: 'charge',
  silence: 'armor', buff_10_10: 'divine_shield', debuff_10_10: 'poison',
  resurrect: 'regenerate', banish: 'phase', copy: 'phase',
  mirror_force: 'burn', damage_attacker_20: 'burn', damage_attacker_30: 'burn',
  block_attack: 'armor', freeze_attacker: 'freeze', reflect_damage: 'thorns',
  counter_spell: 'phase', redirect_spell: 'stealth', steal_energy: 'vampiric',
  block_spell: 'divine_shield', remove_buffs: 'armor',
  destroy_creature: 'vampiric', aoe_trap_25: 'burn', poison_all: 'poison',
  curse_attacker: 'poison', lifedrain_trap: 'lifesteal', confuse: 'phase',
  capture: 'stealth', burn_attacker: 'burn', skip_turn: 'freeze',
  ritual_piece: 'default'
};

// ========== MAIN ==========
async function main() {
  console.log('=== Gav\'s World Card Art Generator ===\n');

  // Ensure directories exist
  const dirs = [
    'cards/creatures', 'cards/spells', 'cards/traps',
    'cards/equipment', 'cards/mythical', 'cards/ritual',
    'avatars', 'dragon', 'backgrounds', 'ui'
  ];
  for (const dir of dirs) {
    const fullPath = path.join(OUTPUT_DIR, dir);
    fs.mkdirSync(fullPath, { recursive: true });
  }

  // Generate card art
  let generated = 0;
  let failed = 0;
  const total = ALL_CARDS.length;

  console.log(`Generating ${total} card art images...\n`);

  for (const card of ALL_CARDS) {
    try {
      // Map equipment/spell/trap abilities for better colors
      let colorCard = { ...card };
      if (card.type === 'equipment' && EQUIP_ABILITY_MAP[card.ability]) {
        colorCard = { ...card, ability: EQUIP_ABILITY_MAP[card.ability] };
      } else if ((card.type === 'spell' || card.type === 'trap') && SPELL_ABILITY_MAP[card.ability]) {
        colorCard = { ...card, ability: SPELL_ABILITY_MAP[card.ability] };
      }

      const svg = generateCardSVG(colorCard);
      const svgBuffer = Buffer.from(svg);

      // Determine output path
      let subDir;
      if (card.rarity === 'mythical') {
        subDir = 'mythical';
      } else if (card.type === 'creature') {
        subDir = 'creatures';
      } else {
        subDir = card.type === 'spell' ? 'spells' :
                 card.type === 'trap' ? 'traps' :
                 card.type === 'equipment' ? 'equipment' :
                 card.type === 'ritual' ? 'ritual' : 'creatures';
      }

      const outputPath = path.join(OUTPUT_DIR, 'cards', subDir, `${card.id}.png`);

      await sharp(svgBuffer)
        .resize(WIDTH, HEIGHT)
        .png({ quality: 90 })
        .toFile(outputPath);

      generated++;
      if (generated % 20 === 0 || generated === total) {
        console.log(`  Cards: ${generated}/${total}`);
      }
    } catch (err) {
      console.error(`  FAILED: ${card.id} (${card.name}) - ${err.message}`);
      failed++;
    }
  }

  console.log(`\nCards complete: ${generated} generated, ${failed} failed\n`);

  // Generate avatars
  console.log('Generating 8 player avatars...');
  const avatarClasses = ['warrior', 'mage', 'rogue', 'healer', 'knight', 'ranger', 'necromancer', 'druid'];
  for (const cls of avatarClasses) {
    try {
      const svg = generateAvatarSVG(cls);
      const svgBuffer = Buffer.from(svg);
      const outputPath = path.join(OUTPUT_DIR, 'avatars', `avatar_${cls}.png`);

      await sharp(svgBuffer)
        .resize(256, 256)
        .png({ quality: 90 })
        .toFile(outputPath);

      console.log(`  Avatar: ${cls}`);
    } catch (err) {
      console.error(`  FAILED avatar: ${cls} - ${err.message}`);
    }
  }

  // Generate dragon companion images
  console.log('\nGenerating 12 dragon companion images...');
  const dragonStages = ['baby', 'young', 'teen', 'adult'];
  const dragonMoods = ['happy', 'neutral', 'sad'];
  const DRAGON_COLORS = {
    baby:  { primary: '#86efac', secondary: '#065f46', accent: '#bbf7d0', bg: '#052e16' },
    young: { primary: '#60a5fa', secondary: '#1e3a8a', accent: '#93c5fd', bg: '#0c1929' },
    teen:  { primary: '#a78bfa', secondary: '#4c1d95', accent: '#c4b5fd', bg: '#1a0a30' },
    adult: { primary: '#ef4444', secondary: '#7f1d1d', accent: '#fbbf24', bg: '#1c0a0a' }
  };

  for (const stage of dragonStages) {
    for (const mood of dragonMoods) {
      try {
        const dc = DRAGON_COLORS[stage];
        const rand = seededRandom(`dragon_${stage}_${mood}`);
        const w = 256, h = 256;
        const cx = w / 2, cy = h / 2;

        let bodySize = stage === 'baby' ? 40 : stage === 'young' ? 55 : stage === 'teen' ? 70 : 85;
        let wingSpan = stage === 'adult' ? 100 : stage === 'teen' ? 70 : stage === 'young' ? 45 : 20;

        let moodEyes = mood === 'happy' ? '&#x5E; &#x5E;' : mood === 'sad' ? 'v v' : 'o o';
        let mouthY = cy + bodySize * 0.2;

        const dragonSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="dbg" cx="50%" cy="50%"><stop offset="0%" stop-color="${dc.secondary}"/><stop offset="100%" stop-color="${dc.bg}"/></radialGradient>
    <radialGradient id="dbody" cx="50%" cy="40%"><stop offset="0%" stop-color="${dc.accent}" stop-opacity="0.7"/><stop offset="100%" stop-color="${dc.primary}" stop-opacity="0.5"/></radialGradient>
    <filter id="dglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#dbg)"/>
  <!-- Wings -->
  <ellipse cx="${cx - wingSpan}" cy="${cy - 20}" rx="${wingSpan * 0.8}" ry="${bodySize * 0.6}" fill="${dc.primary}" opacity="0.3" transform="rotate(-20,${cx - wingSpan},${cy - 20})"/>
  <ellipse cx="${cx + wingSpan}" cy="${cy - 20}" rx="${wingSpan * 0.8}" ry="${bodySize * 0.6}" fill="${dc.primary}" opacity="0.3" transform="rotate(20,${cx + wingSpan},${cy - 20})"/>
  <!-- Body -->
  <ellipse cx="${cx}" cy="${cy}" rx="${bodySize}" ry="${bodySize * 0.8}" fill="url(#dbody)" filter="url(#dglow)"/>
  <!-- Eyes -->
  <circle cx="${cx - 15}" cy="${cy - 10}" r="6" fill="${dc.accent}" opacity="0.9"/>
  <circle cx="${cx + 15}" cy="${cy - 10}" r="6" fill="${dc.accent}" opacity="0.9"/>
  <!-- Mouth based on mood -->
  ${mood === 'happy' ? `<path d="M${cx - 10},${mouthY} Q${cx},${mouthY + 8} ${cx + 10},${mouthY}" fill="none" stroke="${dc.accent}" stroke-width="2" opacity="0.7"/>` :
    mood === 'sad' ? `<path d="M${cx - 10},${mouthY + 5} Q${cx},${mouthY - 3} ${cx + 10},${mouthY + 5}" fill="none" stroke="${dc.accent}" stroke-width="2" opacity="0.7"/>` :
    `<line x1="${cx - 8}" y1="${mouthY}" x2="${cx + 8}" y2="${mouthY}" stroke="${dc.accent}" stroke-width="2" opacity="0.5"/>`}
  <!-- Tail -->
  <path d="M${cx + bodySize * 0.7},${cy + bodySize * 0.5} Q${cx + bodySize * 1.3},${cy + bodySize} ${cx + bodySize * 0.5},${cy + bodySize * 1.1}" fill="none" stroke="${dc.primary}" stroke-width="4" opacity="0.5"/>
</svg>`;

        const svgBuffer = Buffer.from(dragonSvg);
        const outputPath = path.join(OUTPUT_DIR, 'dragon', `dragon_${stage}_${mood}.png`);
        await sharp(svgBuffer).resize(256, 256).png({ quality: 90 }).toFile(outputPath);
        console.log(`  Dragon: ${stage}_${mood}`);
      } catch (err) {
        console.error(`  FAILED dragon: ${stage}_${mood} - ${err.message}`);
      }
    }
  }

  // Generate arena backgrounds
  console.log('\nGenerating 8 arena backgrounds...');
  const arenas = [
    { name: 'forest', colors: ['#052e16', '#065f46', '#22c55e'] },
    { name: 'volcano', colors: ['#1c0a0a', '#7f1d1d', '#ef4444'] },
    { name: 'ice', colors: ['#082030', '#0c4a6e', '#38bdf8'] },
    { name: 'desert', colors: ['#1c1507', '#78350f', '#f59e0b'] },
    { name: 'void', colors: ['#050520', '#312e81', '#6366f1'] },
    { name: 'castle', colors: ['#111827', '#374151', '#9ca3af'] },
    { name: 'swamp', colors: ['#0a1c0a', '#14532d', '#4ade80'] },
    { name: 'sky', colors: ['#0c1929', '#1e40af', '#93c5fd'] }
  ];

  for (const arena of arenas) {
    try {
      const rand = seededRandom(`arena_${arena.name}`);
      const w = 800, h = 600;

      let envShapes = '';
      // Generate environmental shapes
      for (let i = 0; i < 20; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const size = 20 + rand() * 60;
        const opacity = 0.1 + rand() * 0.2;
        envShapes += `<circle cx="${x}" cy="${y}" r="${size}" fill="${arena.colors[2]}" opacity="${opacity}"/>`;
      }

      const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="abg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${arena.colors[0]}"/>
      <stop offset="50%" stop-color="${arena.colors[1]}"/>
      <stop offset="100%" stop-color="${arena.colors[0]}"/>
    </linearGradient>
    <radialGradient id="aglow" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="${arena.colors[2]}" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="${arena.colors[2]}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#abg)"/>
  ${envShapes}
  <rect width="${w}" height="${h}" fill="url(#aglow)"/>
</svg>`;

      const svgBuffer = Buffer.from(bgSvg);
      const outputPath = path.join(OUTPUT_DIR, 'backgrounds', `arena_${arena.name}.png`);
      await sharp(svgBuffer).resize(800, 600).png({ quality: 90 }).toFile(outputPath);
      console.log(`  Arena: ${arena.name}`);
    } catch (err) {
      console.error(`  FAILED arena: ${arena.name} - ${err.message}`);
    }
  }

  console.log('\n=== Generation Complete ===');
  console.log(`Total: ${generated} cards + 8 avatars + 12 dragons + 8 backgrounds`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
