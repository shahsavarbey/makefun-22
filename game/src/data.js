export const CLASSES = [
  {
    id: 'knight',
    name: 'Knight',
    glyph: 'K',
    color: '#ff4757',
    accent: '#ffc21f',
    weapon: 'Broadsword',
    skillId: 'slash',
    hp: 120,
    atk: 22,
    def: 14,
    spd: 6,
    move: 4,
    rangeMin: 1,
    rangeMax: 1,
    desc: 'Stalwart frontline fighter with heavy armor and reliable melee strikes.'
  },
  {
    id: 'archer',
    name: 'Archer',
    glyph: 'A',
    color: '#1fd67a',
    accent: '#8ee63a',
    weapon: 'Recurve Bow',
    skillId: 'snipe',
    hp: 85,
    atk: 20,
    def: 6,
    spd: 9,
    move: 5,
    rangeMin: 2,
    rangeMax: 3,
    desc: 'Agile ranged attacker raining arrows down on distant targets.'
  },
  {
    id: 'mage',
    name: 'Mage',
    glyph: 'M',
    color: '#8b5cf6',
    accent: '#22d3ee',
    weapon: 'Arcane Staff',
    skillId: 'fireball',
    hp: 75,
    atk: 26,
    def: 5,
    spd: 8,
    move: 4,
    rangeMin: 2,
    rangeMax: 3,
    desc: 'Master of elemental spells unleashing devastating magical blasts.'
  },
  {
    id: 'cleric',
    name: 'Cleric',
    glyph: 'C',
    color: '#ffc21f',
    accent: '#ffffff',
    weapon: 'Holy Mace',
    skillId: 'heal',
    hp: 90,
    atk: 14,
    def: 10,
    spd: 7,
    move: 4,
    rangeMin: 1,
    rangeMax: 2,
    desc: 'Devoted healer keeping allies alive with restorative holy light.'
  },
  {
    id: 'rogue',
    name: 'Rogue',
    glyph: 'R',
    color: '#173a4d',
    accent: '#ff6bcd',
    weapon: 'Twin Daggers',
    skillId: 'backstab',
    hp: 80,
    atk: 24,
    def: 6,
    spd: 12,
    move: 6,
    rangeMin: 1,
    rangeMax: 1,
    desc: 'Swift assassin striking from the shadows with lethal precision.'
  },
  {
    id: 'paladin',
    name: 'Paladin',
    glyph: 'P',
    color: '#ff8a1e',
    accent: '#ffc21f',
    weapon: 'Warhammer',
    skillId: 'smite',
    hp: 135,
    atk: 20,
    def: 16,
    spd: 5,
    move: 4,
    rangeMin: 1,
    rangeMax: 1,
    desc: 'Holy champion bolstering defenses and crushing evil.'
  },
  {
    id: 'druid',
    name: 'Druid',
    glyph: 'D',
    color: '#0fc9c0',
    accent: '#1fd67a',
    weapon: 'Nature Wand',
    skillId: 'entangle',
    hp: 95,
    atk: 18,
    def: 8,
    spd: 8,
    move: 5,
    rangeMin: 1,
    rangeMax: 2,
    desc: 'Guardian of the wild manipulating terrain and natural magic.'
  },
  {
    id: 'lancer',
    name: 'Lancer',
    glyph: 'L',
    color: '#1e9bff',
    accent: '#ffffff',
    weapon: 'Long Spear',
    skillId: 'thrust',
    hp: 110,
    atk: 21,
    def: 11,
    spd: 8,
    move: 5,
    rangeMin: 1,
    rangeMax: 2,
    desc: 'Equipped with a polearm to pierce foes from two tiles away.'
  },
  {
    id: 'alchemist',
    name: 'Alchemist',
    glyph: 'H',
    color: '#ff6bcd',
    accent: '#8b5cf6',
    weapon: 'Bomb Flask',
    skillId: 'acid_flask',
    hp: 85,
    atk: 22,
    def: 7,
    spd: 9,
    move: 5,
    rangeMin: 2,
    rangeMax: 2,
    desc: 'Brews volatile concoctions to dissolve enemy armor.'
  },
  {
    id: 'bard',
    name: 'Bard',
    glyph: 'B',
    color: '#ffc21f',
    accent: '#ff6bcd',
    weapon: 'Lute',
    skillId: 'inspire',
    hp: 80,
    atk: 12,
    def: 8,
    spd: 11,
    move: 5,
    rangeMin: 1,
    rangeMax: 2,
    desc: 'Inspiring musician boosting allied morale and movement speed.'
  },
  {
    id: 'monk',
    name: 'Monk',
    glyph: 'O',
    color: '#ff8a1e',
    accent: '#ffffff',
    weapon: 'Blessed Fists',
    skillId: 'palm_strike',
    hp: 100,
    atk: 20,
    def: 10,
    spd: 13,
    move: 7,
    rangeMin: 1,
    rangeMax: 1,
    desc: 'Lightning-fast martial artist delivering rapid consecutive blows.'
  },
  {
    id: 'ranger',
    name: 'Ranger',
    glyph: 'G',
    color: '#8ee63a',
    accent: '#0fc9c0',
    weapon: 'Composite Bow',
    skillId: 'rapid_shot',
    hp: 90,
    atk: 19,
    def: 8,
    spd: 10,
    move: 6,
    rangeMin: 2,
    rangeMax: 3,
    desc: 'Outdoorsman patrolling borders with exceptional mobility and range.'
  }
];

export const CLASS_BY_ID = {};
for (const c of CLASSES) {
  CLASS_BY_ID[c.id] = c;
}

export const HERO_NAMES = [
  'Aeloria',
  'Balthazar',
  'Calypsa',
  'Darius',
  'Elidyr',
  'Faelar',
  'Gwyneira',
  'Hadrian',
  'Isolde',
  'Jareth',
  'Kaelen',
  'Lyra',
  'Melisande',
  'Nyx',
  'Orion',
  'Persephone',
  'Quintus',
  'Rosalind'
];

export const SKILLS = [
  // Class skills (12)
  {
    id: 'slash',
    name: 'Power Slash',
    glyph: '⚔',
    color: '#ff4757',
    power: 35,
    rangeMin: 1,
    rangeMax: 1,
    kind: 'damage',
    mp: 4,
    desc: 'A heavy sweeping strike dealing solid physical damage.'
  },
  {
    id: 'snipe',
    name: 'Aimed Snipe',
    glyph: '🎯',
    color: '#1fd67a',
    power: 38,
    rangeMin: 2,
    rangeMax: 3,
    kind: 'damage',
    mp: 5,
    desc: 'Carefully calculated shot piercing vital enemy spots.'
  },
  {
    id: 'fireball',
    name: 'Fireball',
    glyph: '🔥',
    color: '#8b5cf6',
    power: 45,
    rangeMin: 2,
    rangeMax: 3,
    kind: 'damage',
    mp: 6,
    desc: 'Conjurings of searing arcane flames scorching targets.'
  },
  {
    id: 'heal',
    name: 'Holy Heal',
    glyph: '✨',
    color: '#ffc21f',
    power: 40,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'heal',
    mp: 5,
    desc: 'Channels divine light to restore significant health to an ally.'
  },
  {
    id: 'backstab',
    name: 'Backstab',
    glyph: '🗡',
    color: '#173a4d',
    power: 42,
    rangeMin: 1,
    rangeMax: 1,
    kind: 'damage',
    mp: 4,
    desc: 'A ruthless strike exploiting enemy blind spots for huge damage.'
  },
  {
    id: 'smite',
    name: 'Divine Smite',
    glyph: '⚡',
    color: '#ff8a1e',
    power: 40,
    rangeMin: 1,
    rangeMax: 1,
    kind: 'damage',
    mp: 5,
    desc: 'Infuses weapon with holy energy to punish foes.'
  },
  {
    id: 'entangle',
    name: 'Vine Entangle',
    glyph: '🌿',
    color: '#0fc9c0',
    power: 25,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'damage',
    mp: 4,
    desc: 'Summons thorny vines to grasp and damage enemy legs.'
  },
  {
    id: 'thrust',
    name: 'Piercing Thrust',
    glyph: '🔱',
    color: '#1e9bff',
    power: 36,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'damage',
    mp: 4,
    desc: 'Long-range spear thrust penetrating standard armor.'
  },
  {
    id: 'acid_flask',
    name: 'Acid Bomb',
    glyph: '🧪',
    color: '#ff6bcd',
    power: 32,
    rangeMin: 2,
    rangeMax: 2,
    kind: 'damage',
    mp: 5,
    desc: 'Throws a corrosive flask melting enemy defense.'
  },
  {
    id: 'inspire',
    name: 'Heroic Anthem',
    glyph: '🎵',
    color: '#ffc21f',
    power: 0,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'buff',
    mp: 4,
    desc: 'Plays an uplifting melody boosting nearby ally stats.'
  },
  {
    id: 'palm_strike',
    name: 'Shockwave Palm',
    glyph: '👊',
    color: '#ff8a1e',
    power: 38,
    rangeMin: 1,
    rangeMax: 1,
    kind: 'damage',
    mp: 4,
    desc: 'Concentrated chi blast sending shockwaves through the target.'
  },
  {
    id: 'rapid_shot',
    name: 'Rapid Volley',
    glyph: '🏹',
    color: '#8ee63a',
    power: 34,
    rangeMin: 2,
    rangeMax: 3,
    kind: 'damage',
    mp: 5,
    desc: 'Fires two quick arrows in rapid succession.'
  },
  // Additional skills (12)
  {
    id: 'meteor',
    name: 'Meteor Shower',
    glyph: '☄',
    color: '#ff4757',
    power: 60,
    rangeMin: 2,
    rangeMax: 4,
    kind: 'damage',
    mp: 8,
    desc: 'Calls down a fiery rock from the heavens.'
  },
  {
    id: 'blessing',
    name: 'Grand Blessing',
    glyph: '🌟',
    color: '#ffc21f',
    power: 50,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'heal',
    mp: 6,
    desc: 'Radiant blessing restoring health and vigor.'
  },
  {
    id: 'shadow_strike',
    name: 'Shadow Strike',
    glyph: '👤',
    color: '#173a4d',
    power: 48,
    rangeMin: 1,
    rangeMax: 1,
    kind: 'damage',
    mp: 5,
    desc: 'Strikes from umbral dimensions.'
  },
  {
    id: 'frost_bolt',
    name: 'Frost Bolt',
    glyph: '❄',
    color: '#22d3ee',
    power: 38,
    rangeMin: 2,
    rangeMax: 3,
    kind: 'damage',
    mp: 4,
    desc: 'Chilling ice spike slowing target movement.'
  },
  {
    id: 'thunder_clap',
    name: 'Thunder Clap',
    glyph: '⚡',
    color: '#ffc21f',
    power: 42,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'damage',
    mp: 5,
    desc: 'Deafening sonic boom shocking foes.'
  },
  {
    id: 'life_drain',
    name: 'Life Drain',
    glyph: '🩸',
    color: '#ff4757',
    power: 35,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'damage',
    mp: 5,
    desc: 'Sucks vitality from target to heal caster.'
  },
  {
    id: 'war_cry',
    name: 'War Cry',
    glyph: '🗣',
    color: '#ff8a1e',
    power: 0,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'buff',
    mp: 3,
    desc: 'Intimidating shout raising attack power.'
  },
  {
    id: 'shield_bash',
    name: 'Shield Bash',
    glyph: '🛡',
    color: '#1e9bff',
    power: 30,
    rangeMin: 1,
    rangeMax: 1,
    kind: 'damage',
    mp: 3,
    desc: 'Slams heavy shield into opponent.'
  },
  {
    id: 'toxic_dart',
    name: 'Toxic Dart',
    glyph: '🐍',
    color: '#1fd67a',
    power: 32,
    rangeMin: 2,
    rangeMax: 3,
    kind: 'damage',
    mp: 4,
    desc: 'Poisonous projectile causing lingering damage.'
  },
  {
    id: 'solar_flare',
    name: 'Solar Flare',
    glyph: '☀️',
    color: '#ffc21f',
    power: 52,
    rangeMin: 2,
    rangeMax: 3,
    kind: 'damage',
    mp: 7,
    desc: 'Blinding burst of radiant sun energy.'
  },
  {
    id: 'wind_slash',
    name: 'Wind Slash',
    glyph: '🌪',
    color: '#0fc9c0',
    power: 36,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'damage',
    mp: 4,
    desc: 'Blade of compressed air cutting distance.'
  },
  {
    id: 'revitalize',
    name: 'Revitalize',
    glyph: '🍀',
    color: '#8ee63a',
    power: 45,
    rangeMin: 1,
    rangeMax: 2,
    kind: 'heal',
    mp: 6,
    desc: 'Soothing restorative botanic surge.'
  }
];

export const SKILL_BY_ID = {};
for (const s of SKILLS) {
  SKILL_BY_ID[s.id] = s;
}

export const ITEMS = [
  {
    id: 'health_potion',
    name: 'Health Potion',
    glyph: '🧪',
    color: '#ff4757',
    kind: 'heal',
    power: 50,
    price: 30,
    desc: 'Restores 50 HP to target hero.'
  },
  {
    id: 'super_potion',
    name: 'Super Potion',
    glyph: '🧪',
    color: '#ff6bcd',
    kind: 'heal',
    power: 100,
    price: 70,
    desc: 'Restores 100 HP to target hero.'
  },
  {
    id: 'mana_draft',
    name: 'Mana Draft',
    glyph: '💧',
    color: '#1e9bff',
    kind: 'mp',
    power: 30,
    price: 25,
    desc: 'Restores 30 MP.'
  },
  {
    id: 'ether',
    name: 'Pure Ether',
    glyph: '✨',
    color: '#22d3ee',
    kind: 'mp',
    power: 60,
    price: 55,
    desc: 'Restores 60 MP.'
  },
  {
    id: 'power_tonic',
    name: 'Power Tonic',
    glyph: '💪',
    color: '#ff8a1e',
    kind: 'buff',
    power: 8,
    price: 40,
    desc: 'Temporarily boosts attack.'
  },
  {
    id: 'guard_elixir',
    name: 'Guard Elixir',
    glyph: '🛡',
    color: '#8b5cf6',
    kind: 'buff',
    power: 8,
    price: 40,
    desc: 'Temporarily boosts defense.'
  },
  {
    id: 'speed_feather',
    name: 'Speed Feather',
    glyph: '🪶',
    color: '#1fd67a',
    kind: 'buff',
    power: 4,
    price: 45,
    desc: 'Boosts movement and speed.'
  },
  {
    id: 'phoenix_down',
    name: 'Phoenix Feather',
    glyph: '🦚',
    color: '#ffc21f',
    kind: 'revive',
    power: 50,
    price: 120,
    desc: 'Revives fallen ally with 50% HP.'
  },
  {
    id: 'elixir',
    name: 'Grand Elixir',
    glyph: '🏺',
    color: '#ffc21f',
    kind: 'heal',
    power: 999,
    price: 150,
    desc: 'Fully restores HP and MP.'
  },
  {
    id: 'antidote',
    name: 'Cleansing Herb',
    glyph: '🌿',
    color: '#8ee63a',
    kind: 'heal',
    power: 20,
    price: 20,
    desc: 'Clears debuffs and heals slightly.'
  },
  {
    id: 'bronze_apple',
    name: 'Bronze Apple',
    glyph: '🍎',
    color: '#ff4757',
    kind: 'heal',
    power: 35,
    price: 25,
    desc: 'Crisp fruit restoring vitality.'
  },
  {
    id: 'magic_gem',
    name: 'Aether Gem',
    glyph: '💎',
    color: '#8b5cf6',
    kind: 'mp',
    power: 40,
    price: 35,
    desc: 'Glowing gem overflowing with mana.'
  },
  {
    id: 'brave_charm',
    name: 'Brave Charm',
    glyph: '🎖',
    color: '#ffc21f',
    kind: 'buff',
    power: 5,
    price: 50,
    desc: 'Charm instilling fearless resolve.'
  },
  {
    id: 'swift_boots',
    name: 'Fleet Foot Salve',
    glyph: '👢',
    color: '#0fc9c0',
    kind: 'buff',
    power: 3,
    price: 45,
    desc: 'Improves tactical pacing.'
  },
  {
    id: 'revival_water',
    name: 'Lazarus Water',
    glyph: '🍾',
    color: '#22d3ee',
    kind: 'revive',
    power: 30,
    price: 90,
    desc: 'Sacred spring water for the fallen.'
  },
  {
    id: 'sun_shard',
    name: 'Sun Shard',
    glyph: '☀️',
    color: '#ffc21f',
    kind: 'buff',
    power: 10,
    price: 100,
    desc: 'Radiant crystal boosting all combat attributes.'
  }
];

export const ITEM_BY_ID = {};
for (const it of ITEMS) {
  ITEM_BY_ID[it.id] = it;
}

export const ENEMIES = [];
export const ENEMY_BY_ID = {};

const BIOME_CONFIGS = [
  {
    id: 'meadow',
    namePrefix: 'Meadow',
    color: '#1fd67a',
    accent: '#ffc21f',
    hpMul: 1.0,
    atkMul: 1.0
  },
  {
    id: 'coral',
    namePrefix: 'Coral',
    color: '#ff6bcd',
    accent: '#22d3ee',
    hpMul: 1.15,
    atkMul: 1.1
  },
  {
    id: 'violet',
    namePrefix: 'Violet',
    color: '#8b5cf6',
    accent: '#ffc21f',
    hpMul: 1.3,
    atkMul: 1.2
  },
  {
    id: 'amber',
    namePrefix: 'Amber',
    color: '#ff8a1e',
    accent: '#ff4757',
    hpMul: 1.45,
    atkMul: 1.3
  }
];

const ARCHETYPES = [
  { key: 'Brute', glyph: '👹', hp: 110, atk: 22, def: 12, spd: 5, move: 4, rMin: 1, rMax: 1, xp: 20, gold: 15, desc: 'Heavy front-line warrior.' },
  { key: 'Slinger', glyph: '👺', hp: 75, atk: 18, def: 6, spd: 8, move: 5, rMin: 2, rMax: 3, xp: 18, gold: 12, desc: 'Ranged skirmisher.' },
  { key: 'Hexer', glyph: '🧙', hp: 70, atk: 24, def: 5, spd: 7, move: 4, rMin: 2, rMax: 3, xp: 22, gold: 16, desc: 'Dark spellcaster.' },
  { key: 'Warden', glyph: '🛡', hp: 130, atk: 18, def: 16, spd: 4, move: 3, rMin: 1, rMax: 1, xp: 25, gold: 18, desc: 'Armored defender.' },
  { key: 'Stalker', glyph: '🗡', hp: 80, atk: 23, def: 7, spd: 11, move: 6, rMin: 1, rMax: 1, xp: 21, gold: 15, desc: 'Stealthy assassin.' },
  { key: 'Herald', glyph: '📯', hp: 95, atk: 16, def: 9, spd: 9, move: 5, rMin: 1, rMax: 2, xp: 20, gold: 14, desc: 'Inspiring commander.' },
  { key: 'Golem', glyph: '🗿', hp: 150, atk: 20, def: 18, spd: 3, move: 3, rMin: 1, rMax: 1, xp: 28, gold: 22, desc: 'Stonewalled construct.' },
  { key: 'Imp', glyph: '👿', hp: 65, atk: 21, def: 4, spd: 12, move: 6, rMin: 1, rMax: 1, xp: 16, gold: 10, desc: 'Frenzied pest.' },
  { key: 'Rider', glyph: '🏇', hp: 100, atk: 21, def: 10, spd: 10, move: 6, rMin: 1, rMax: 2, xp: 24, gold: 18, desc: 'Mounted cavalry.' },
  { key: 'Shaman', glyph: '🌿', hp: 85, atk: 19, def: 8, spd: 8, move: 4, rMin: 1, rMax: 2, xp: 20, gold: 15, desc: 'Tribal mystic.' },
  { key: 'Sentinel', glyph: '👁', hp: 115, atk: 19, def: 14, spd: 6, move: 4, rMin: 1, rMax: 2, xp: 23, gold: 17, desc: 'Watchful guardian.' },
  { key: 'Tyrant', glyph: '👑', hp: 180, atk: 28, def: 15, spd: 7, move: 5, rMin: 1, rMax: 2, xp: 50, gold: 40, desc: 'Dread biome boss.' }
];

for (const b of BIOME_CONFIGS) {
  for (const a of ARCHETYPES) {
    const id = `${b.id}_${a.key.toLowerCase()}`;
    const name = `${b.namePrefix} ${a.key}`;
    const enemy = {
      id,
      name,
      biome: b.id,
      glyph: a.glyph,
      color: b.color,
      accent: b.accent,
      hp: Math.round(a.hp * b.hpMul),
      atk: Math.round(a.atk * b.atkMul),
      def: a.def,
      spd: a.spd,
      move: a.move,
      rangeMin: a.rMin,
      rangeMax: a.rMax,
      xp: Math.round(a.xp * b.hpMul),
      gold: Math.round(a.gold * b.hpMul),
      desc: `${a.desc} Native to ${b.namePrefix}.`
    };
    ENEMIES.push(enemy);
    ENEMY_BY_ID[id] = enemy;
  }
}

export function enemiesForBiome(biomeId) {
  return ENEMIES.filter(e => e.biome === biomeId);
}

const BIOME_MAP_NAMES = {
  meadow: [
    'Sunpetal Field',
    'Whispering Meadow',
    'Clover Pass',
    'Golden Brook',
    'Verdant Ridge',
    'Sunbanner Bastion'
  ],
  coral: [
    'Coral Causeway',
    'Tidal Shelf',
    'Pearl Cove',
    'Azure Shallows',
    'Nacreous Reef',
    'Abyssal Throne'
  ],
  violet: [
    'Violet Spire Steps',
    'Amethyst Hollow',
    'Prism Grotto',
    'Starlight Plateau',
    'Crystal Vein',
    'Obsidian Sanctum'
  ],
  amber: [
    'Amber Canyon Gate',
    'Scorched Gorge',
    'Sunbaked Mesa',
    'Copper Ravine',
    'Dusty Basin',
    'Solstice Summit'
  ]
};

export const MAPS = [];
export const MAP_BY_ID = {};

const OBJECTIVE_VARIANTS = [
  'Defeat the enemy force!',
  'Rout all hostile units in the area!',
  'Secure the territory by eliminating enemies!',
  'Crush the opposing vanguard!',
  'Purge the zone of hostiles!',
  'Defeat the commanding threat!'
];

let mapGlobalIndex = 0;
for (const b of BIOME_CONFIGS) {
  const names = BIOME_MAP_NAMES[b.id];
  for (let i = 0; i < 6; i++) {
    mapGlobalIndex++;
    const id = `${b.id}_map_${i + 1}`;
    const name = names[i];
    const objective = OBJECTIVE_VARIANTS[i % OBJECTIVE_VARIANTS.length];
    const turns = 15 + i * 2;
    const enemyCount = 7 + i; // 7 to 12
    const bossEvery = i === 5;
    const reward = 80 + i * 40 + (bossEvery ? 100 : 0);
    const seed = 1000 + mapGlobalIndex * 37;
    const desc = `${name} (${b.namePrefix} Sector ${i + 1}). ${objective}`;

    const mapObj = {
      id,
      index: mapGlobalIndex,
      name,
      biome: b.id,
      objective,
      turns,
      heroCount: 6,
      enemyCount,
      bossEvery,
      reward,
      seed,
      desc
    };
    MAPS.push(mapObj);
    MAP_BY_ID[id] = mapObj;
  }
}

export const COUNTS = {
  classes: CLASSES.length,
  enemies: ENEMIES.length,
  maps: MAPS.length,
  biomes: BIOME_CONFIGS.length,
  skills: SKILLS.length,
  items: ITEMS.length,
  terrains: 8
};
