// Gav's World Card Database - 161 Total Cards
// Creatures: 98 | Mythical: 6 | Spells: 22 | Traps: 20 | Equipment: 10 | Ritual: 5

const ABILITIES = {
  // Creature abilities
  flying: { name: 'Flying', description: 'Can only be blocked by other flying creatures' },
  taunt: { name: 'Taunt', description: 'Enemies must attack this creature first' },
  stealth: { name: 'Stealth', description: 'Cannot be targeted until it attacks' },
  regenerate: { name: 'Regenerate', description: 'Heals 5 HP at the start of your turn' },
  burn: { name: 'Burn', description: 'Deals 3 damage to attacker when hit' },
  poison: { name: 'Poison', description: 'Deals 2 damage per turn to damaged enemies' },
  lifesteal: { name: 'Lifesteal', description: 'Heals hero for damage dealt' },
  freeze: { name: 'Freeze', description: 'Frozen enemies skip their next attack' },
  armor: { name: 'Armor', description: 'Reduces incoming damage by 5' },
  divine_shield: { name: 'Divine Shield', description: 'Blocks the first damage received' },
  phase: { name: 'Phase', description: 'Cannot be damaged by spells' },
  charge: { name: 'Charge', description: 'Can attack immediately when played' },
  double_strike: { name: 'Double Strike', description: 'Attacks twice per turn' },
  thorns: { name: 'Thorns', description: 'Deals 2 damage to attackers' },
  vampiric: { name: 'Vampiric', description: 'Gains HP equal to damage dealt' }
};

// Helper to generate creature cards
const createCreature = (id, name, rarity, cost, attack, health, ability, abilityText, flavor) => ({
  id,
  name,
  type: 'creature',
  rarity,
  cost,
  attack,
  health,
  ability,
  abilityText,
  art: `/assets/cards/creatures/${id}.png`,
  flavor
});

// Helper for other card types
const createSpell = (id, name, rarity, cost, ability, abilityText, flavor) => ({
  id,
  name,
  type: 'spell',
  rarity,
  cost,
  attack: 0,
  health: 0,
  ability,
  abilityText,
  art: `/assets/cards/spells/${id}.png`,
  flavor
});

const createTrap = (id, name, rarity, cost, ability, abilityText, flavor) => ({
  id,
  name,
  type: 'trap',
  rarity,
  cost,
  attack: 0,
  health: 0,
  ability,
  abilityText,
  art: `/assets/cards/traps/${id}.png`,
  flavor
});

const createEquipment = (id, name, rarity, cost, attack, health, ability, abilityText, flavor) => ({
  id,
  name,
  type: 'equipment',
  rarity,
  cost,
  attack,
  health,
  ability,
  abilityText,
  art: `/assets/cards/equipment/${id}.png`,
  flavor
});

const createMythical = (id, name, cost, attack, health, ability, abilityText, flavor) => ({
  id,
  name,
  type: 'creature',
  rarity: 'mythical',
  cost,
  attack,
  health,
  ability,
  abilityText,
  art: `/assets/cards/mythical/${id}.png`,
  flavor
});

const createRitual = (id, name, flavor) => ({
  id,
  name,
  type: 'ritual',
  rarity: 'ritual',
  cost: 0,
  attack: 0,
  health: 0,
  ability: 'ritual_piece',
  abilityText: 'Collect all 5 Ritual pieces to win instantly!',
  art: `/assets/cards/ritual/${id}.png`,
  flavor
});

// ============== CREATURES (98 total) ==============

// COMMON CREATURES (30) - Cost 1-2, ATK 15-30, HP 15-40
const COMMON_CREATURES = [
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
  createCreature('c030', 'Crystal Shard', 'common', 1, 18, 20, null, '', 'A living fragment of magic.')
];

// UNCOMMON CREATURES (30) - Cost 2-3, ATK 30-50, HP 25-60
const UNCOMMON_CREATURES = [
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
  createCreature('c060', 'Night Stalker', 'uncommon', 3, 48, 32, 'stealth', 'Stealth', 'Hunts under moonlight.')
];

// RARE CREATURES (25) - Cost 3-4, ATK 45-60, HP 40-75
const RARE_CREATURES = [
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
  createCreature('c085', 'Demon Hunter', 'rare', 3, 55, 45, 'double_strike', 'Double Strike', 'Slays the wicked.')
];

// LEGENDARY CREATURES (13) - Cost 4-5, ATK 55-80, HP 50-90
const LEGENDARY_CREATURES = [
  createCreature('c086', 'Elder Dragon', 'legendary', 5, 70, 80, 'flying', 'Flying', 'Ancient beyond measure.'),
  createCreature('c087', 'World Tree Guardian', 'legendary', 5, 60, 90, 'regenerate', 'Regenerate', 'Protects all life.'),
  createCreature('c088', 'Infernal Overlord', 'legendary', 5, 75, 65, 'burn', 'Burn', 'Ruler of the underworld.'),
  createCreature('c089', 'Frost Titan', 'legendary', 5, 65, 80, 'freeze', 'Freeze', 'Winter personified.'),
  createCreature('c090', 'Archangel', 'legendary', 5, 70, 70, 'divine_shield', 'Divine Shield', 'Heaven\'s champion.'),
  createCreature('c091', 'Death Knight', 'legendary', 5, 75, 60, 'lifesteal', 'Lifesteal', 'Commander of undeath.'),
  createCreature('c092', 'Primordial Hydra', 'legendary', 5, 55, 85, 'regenerate', 'Regenerate', 'Grows ever stronger.'),
  createCreature('c093', 'Void Stalker', 'legendary', 5, 80, 55, 'stealth', 'Stealth', 'Hunter from beyond.'),
  createCreature('c094', 'Thunder God Avatar', 'legendary', 5, 72, 68, null, '', 'Divine lightning embodied.'),
  createCreature('c095', 'Ancient Sphinx', 'legendary', 5, 65, 75, 'phase', 'Phase', 'Keeper of riddles.'),
  createCreature('c096', 'Behemoth', 'legendary', 5, 60, 90, 'taunt', 'Taunt', 'Largest land creature.'),
  createCreature('c097', 'Soul Reaper', 'legendary', 5, 78, 58, 'lifesteal', 'Lifesteal', 'Harvests the fallen.'),
  createCreature('c098', 'Elemental Lord', 'legendary', 5, 68, 72, 'double_strike', 'Double Strike', 'Master of all elements.')
];

// ============== MYTHICAL CREATURES (6) ==============
// BALANCED: Mythicals have 160-175 total stats to justify cost 6 (vs legendaries ~140 at cost 5)
const MYTHICAL_CREATURES = [
  createMythical('mythical_chronos', 'Chronos, Time Keeper', 6, 80, 80, 'time_loop', 'Time Loop: Gain an extra turn after this one.', 'Time bends to his will.'),
  createMythical('mythical_gaia', 'Gaia, World Mother', 6, 65, 100, 'natures_embrace', 'Nature\'s Embrace: Heal all friendly creatures to full HP.', 'Mother of all living things.'),
  createMythical('mythical_void_emperor', 'Void Emperor', 6, 90, 70, 'consume', 'Consume: Gain +10 ATK for each creature you destroy.', 'The void hungers eternally.'),
  createMythical('mythical_celestial_phoenix', 'Celestial Phoenix', 6, 80, 85, 'eternal_rebirth', 'Eternal Rebirth: Revives once with full HP when destroyed.', 'Death is but a moment.'),
  createMythical('mythical_storm_sovereign', 'Storm Sovereign', 6, 75, 85, 'thunder_reign', 'Thunder Reign: Deal 15 damage to ALL enemy creatures.', 'The skies obey her command.'),
  createMythical('mythical_abyss_dragon', 'Abyss Dragon', 6, 95, 80, 'devourer', 'Devourer: Destroy one enemy creature when played.', 'From the deepest darkness.')
];

// ============== SPELLS (22) ==============
// BALANCED: Cost curve is ~15-18 damage per energy, with rarity providing utility not raw efficiency
const SPELLS = [
  // Damage spells (balanced to ~15-18 DMG per cost, higher rarity = more utility)
  createSpell('s001', 'Fireball', 'common', 2, 'damage_35', 'Deal 35 damage to a creature.', 'Classic and effective.'),
  createSpell('s002', 'Lightning Bolt', 'common', 2, 'damage_18', 'Deal 18 damage to a creature.', 'Swift and deadly.'), // Nerfed: cost 1→2
  createSpell('s003', 'Meteor Strike', 'rare', 4, 'damage_70', 'Deal 70 damage to a creature.', 'From the heavens.'),
  createSpell('s004', 'Shadow Bolt', 'uncommon', 2, 'damage_32', 'Deal 32 damage to a creature.', 'Dark magic unleashed.'),
  createSpell('s005', 'Flame Wave', 'uncommon', 3, 'aoe_30', 'Deal 30 damage to all enemy creatures.', 'Sweeping destruction.'), // Buffed: 25→30

  // Heal spells (balanced to ~12-15 heal per cost)
  createSpell('s006', 'Healing Light', 'common', 2, 'heal_25', 'Restore 25 HP to your hero.', 'Blessed recovery.'),
  createSpell('s007', 'Mass Heal', 'rare', 4, 'heal_all_25', 'Restore 25 HP to all friendly creatures.', 'Group restoration.'),
  createSpell('s008', 'Divine Restoration', 'legendary', 5, 'heal_60', 'Restore 60 HP to your hero.', 'A miracle of healing.'),

  // AOE spells
  createSpell('s009', 'Ice Storm', 'rare', 4, 'aoe_30_freeze', 'Deal 30 damage to all enemies and freeze them.', 'Winter\'s wrath.'),
  createSpell('s010', 'Apocalypse', 'legendary', 6, 'destroy_all', 'Destroy ALL creatures on the field.', 'The end of everything.'),
  createSpell('s011', 'Earthquake', 'uncommon', 3, 'aoe_25', 'Deal 25 damage to all enemy creatures.', 'The ground trembles.'), // Buffed: 18→25, enemies only

  // Utility spells
  createSpell('s012', 'Polymorph', 'rare', 3, 'polymorph', 'Transform a creature into a 1/1 Sheep.', 'Baa!'),
  createSpell('s013', 'Mind Control', 'legendary', 6, 'mind_control', 'Take control of an enemy creature.', 'Your will is mine.'),
  createSpell('s014', 'Time Warp', 'legendary', 5, 'extra_turn', 'Take an extra turn after this one.', 'Bend time itself.'),
  createSpell('s015', 'Draw Power', 'common', 1, 'draw_2', 'Draw 2 cards.', 'Knowledge is power.'),
  createSpell('s016', 'Energy Surge', 'uncommon', 0, 'energy_2', 'Gain 2 energy this turn.', 'Pure magical energy.'),
  createSpell('s017', 'Silence', 'common', 1, 'silence', 'Remove all abilities from a creature.', 'Shh...'),
  createSpell('s018', 'Blessing', 'uncommon', 2, 'buff_10_10', 'Give a creature +10 ATK and +10 HP.', 'Divine empowerment.'),
  createSpell('s019', 'Curse', 'uncommon', 2, 'debuff_10_10', 'Give an enemy creature -10 ATK and -10 HP.', 'Wicked hex.'),
  createSpell('s020', 'Resurrection', 'rare', 4, 'resurrect', 'Return a random creature from your graveyard to play.', 'Rise again!'),
  createSpell('s021', 'Banish', 'rare', 3, 'banish', 'Remove a creature from the game entirely.', 'Gone forever.'),
  createSpell('s022', 'Copy', 'legendary', 4, 'copy', 'Create a copy of any creature on the field.', 'Imitation is flattery.')
];

// ============== TRAPS (20) ==============
const TRAPS = [
  // Defensive traps
  createTrap('t001', 'Mirror Force', 'rare', 4, 'mirror_force', 'When attacked, destroy the attacking creature.', 'Your attack, your doom.'), // Nerfed: cost 3→4
  createTrap('t002', 'Spike Trap', 'common', 1, 'damage_attacker_20', 'Deal 20 damage to attacking creature.', 'Watch your step.'),
  createTrap('t003', 'Shield Wall', 'uncommon', 2, 'block_attack', 'Negate one attack completely.', 'An impenetrable defense.'),
  createTrap('t004', 'Frost Trap', 'common', 1, 'freeze_attacker', 'Freeze the attacking creature.', 'Frozen in place.'),
  createTrap('t005', 'Thorn Barrier', 'uncommon', 2, 'reflect_damage', 'Reflect 50% damage back to attacker.', 'Pain for pain.'),

  // Counter traps
  createTrap('t006', 'Counter Spell', 'rare', 2, 'counter_spell', 'Negate an enemy spell.', 'Magic denied.'),
  createTrap('t007', 'Mind Trap', 'uncommon', 2, 'redirect_spell', 'Redirect an enemy spell to a target of your choice.', 'Twisted intentions.'),
  createTrap('t008', 'Mana Drain', 'rare', 3, 'steal_energy', 'When triggered, steal 2 energy from opponent.', 'Power siphoned.'),
  createTrap('t009', 'Spell Shield', 'common', 1, 'block_spell', 'Block the next spell that targets you.', 'Magical ward.'),
  createTrap('t010', 'Nullify', 'uncommon', 2, 'remove_buffs', 'Remove all buffs from attacking creature.', 'Back to basics.'),

  // Offensive traps
  createTrap('t011', 'Death Trap', 'legendary', 4, 'destroy_creature', 'Destroy the creature that triggers this trap.', 'Instant death awaits.'),
  createTrap('t012', 'Explosion', 'rare', 3, 'aoe_trap_25', 'Deal 25 damage to all enemy creatures when triggered.', 'Boom!'),
  createTrap('t013', 'Poison Gas', 'uncommon', 2, 'poison_all', 'Poison all enemy creatures when triggered.', 'Toxic fumes.'),
  createTrap('t014', 'Bear Trap', 'common', 1, 'damage_attacker_30', 'Deal 30 damage to the attacking creature.', 'Snap!'),
  createTrap('t015', 'Curse Trap', 'uncommon', 2, 'curse_attacker', 'Reduce attacker\'s ATK and HP by 15.', 'Hexed!'),
  createTrap('t016', 'Life Drain Trap', 'rare', 3, 'lifedrain_trap', 'Drain 20 HP from attacker, heal your hero.', 'Your life force.'),
  createTrap('t017', 'Confusion Trap', 'uncommon', 2, 'confuse', 'Attacking creature attacks its allies instead.', 'Friend or foe?'),
  createTrap('t018', 'Capture Trap', 'legendary', 4, 'capture', 'Take control of the attacking creature.', 'Now you\'re mine.'),
  createTrap('t019', 'Burn Trap', 'common', 1, 'burn_attacker', 'Set the attacking creature on fire (3 damage/turn).', 'Feel the heat.'),
  createTrap('t020', 'Delay Trap', 'common', 1, 'skip_turn', 'Attacking creature skips its next turn.', 'Time stops for you.')
];

// ============== EQUIPMENT (10) ==============
const EQUIPMENT = [
  // Weapons
  createEquipment('e001', 'Flame Sword', 'rare', 3, 15, 0, 'burn_attack', '+15 ATK. Attacks apply Burn.', 'Forged in dragon fire.'),
  createEquipment('e002', 'Thunder Hammer', 'rare', 3, 20, 0, 'stun_attack', '+20 ATK. Attacks have 25% chance to stun.', 'Lightning strikes twice.'),
  createEquipment('e003', 'Void Blade', 'legendary', 4, 20, 0, 'lifesteal_attack', '+20 ATK. Attacks have Lifesteal.', 'Drains life essence.'), // Nerfed: +25→+20
  createEquipment('e004', 'Frost Axe', 'uncommon', 2, 12, 0, 'freeze_attack', '+12 ATK. Attacks apply Freeze.', 'Chilling strikes.'),
  createEquipment('e005', 'Poison Dagger', 'uncommon', 2, 10, 0, 'poison_attack', '+10 ATK. Attacks apply Poison.', 'Coated in venom.'),

  // Armor
  createEquipment('e006', 'Iron Shield', 'common', 2, 0, 20, 'block_5', '+20 HP. Reduces damage by 5.', 'Sturdy protection.'),
  createEquipment('e007', 'Crystal Armor', 'rare', 3, 0, 30, 'spell_resist', '+30 HP. 50% spell damage reduction.', 'Magical defense.'),

  // Accessories
  createEquipment('e008', 'Shadow Cloak', 'uncommon', 2, 5, 10, 'stealth_equip', '+5 ATK, +10 HP. Grants Stealth.', 'Vanish from sight.'),
  createEquipment('e009', 'Angel Wings', 'legendary', 4, 10, 20, 'flying_equip', '+10 ATK, +20 HP. Grants Flying.', 'Ascend to the skies.'),
  createEquipment('e010', 'Crown of Thorns', 'rare', 3, 8, 15, 'thorns_equip', '+8 ATK, +15 HP. Grants Thorns.', 'Pain is power.')
];

// ============== RITUAL PIECES (5) ==============
const RITUAL_CARDS = [
  createRitual('ritual_shard_creation', 'Shard of Creation', 'The spark that began existence.'),
  createRitual('ritual_shard_power', 'Shard of Power', 'Raw energy crystallized.'),
  createRitual('ritual_shard_knowledge', 'Shard of Knowledge', 'All wisdom contained within.'),
  createRitual('ritual_shard_spirit', 'Shard of Spirit', 'The essence of life itself.'),
  createRitual('ritual_ancestral_awakening', 'Ancestral Awakening', 'The final piece. Victory awaits.')
];

// Combine all cards into single object
export const CARDS = {};

// Add all creatures
[...COMMON_CREATURES, ...UNCOMMON_CREATURES, ...RARE_CREATURES, ...LEGENDARY_CREATURES].forEach(card => {
  CARDS[card.id] = card;
});

// Add mythical creatures
MYTHICAL_CREATURES.forEach(card => {
  CARDS[card.id] = card;
});

// Add spells
SPELLS.forEach(card => {
  CARDS[card.id] = card;
});

// Add traps
TRAPS.forEach(card => {
  CARDS[card.id] = card;
});

// Add equipment
EQUIPMENT.forEach(card => {
  CARDS[card.id] = card;
});

// Add ritual cards
RITUAL_CARDS.forEach(card => {
  CARDS[card.id] = card;
});

// Export card lists by type
export const CREATURES = [...COMMON_CREATURES, ...UNCOMMON_CREATURES, ...RARE_CREATURES, ...LEGENDARY_CREATURES, ...MYTHICAL_CREATURES];
export const SPELLS_LIST = SPELLS;
export const TRAPS_LIST = TRAPS;
export const EQUIPMENT_LIST = EQUIPMENT;
export const RITUAL_LIST = RITUAL_CARDS;

// Get cards by rarity
export const getCardsByRarity = (rarity) => Object.values(CARDS).filter(c => c.rarity === rarity);

// Get cards by type
export const getCardsByType = (type) => Object.values(CARDS).filter(c => c.type === type);

// Get random cards (for pack opening)
export const getRandomCards = (count, rarityWeights = { common: 60, uncommon: 25, rare: 12, legendary: 3 }) => {
  const cards = [];
  const allCards = Object.values(CARDS).filter(c => c.rarity !== 'mythical' && c.rarity !== 'ritual');

  for (let i = 0; i < count; i++) {
    const roll = Math.random() * 100;
    let rarity;

    if (roll < rarityWeights.legendary) {
      rarity = 'legendary';
    } else if (roll < rarityWeights.legendary + rarityWeights.rare) {
      rarity = 'rare';
    } else if (roll < rarityWeights.legendary + rarityWeights.rare + rarityWeights.uncommon) {
      rarity = 'uncommon';
    } else {
      rarity = 'common';
    }

    const rarityCards = allCards.filter(c => c.rarity === rarity);
    const randomCard = rarityCards[Math.floor(Math.random() * rarityCards.length)];
    cards.push(randomCard);
  }

  return cards;
};

// Starter deck (40 cards - mostly commons and uncommons)
export const STARTER_DECK = [
  'c001', 'c001', 'c002', 'c003', 'c004', 'c005', 'c006', 'c007', 'c008', 'c009',
  'c010', 'c011', 'c012', 'c013', 'c014', 'c015', 'c016', 'c017', 'c018', 'c019',
  'c031', 'c032', 'c033', 'c034', 'c035', 'c036', 'c037', 'c038', 'c039', 'c040',
  's001', 's002', 's006', 's015', 's017',
  't001', 't002', 't003', 't004', 't006'
];

export default CARDS;
