/**
 * Gav's World - QA Check Script
 * Verifies all required files exist and the project is properly set up
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');

const REQUIRED_FILES = {
  // Config files
  'package.json': 'Package configuration',
  'main.js': 'Electron main process',
  'preload.js': 'Electron preload script',
  'vite.config.js': 'Vite configuration',
  'index.html': 'HTML entry point',

  // Source entry
  'src/index.jsx': 'React entry point',
  'src/App.jsx': 'Main React app',
  'src/styles/global.css': 'Global styles',

  // Data files
  'src/data/cards.js': 'Card database (150+ cards)',
  'src/data/enemies.js': 'Enemy configurations',
  'src/data/wheelRewards.js': 'Wheel rewards',

  // Store
  'src/stores/gameStore.js': 'Zustand game store',

  // Game logic
  'src/game/battleEngine.js': 'Battle engine',
  'src/game/energySystem.js': 'Energy system',
  'src/game/cardEffects.js': 'Card effects',
  'src/game/dragonEvents.js': 'Dragon events',

  // UI Components
  'src/components/ui/TitleBar.jsx': 'Title bar component',
  'src/components/ui/TitleBar.css': 'Title bar styles',
  'src/components/ui/Button.jsx': 'Button component',
  'src/components/ui/Button.css': 'Button styles',
  'src/components/ui/Modal.jsx': 'Modal component',
  'src/components/ui/Modal.css': 'Modal styles',
  'src/components/cards/GameCard.jsx': 'Game card component',
  'src/components/cards/GameCard.css': 'Game card styles',
  'src/components/cards/CardSlot.jsx': 'Card slot component',
  'src/components/cards/CardSlot.css': 'Card slot styles',

  // Screens
  'src/screens/HubScreen.jsx': 'Hub screen',
  'src/screens/HubScreen.css': 'Hub screen styles',
  'src/screens/BattleScreen.jsx': 'Battle screen',
  'src/screens/BattleScreen.css': 'Battle screen styles',
  'src/screens/DeckScreen.jsx': 'Deck builder',
  'src/screens/DeckScreen.css': 'Deck builder styles',
  'src/screens/CollectionScreen.jsx': 'Collection viewer',
  'src/screens/CollectionScreen.css': 'Collection styles',
  'src/screens/DragonScreen.jsx': 'Dragon companion',
  'src/screens/DragonScreen.css': 'Dragon styles',
  'src/screens/ShopScreen.jsx': 'Shop screen',
  'src/screens/ShopScreen.css': 'Shop styles',
  'src/screens/ArenaSelectScreen.jsx': 'Arena selection',
  'src/screens/ArenaSelectScreen.css': 'Arena styles',
  'src/screens/DailyWheelScreen.jsx': 'Daily wheel',
  'src/screens/DailyWheelScreen.css': 'Wheel styles',

  // Scripts
  'scripts/generatePlaceholders.cjs': 'Placeholder generator'
};

const REQUIRED_ASSETS = [
  'src/assets/cards/creatures',
  'src/assets/cards/spells',
  'src/assets/cards/traps',
  'src/assets/cards/equipment',
  'src/assets/cards/mythical',
  'src/assets/cards/ritual',
  'src/assets/frames',
  'src/assets/dragon',
  'src/assets/ui',
  'src/assets/backgrounds'
];

const REQUIRED_PACKAGES = [
  'electron',
  'react',
  'react-dom',
  'react-router-dom',
  'zustand',
  'framer-motion',
  'canvas'
];

let errors = 0;
let warnings = 0;

function log(type, message) {
  const icons = {
    pass: '\x1b[32m✓\x1b[0m',
    fail: '\x1b[31m✗\x1b[0m',
    warn: '\x1b[33m⚠\x1b[0m',
    info: '\x1b[36mℹ\x1b[0m'
  };
  console.log(`  ${icons[type]} ${message}`);
}

function checkFiles() {
  console.log('\n📁 Checking required files...\n');

  for (const [file, description] of Object.entries(REQUIRED_FILES)) {
    const filepath = path.join(PROJECT_ROOT, file);
    if (fs.existsSync(filepath)) {
      log('pass', `${file}`);
    } else {
      log('fail', `${file} - ${description} MISSING`);
      errors++;
    }
  }
}

function checkAssetFolders() {
  console.log('\n🎨 Checking asset folders...\n');

  for (const folder of REQUIRED_ASSETS) {
    const folderPath = path.join(PROJECT_ROOT, folder);
    if (fs.existsSync(folderPath)) {
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.png'));
      if (files.length > 0) {
        log('pass', `${folder} (${files.length} files)`);
      } else {
        log('warn', `${folder} - empty (run npm run generate-placeholders)`);
        warnings++;
      }
    } else {
      log('fail', `${folder} - folder MISSING`);
      errors++;
    }
  }
}

function checkPackages() {
  console.log('\n📦 Checking npm packages...\n');

  const packageJson = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf-8'));
  const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };

  for (const pkg of REQUIRED_PACKAGES) {
    if (allDeps[pkg]) {
      log('pass', `${pkg}@${allDeps[pkg]}`);
    } else {
      log('fail', `${pkg} - NOT INSTALLED`);
      errors++;
    }
  }
}

function checkScripts() {
  console.log('\n⚙️  Checking npm scripts...\n');

  const packageJson = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf-8'));
  const requiredScripts = ['dev', 'build', 'generate-placeholders'];

  for (const script of requiredScripts) {
    if (packageJson.scripts && packageJson.scripts[script]) {
      log('pass', `npm run ${script}`);
    } else {
      log('fail', `npm run ${script} - NOT DEFINED`);
      errors++;
    }
  }
}

function countAssets() {
  console.log('\n📊 Asset summary...\n');

  let totalAssets = 0;
  const assetCounts = {};

  for (const folder of REQUIRED_ASSETS) {
    const folderPath = path.join(PROJECT_ROOT, folder);
    if (fs.existsSync(folderPath)) {
      const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.png'));
      assetCounts[folder.replace('src/assets/', '')] = files.length;
      totalAssets += files.length;
    }
  }

  for (const [folder, count] of Object.entries(assetCounts)) {
    log('info', `${folder}: ${count} images`);
  }

  console.log(`\n  Total assets: ${totalAssets}`);
  return totalAssets;
}

function run() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║        GAV\'S WORLD - QA CHECK                  ║');
  console.log('╚════════════════════════════════════════════════╝');

  checkFiles();
  checkAssetFolders();
  checkPackages();
  checkScripts();
  const assetCount = countAssets();

  console.log('\n════════════════════════════════════════════════\n');

  if (errors > 0) {
    console.log(`\x1b[31m✗ QA CHECK FAILED\x1b[0m`);
    console.log(`  ${errors} error(s), ${warnings} warning(s)\n`);
    process.exit(1);
  } else if (warnings > 0) {
    console.log(`\x1b[33m⚠ QA CHECK PASSED WITH WARNINGS\x1b[0m`);
    console.log(`  ${warnings} warning(s)`);
    console.log(`  Run \x1b[36mnpm run generate-placeholders\x1b[0m to create assets\n`);
    process.exit(0);
  } else {
    console.log(`\x1b[32m✓ QA CHECK PASSED\x1b[0m`);
    console.log(`  All ${Object.keys(REQUIRED_FILES).length} files present`);
    console.log(`  ${assetCount} placeholder assets ready`);
    console.log(`\n  Run \x1b[36mnpm run dev\x1b[0m to start the game!\n`);
    process.exit(0);
  }
}

run();
