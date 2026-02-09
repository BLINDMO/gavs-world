// Gav's World - Enemy AI Opponents

export const ENEMIES = {
  training_dummy: {
    id: 'training_dummy',
    name: 'Training Dummy',
    difficulty: 'tutorial',
    hp: 50,
    avatar: '/assets/ui/enemy_dummy.png',
    description: 'A practice opponent for learning the basics.',
    deck: [
      'c001', 'c001', 'c002', 'c002', 'c003', 'c003', 'c004', 'c004', 'c005', 'c005',
      'c006', 'c006', 'c007', 'c007', 'c008', 'c008', 'c009', 'c009', 'c010', 'c010',
      's001', 's001', 's002', 's002', 's006', 's006', 's015', 's015', 's017', 's017',
      't002', 't002', 't004', 't004', 't009', 't009', 'c011', 'c012', 'c013', 'c014'
    ],
    aiLevel: 1,
    rewards: { coins: 25, xp: 10 }
  },

  forest_guardian: {
    id: 'forest_guardian',
    name: 'Forest Guardian',
    difficulty: 'easy',
    hp: 80,
    avatar: '/assets/ui/enemy_forest.png',
    description: 'Protector of the ancient woods. Uses nature-based creatures.',
    deck: [
      'c001', 'c001', 'c004', 'c004', 'c009', 'c009', 'c013', 'c013', 'c019', 'c019',
      'c041', 'c041', 'c048', 'c048', 'c059', 'c059', 'c062', 'c062', 'c087', 'c087',
      's006', 's006', 's007', 's015', 's018', 's018',
      't003', 't003', 't005', 't005',
      'e006', 'e008', 'c025', 'c025', 'c029', 'c029', 'c031', 'c031', 'c037', 'c037'
    ],
    aiLevel: 2,
    rewards: { coins: 50, xp: 25 }
  },

  fire_mage: {
    id: 'fire_mage',
    name: 'Fire Mage',
    difficulty: 'easy',
    hp: 80,
    avatar: '/assets/ui/enemy_fire.png',
    description: 'Master of flames. Specializes in burn damage.',
    deck: [
      'c005', 'c005', 'c017', 'c017', 'c026', 'c026', 'c034', 'c034', 'c043', 'c043',
      'c049', 'c049', 'c063', 'c063', 'c070', 'c075', 'c088',
      's001', 's001', 's001', 's003', 's005', 's005', 's016', 's016',
      't011', 't012', 't019', 't019',
      'e001', 'e001', 'c014', 'c014', 'c020', 'c020', 'c052', 'c052', 'c070', 'c077', 'c077'
    ],
    aiLevel: 2,
    rewards: { coins: 50, xp: 25 }
  },

  shadow_lord: {
    id: 'shadow_lord',
    name: 'Shadow Lord',
    difficulty: 'medium',
    hp: 100,
    avatar: '/assets/ui/enemy_shadow.png',
    description: 'Ruler of darkness. Uses stealth and lifesteal.',
    unlockRequirement: 'fire_mage', // Must defeat Fire Mage first
    deck: [
      'c016', 'c016', 'c022', 'c022', 'c027', 'c027', 'c036', 'c036', 'c038', 'c038',
      'c045', 'c045', 'c055', 'c055', 'c060', 'c060', 'c065', 'c067', 'c091', 'c093',
      's004', 's004', 's013', 's019', 's019', 's021',
      't001', 't006', 't011', 't015', 't016', 't018',
      'e003', 'e008', 'e008', 'c053', 'c053', 'c074', 'c078', 'mythical_void_emperor'
    ],
    aiLevel: 3,
    rewards: { coins: 100, xp: 50 }
  },

  storm_king: {
    id: 'storm_king',
    name: 'Storm King',
    difficulty: 'medium',
    hp: 100,
    avatar: '/assets/ui/enemy_storm.png',
    description: 'Commander of tempests. Wields lightning and wind.',
    unlockRequirement: 'shadow_lord', // Must defeat Shadow Lord first
    deck: [
      'c002', 'c002', 'c011', 'c011', 'c023', 'c023', 'c033', 'c033', 'c039', 'c039',
      'c042', 'c042', 'c052', 'c052', 'c058', 'c058', 'c066', 'c077', 'c083', 'c094',
      's002', 's002', 's002', 's009', 's014', 's016',
      't004', 't004', 't006', 't007', 't008', 't012',
      'e002', 'e002', 'e009', 'c066', 'c080', 'c084', 'c084', 'mythical_storm_sovereign'
    ],
    aiLevel: 3,
    rewards: { coins: 100, xp: 50 }
  },

  dragon_emperor: {
    id: 'dragon_emperor',
    name: 'Dragon Emperor',
    difficulty: 'hard',
    hp: 120,
    avatar: '/assets/ui/enemy_dragon.png',
    description: 'Supreme ruler of dragonkind. Commands the most powerful creatures.',
    unlockRequirement: 'storm_king', // Must defeat Storm King first
    deck: [
      'c061', 'c061', 'c063', 'c064', 'c065', 'c075', 'c080', 'c084', 'c084', 'c086',
      'c086', 'c088', 'c089', 'c090', 'c090', 'c092', 'c094', 'c096', 'c098', 'c098',
      's003', 's003', 's008', 's010', 's013', 's014', 's020', 's022',
      't001', 't001', 't011', 't012', 't018',
      'e001', 'e003', 'e007', 'e009', 'c061', 'mythical_celestial_phoenix', 'mythical_abyss_dragon'
    ],
    aiLevel: 4,
    rewards: { coins: 250, xp: 125 } // Increased to be better than medium
  },

  void_master: {
    id: 'void_master',
    name: 'Void Master',
    difficulty: 'boss',
    hp: 150,
    avatar: '/assets/ui/enemy_void.png',
    description: 'The ultimate challenge. Commands the legendary Void Emperor.',
    unlockRequirement: 'dragon_emperor', // Must defeat Dragon Emperor first
    deck: [
      // Only 1 mythical (Void Emperor) per deck rules
      'mythical_void_emperor',
      // Strong legendary creatures (max 3 legendaries per rules)
      'c086', 'c086', 'c087', 'c088', 'c089', 'c090', 'c091', 'c092', 'c093', 'c094',
      'c095', 'c096', 'c097', 'c098',
      // Rare creatures to fill gaps
      'c061', 'c062', 'c063', 'c064', 'c065', 'c066', 'c067', 'c068',
      // Spells
      's003', 's008', 's010', 's013', 's014', 's020', 's021', 's022',
      // Traps
      't001', 't001', 't006', 't011', 't012', 't018',
      // Equipment
      'e001', 'e003', 'e007', 'e009'
    ],
    aiLevel: 5,
    rewards: { coins: 500, xp: 250, specialReward: 'mythical_pack' }
  }
};

export const getEnemyById = (id) => ENEMIES[id];

export const getEnemiesByDifficulty = (difficulty) =>
  Object.values(ENEMIES).filter(e => e.difficulty === difficulty);

export const DIFFICULTY_ORDER = ['tutorial', 'easy', 'medium', 'hard', 'boss'];

export default ENEMIES;
