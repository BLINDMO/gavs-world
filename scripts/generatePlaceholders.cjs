/**
 * Gav's World - Placeholder Asset Generator
 * Creates colored rectangle placeholders for all game assets
 * so the game is fully testable without AI-generated images.
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '../src/assets');

// Asset configurations
const CONFIGS = {
  creatures: {
    width: 512,
    height: 768,
    color: '#1a1a2e',
    count: 98,
    prefix: 'c',
    folder: 'cards/creatures',
    borderColors: {
      common: '#9ca3af',
      uncommon: '#22c55e',
      rare: '#3b82f6',
      legendary: '#f59e0b'
    }
  },
  spells: {
    width: 512,
    height: 768,
    color: '#2e1a1a',
    count: 22,
    prefix: 's',
    folder: 'cards/spells',
    borderColor: '#ef4444'
  },
  traps: {
    width: 512,
    height: 768,
    color: '#1a2e1a',
    count: 20,
    prefix: 't',
    folder: 'cards/traps',
    borderColor: '#22c55e'
  },
  equipment: {
    width: 512,
    height: 768,
    color: '#2e2e1a',
    count: 10,
    prefix: 'e',
    folder: 'cards/equipment',
    borderColor: '#f59e0b'
  },
  mythical: {
    width: 512,
    height: 768,
    color: '#2e1a2e',
    names: ['mythical_chronos', 'mythical_gaia', 'mythical_void_emperor', 'mythical_celestial_phoenix', 'mythical_storm_sovereign', 'mythical_abyss_dragon'],
    folder: 'cards/mythical',
    borderColor: '#a855f7'
  },
  ritual: {
    width: 512,
    height: 768,
    color: '#2e0a0a',
    names: ['ritual_shard_creation', 'ritual_shard_power', 'ritual_shard_knowledge', 'ritual_shard_spirit', 'ritual_ancestral_awakening'],
    folder: 'cards/ritual',
    borderColor: '#991b1b'
  },
  frames: {
    width: 512,
    height: 768,
    color: '#3a3a5a',
    names: ['common', 'uncommon', 'rare', 'legendary', 'mythical', 'ritual'],
    folder: 'frames'
  },
  dragon: {
    width: 256,
    height: 256,
    color: '#7c3aed',
    stages: ['baby', 'young', 'teen', 'adult'],
    moods: ['happy', 'neutral', 'sad'],
    folder: 'dragon'
  },
  ui: {
    width: 64,
    height: 64,
    color: '#2a2a2a',
    names: [
      'attack', 'health', 'energy', 'coins', 'cards', 'deck',
      'battle', 'shop', 'wheel', 'dragon', 'settings', 'close',
      'minimize', 'maximize', 'back', 'next',
      'rarity_common', 'rarity_uncommon', 'rarity_rare',
      'rarity_legendary', 'rarity_mythical',
      'enemy_dummy', 'enemy_forest', 'enemy_fire', 'enemy_shadow',
      'enemy_storm', 'enemy_dragon', 'enemy_void'
    ],
    folder: 'ui'
  },
  backgrounds: {
    width: 1920,
    height: 1080,
    color: '#0a0a0f',
    names: ['default', 'forest', 'fire', 'ice', 'shadow', 'storm', 'cosmic', 'hub'],
    folder: 'backgrounds'
  }
};

const RARITY_COLORS = {
  common: '#9ca3af',
  uncommon: '#22c55e',
  rare: '#3b82f6',
  legendary: '#f59e0b',
  mythical: '#a855f7',
  ritual: '#991b1b'
};

function createPlaceholder(name, width, height, bgColor, borderColor = '#ffee00', type = 'card') {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, bgColor);
  gradient.addColorStop(1, darkenColor(bgColor, 20));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Border
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(4, width / 80);
  ctx.strokeRect(8, 8, width - 16, height - 16);

  // Inner glow effect
  ctx.strokeStyle = `${borderColor}40`;
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, width - 32, height - 32);

  // Type label at top
  ctx.fillStyle = '#ffffff80';
  ctx.font = `bold ${Math.floor(width / 12)}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(type.toUpperCase(), width / 2, 24);

  // Main name text
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.floor(width / 10)}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Word wrap for long names
  const displayName = name.replace(/_/g, ' ').replace(/\d+/g, '').trim().toUpperCase() || 'PLACEHOLDER';
  const words = displayName.split(' ');
  const lineHeight = Math.floor(width / 8);
  let y = height / 2 - (words.length > 2 ? lineHeight : 0);

  words.forEach((word, i) => {
    if (i < 3) { // Max 3 lines
      ctx.fillText(word, width / 2, y + (i * lineHeight));
    }
  });

  // [PLACEHOLDER] label at bottom
  ctx.font = `${Math.floor(width / 16)}px Arial`;
  ctx.fillStyle = borderColor;
  ctx.fillText('[PLACEHOLDER]', width / 2, height - 40);

  return canvas.toBuffer('image/png');
}

function darkenColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
  const B = Math.max(0, (num & 0x0000FF) - amt);
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function generate() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║    GAV\'S WORLD - PLACEHOLDER ASSET GENERATOR   ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  let total = 0;

  // Numbered cards (creatures, spells, traps, equipment)
  for (const type of ['creatures', 'spells', 'traps', 'equipment']) {
    const cfg = CONFIGS[type];
    const folder = path.join(ASSETS_DIR, cfg.folder);
    ensureDir(folder);

    for (let i = 1; i <= cfg.count; i++) {
      const num = String(i).padStart(3, '0');
      const id = `${cfg.prefix}${num}`;
      const filename = `${id}.png`;
      const filepath = path.join(folder, filename);

      // Determine rarity based on index for creatures
      let borderColor = cfg.borderColor || '#ffee00';
      if (type === 'creatures' && cfg.borderColors) {
        if (i <= 30) borderColor = cfg.borderColors.common;
        else if (i <= 60) borderColor = cfg.borderColors.uncommon;
        else if (i <= 85) borderColor = cfg.borderColors.rare;
        else borderColor = cfg.borderColors.legendary;
      }

      const buffer = createPlaceholder(`${type.slice(0, -1)} ${i}`, cfg.width, cfg.height, cfg.color, borderColor, type.slice(0, -1));
      fs.writeFileSync(filepath, buffer);
      total++;
    }
    console.log(`✓ ${type}: ${cfg.count} files created`);
  }

  // Named cards (mythical, ritual)
  for (const type of ['mythical', 'ritual']) {
    const cfg = CONFIGS[type];
    const folder = path.join(ASSETS_DIR, cfg.folder);
    ensureDir(folder);

    for (const name of cfg.names) {
      const filename = `${name}.png`;
      const filepath = path.join(folder, filename);

      const displayName = name.replace('mythical_', '').replace('ritual_', '');
      const buffer = createPlaceholder(displayName, cfg.width, cfg.height, cfg.color, cfg.borderColor, type);
      fs.writeFileSync(filepath, buffer);
      total++;
    }
    console.log(`✓ ${type}: ${cfg.names.length} files created`);
  }

  // Frames
  const framesCfg = CONFIGS.frames;
  const framesFolder = path.join(ASSETS_DIR, framesCfg.folder);
  ensureDir(framesFolder);

  for (const name of framesCfg.names) {
    const filename = `frame_${name}.png`;
    const filepath = path.join(framesFolder, filename);

    const borderColor = RARITY_COLORS[name] || '#ffee00';
    const buffer = createPlaceholder(`${name} frame`, framesCfg.width, framesCfg.height, framesCfg.color, borderColor, 'frame');
    fs.writeFileSync(filepath, buffer);
    total++;
  }
  console.log(`✓ frames: ${framesCfg.names.length} files created`);

  // Dragon sprites (stage x mood)
  const dragonCfg = CONFIGS.dragon;
  const dragonFolder = path.join(ASSETS_DIR, dragonCfg.folder);
  ensureDir(dragonFolder);

  let dragonCount = 0;
  for (const stage of dragonCfg.stages) {
    for (const mood of dragonCfg.moods) {
      const filename = `dragon_${stage}_${mood}.png`;
      const filepath = path.join(dragonFolder, filename);

      const moodColors = { happy: '#22c55e', neutral: '#f59e0b', sad: '#ef4444' };
      const buffer = createPlaceholder(`${stage} ${mood}`, dragonCfg.width, dragonCfg.height, dragonCfg.color, moodColors[mood], 'dragon');
      fs.writeFileSync(filepath, buffer);
      total++;
      dragonCount++;
    }
  }
  console.log(`✓ dragon: ${dragonCount} files created`);

  // UI icons
  const uiCfg = CONFIGS.ui;
  const uiFolder = path.join(ASSETS_DIR, uiCfg.folder);
  ensureDir(uiFolder);

  for (const name of uiCfg.names) {
    const filename = `icon_${name}.png`;
    const filepath = path.join(uiFolder, filename);

    const buffer = createPlaceholder(name, uiCfg.width, uiCfg.height, uiCfg.color, '#ffee00', 'icon');
    fs.writeFileSync(filepath, buffer);
    total++;
  }

  // Player avatar
  fs.writeFileSync(
    path.join(uiFolder, 'player_avatar.png'),
    createPlaceholder('player', 128, 128, '#1a1a2e', '#3b82f6', 'avatar')
  );
  total++;
  console.log(`✓ ui: ${uiCfg.names.length + 1} files created`);

  // Backgrounds
  const bgCfg = CONFIGS.backgrounds;
  const bgFolder = path.join(ASSETS_DIR, bgCfg.folder);
  ensureDir(bgFolder);

  const bgColors = {
    default: '#0a0a0f',
    forest: '#0a1a0a',
    fire: '#1a0a0a',
    ice: '#0a0a1a',
    shadow: '#0a0a0a',
    storm: '#0a0a1a',
    cosmic: '#0f0a1a',
    hub: '#0a0a0f'
  };

  for (const name of bgCfg.names) {
    const filename = `arena_${name}.png`;
    const filepath = path.join(bgFolder, filename);

    const buffer = createPlaceholder(`${name} arena`, bgCfg.width, bgCfg.height, bgColors[name] || bgCfg.color, '#2a2a3a', 'background');
    fs.writeFileSync(filepath, buffer);
    total++;
  }
  console.log(`✓ backgrounds: ${bgCfg.names.length} files created`);

  console.log('\n╔════════════════════════════════════════════════╗');
  console.log(`║  TOTAL: ${total} placeholder assets generated!    ║`);
  console.log('║  The game is now fully testable!               ║');
  console.log('╚════════════════════════════════════════════════╝\n');
}

generate();
