import { BOARD, TERRAIN_BY_ID, clamp } from './config.js';
import { createRandom, hashSeed } from './random.js';
import {
  CLASSES,
  CLASS_BY_ID,
  ENEMIES,
  enemiesForBiome,
  SKILL_BY_ID,
  ITEMS,
  ITEM_BY_ID,
  MAPS,
  HERO_NAMES
} from './data.js';

export function newGame(seed) {
  const seedNum = typeof seed === 'number' ? seed : hashSeed(seed);
  const rng = createRandom(seedNum);
  const game = {
    seed: seedNum,
    rngState: seedNum,
    rngCounter: 0,
    screen: 'title',
    mapIdx: 0,
    unlocked: 1,
    cleared: [],
    gold: 320,
    turn: 1,
    phase: 'player',
    selectedId: null,
    cursor: { x: 2, y: 4 },
    mode: 'select',
    units: [],
    tiles: [],
    log: [],
    banner: '',
    message: '',
    particles: [],
    floaters: [],
    animT: 0,
    mouse: { x: 0, y: 0 },
    kills: 0,
    losses: 0,
    forecast: null,
    help: false,
    stats: { battles: 0, wins: 0, kills: 0, goldEarned: 0 },
    rng
  };

  startMap(game, 0);
  game.screen = 'title';
  return game;
}

export function currentMap(game) {
  return MAPS[game.mapIdx] || MAPS[0];
}

export function unitById(game, id) {
  return game.units.find(u => u.id === id) || null;
}

export function unitAt(game, x, y) {
  return game.units.find(u => u.x === x && u.y === y && u.hp > 0) || null;
}

export function livingUnits(game, side) {
  return game.units.filter(u => u.side === side && u.hp > 0);
}

export function selectedUnit(game) {
  return unitById(game, game.selectedId);
}

export function pushLog(game, line) {
  game.log.push(line);
  if (game.log.length > 6) {
    game.log.shift();
  }
}

export function addFloater(game, x, y, text, color = '#ffc21f') {
  const center = BOARD.tile ? { x: BOARD.x + x * BOARD.tile + BOARD.tile / 2, y: BOARD.y + y * BOARD.tile + BOARD.tile / 2 } : { x: 0, y: 0 };
  game.floaters.push({
    x: center.x,
    y: center.y,
    text,
    color,
    t: 1.0
  });
}

export function burst(game, x, y, color = '#ffc21f', n = 14) {
  const center = { x: BOARD.x + x * BOARD.tile + BOARD.tile / 2, y: BOARD.y + y * BOARD.tile + BOARD.tile / 2 };
  for (let i = 0; i < n; i++) {
    const angle = game.rng.range(0, Math.PI * 2);
    const speed = game.rng.range(30, 120);
    game.particles.push({
      x: center.x,
      y: center.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      t: 0.6,
      size: game.rng.range(2, 5)
    });
  }
}

export function startMap(game, mapIdx) {
  game.mapIdx = clamp(mapIdx, 0, MAPS.length - 1);
  const map = currentMap(game);
  const rng = game.rng;

  // Build tiles (9 rows x 13 cols)
  const mapSeed = map.seed || (game.seed + mapIdx * 100);
  const mapRng = createRandom(mapSeed);

  const tiles = [];
  for (let y = 0; y < BOARD.rows; y++) {
    const row = [];
    for (let x = 0; x < BOARD.cols; x++) {
      let tId = 'plain';
      const r = mapRng.next();
      if (r < 0.12) tId = 'forest';
      else if (r < 0.22) tId = 'hill';
      else if (r < 0.28) tId = 'sand';
      else if (r < 0.33) tId = 'crystal';
      row.push(tId);
    }
    tiles.push(row);
  }

  // Water strip with bridge around cols 5-7
  for (let y = 0; y < BOARD.rows; y++) {
    for (let x = 5; x <= 7; x++) {
      if (y === 2 || y === 6) {
        tiles[y][x] = 'bridge';
      } else {
        tiles[y][x] = 'water';
      }
    }
  }

  // 2 forts
  tiles[2][2] = 'fort';
  tiles[6][10] = 'fort';

  // Biome flavor terrain
  if (map.biome === 'coral') {
    for (let y = 0; y < BOARD.rows; y++) {
      for (let x = 0; x < BOARD.cols; x++) {
        if (tiles[y][x] === 'plain' && mapRng.chance(0.2)) tiles[y][x] = 'sand';
      }
    }
  } else if (map.biome === 'violet') {
    for (let y = 0; y < BOARD.rows; y++) {
      for (let x = 0; x < BOARD.cols; x++) {
        if (tiles[y][x] === 'plain' && mapRng.chance(0.2)) tiles[y][x] = 'crystal';
      }
    }
  } else if (map.biome === 'amber') {
    for (let y = 0; y < BOARD.rows; y++) {
      for (let x = 0; x < BOARD.cols; x++) {
        if (tiles[y][x] === 'plain' && mapRng.chance(0.25)) tiles[y][x] = 'sand';
      }
    }
  }

  game.tiles = tiles;
  game.units = [];

  // Place 6 heroes (left side x <= 2)
  const availableClasses = rng.shuffle([...CLASSES]);
  const heroNamesShuffled = rng.shuffle([...HERO_NAMES]);

  const leftSpawnSpots = [
    { x: 0, y: 2 }, { x: 1, y: 3 }, { x: 0, y: 4 },
    { x: 1, y: 5 }, { x: 2, y: 4 }, { x: 2, y: 2 }
  ];

  for (let i = 0; i < 6; i++) {
    const cls = availableClasses[i % availableClasses.length];
    const name = heroNamesShuffled[i % heroNamesShuffled.length];
    const level = rng.int(3, 7);
    const statScale = 1 + (level - 1) * 0.15 + mapIdx * 0.05;

    const spawn = leftSpawnSpots[i];
    // Ensure plain/fort
    if (tiles[spawn.y][spawn.x] === 'water') {
      tiles[spawn.y][spawn.x] = 'plain';
    }

    const maxHp = Math.round(cls.hp * statScale);
    const maxMp = 50 + level * 5;
    const hero = {
      id: `hero_${i + 1}`,
      side: 'hero',
      kindId: cls.id,
      name,
      glyph: cls.glyph,
      color: cls.color,
      accent: cls.accent,
      weapon: cls.weapon,
      skillId: cls.skillId,
      x: spawn.x,
      y: spawn.y,
      hp: maxHp,
      maxHp,
      mp: maxMp,
      maxMp,
      atk: Math.round(cls.atk * statScale),
      def: Math.round(cls.def * statScale),
      spd: Math.round(cls.spd + level * 0.5),
      move: cls.move,
      rangeMin: cls.rangeMin,
      rangeMax: cls.rangeMax,
      level,
      xp: 0,
      acted: false,
      moved: false,
      status: []
    };
    game.units.push(hero);
  }

  // Place enemies (right side x >= 10)
  const biomeEnemies = enemiesForBiome(map.biome);
  const rightSpawnSpots = [];
  for (let x = 10; x < BOARD.cols; x++) {
    for (let y = 0; y < BOARD.rows; y++) {
      rightSpawnSpots.push({ x, y });
    }
  }
  const shuffledRight = rng.shuffle(rightSpawnSpots);

  const enemyCount = map.enemyCount || 8;
  const enemyLevelScale = 1 + mapIdx * 0.2;

  for (let i = 0; i < enemyCount; i++) {
    const spot = shuffledRight[i % shuffledRight.length];
    if (tiles[spot.y][spot.x] === 'water') tiles[spot.y][spot.x] = 'plain';

    const baseEnemy = biomeEnemies.length > 0 ? rng.pick(biomeEnemies) : ENEMIES[0];
    const isBoss = (map.bossEvery && i === 0) || (i === 0 && mapIdx % 5 === 4);

    const level = rng.int(3 + Math.floor(mapIdx / 2), 6 + mapIdx);
    const scale = enemyLevelScale * (1 + level * 0.1);

    const maxHp = Math.round(baseEnemy.hp * scale * (isBoss ? 1.8 : 1));
    const maxMp = 40;

    const enemy = {
      id: `enemy_${i + 1}`,
      side: 'enemy',
      kindId: baseEnemy.id,
      name: (isBoss ? '★ ' : '') + baseEnemy.name,
      glyph: isBoss ? '👑' : baseEnemy.glyph,
      color: baseEnemy.color,
      accent: baseEnemy.accent,
      weapon: 'Claws',
      skillId: null,
      x: spot.x,
      y: spot.y,
      hp: maxHp,
      maxHp,
      mp: maxMp,
      maxMp,
      atk: Math.round(baseEnemy.atk * scale * (isBoss ? 1.8 : 1)),
      def: Math.round(baseEnemy.def * scale * (isBoss ? 1.4 : 1)),
      spd: Math.round(baseEnemy.spd + level * 0.4),
      move: baseEnemy.move,
      rangeMin: baseEnemy.rangeMin,
      rangeMax: baseEnemy.rangeMax,
      level,
      xp: baseEnemy.xp,
      acted: false,
      moved: false,
      status: []
    };
    game.units.push(enemy);
  }

  game.turn = 1;
  game.phase = 'player';
  game.selectedId = game.units.find(u => u.side === 'hero')?.id || null;
  game.cursor = { x: game.selectedUnit?.x || 2, y: game.selectedUnit?.y || 4 };
  if (game.selectedUnit) {
    game.cursor.x = game.selectedUnit.x;
    game.cursor.y = game.selectedUnit.y;
  }
  game.mode = 'move';
  game.banner = `MAP ${mapIdx + 1}: ${map.name.toUpperCase()} — ${map.objective}`;
  game.message = `Select a hero and choose move or action.`;
  game.log = [];
  pushLog(game, `Battle commenced at ${map.name}.`);
  pushLog(game, map.objective);
  pushLog(game, `Deploying 6 heroes against ${enemyCount} hostiles.`);

  game.forecast = null;
  if (game.selectedUnit) {
    updateForecast(game, game.selectedUnit);
  }

  game.screen = 'battle';
}

export function turnOrder(game) {
  const living = game.units.filter(u => u.hp > 0);
  return living.sort((a, b) => {
    if (b.spd !== a.spd) return b.spd - a.spd;
    if (a.side === 'hero' && b.side !== 'hero') return -1;
    if (b.side === 'hero' && a.side !== 'hero') return 1;
    return a.id.localeCompare(b.id);
  });
}

export function reachableTiles(game, unit) {
  if (!unit || unit.hp <= 0) return [];
  const visited = new Map();
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  visited.set(`${unit.x},${unit.y}`, 0);

  const moveLimit = unit.move;

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const curr = queue.shift();

    if (curr.cost > moveLimit) continue;

    const neighbors = [
      { x: curr.x + 1, y: curr.y },
      { x: curr.x - 1, y: curr.y },
      { x: curr.x, y: curr.y + 1 },
      { x: curr.x, y: curr.y - 1 }
    ];

    for (const n of neighbors) {
      if (n.x < 0 || n.x >= BOARD.cols || n.y < 0 || n.y >= BOARD.rows) continue;
      const tId = game.tiles[n.y][n.x];
      const terrain = TERRAIN_BY_ID[tId] || { moveCost: 1 };
      const cost = terrain.moveCost;
      if (cost >= 99) continue;

      // Cannot pass through enemy-occupied tiles
      const occupant = unitAt(game, n.x, n.y);
      if (occupant && occupant.side !== unit.side) {
        continue;
      }

      const totalCost = curr.cost + cost;
      if (totalCost <= moveLimit) {
        const key = `${n.x},${n.y}`;
        if (!visited.has(key) || visited.get(key) > totalCost) {
          visited.set(key, totalCost);
          queue.push({ x: n.x, y: n.y, cost: totalCost });
        }
      }
    }
  }

  const result = [];
  for (const [key, cost] of visited.entries()) {
    const [x, y] = key.split(',').map(Number);
    // Cannot end on occupied tile except own start
    const occupant = unitAt(game, x, y);
    if (occupant && occupant !== unit && (x !== unit.x || y !== unit.y)) {
      continue;
    }
    result.push({ x, y, cost });
  }
  return result;
}

export function attackTiles(game, unit, fromX = unit.x, fromY = unit.y, rangeMin = unit.rangeMin, rangeMax = unit.rangeMax) {
  const result = [];
  for (let y = 0; y < BOARD.rows; y++) {
    for (let x = 0; x < BOARD.cols; x++) {
      const dist = Math.abs(x - fromX) + Math.abs(y - fromY);
      if (dist >= rangeMin && dist <= rangeMax) {
        result.push({ x, y });
      }
    }
  }
  return result;
}

export function updateForecast(game, attacker, defender = null) {
  if (!attacker || attacker.hp <= 0) {
    game.forecast = null;
    return null;
  }

  if (!defender) {
    // Find nearest enemy or hero in/near range
    const opponents = game.units.filter(u => u.side !== attacker.side && u.hp > 0);
    let nearest = null;
    let minDist = 999;
    for (const opp of opponents) {
      const dist = Math.abs(opp.x - attacker.x) + Math.abs(opp.y - attacker.y);
      if (dist < minDist) {
        minDist = dist;
        nearest = opp;
      }
    }
    defender = nearest;
  }

  if (!defender) {
    game.forecast = null;
    return null;
  }

  const defTileId = game.tiles[defender.y]?.[defender.x] || 'plain';
  const defTerrain = TERRAIN_BY_ID[defTileId] || { defBonus: 0, avoidBonus: 0, name: 'Plain' };

  // Variance deterministic from ids and game rng counter
  const idHash = (attacker.id.charCodeAt(attacker.id.length - 1) + defender.id.charCodeAt(defender.id.length - 1)) % 3;
  
  const baseDmg = attacker.atk + (attacker.weapon ? 6 : 0) - defender.def - defTerrain.defBonus + idHash;
  const damage = Math.max(1, baseDmg);

  const hit = clamp(78 + (attacker.spd - defender.spd) * 2 - defTerrain.avoidBonus, 50, 98);
  const crit = clamp(10 + Math.floor(attacker.spd / 3), 0, 35);

  // Counter check
  const dist = Math.abs(defender.x - attacker.x) + Math.abs(defender.y - attacker.y);
  let counter = 0;
  let counterHit = 0;
  if (dist >= defender.rangeMin && dist <= defender.rangeMax) {
    const atkTileId = game.tiles[attacker.y]?.[attacker.x] || 'plain';
    const atkTerrain = TERRAIN_BY_ID[atkTileId] || { defBonus: 0 };
    counter = Math.max(1, defender.atk + 4 - attacker.def - atkTerrain.defBonus);
    counterHit = clamp(75 + (defender.spd - attacker.spd) * 2, 40, 95);
  }

  const lethal = defender.hp <= damage;

  game.forecast = {
    attackerId: attacker.id,
    defenderId: defender.id,
    damage,
    hit,
    crit,
    counter,
    counterHit,
    terrainName: defTerrain.name,
    lethal
  };

  return game.forecast;
}

export function forecast(game, attacker, defender) { return updateForecast(game, attacker, defender); }

export function moveUnit(game, unit, x, y) {
  if (!unit || unit.hp <= 0 || unit.moved) return false;
  const reach = reachableTiles(game, unit);
  const targetTile = reach.find(r => r.x === x && r.y === y);
  if (!targetTile) return false;

  unit.x = x;
  unit.y = y;
  unit.moved = true;
  game.cursor = { x, y };
  game.mode = 'target';

  updateForecast(game, unit);
  pushLog(game, `${unit.name} moved to (${x}, ${y}).`);
  burst(game, x, y, unit.color, 10);
  return true;
}

export function attackUnit(game, attacker, defender) {
  if (!attacker || !defender || attacker.hp <= 0 || defender.hp <= 0) return false;

  updateForecast(game, attacker, defender);
  const fc = game.forecast;
  if (!fc) return false;

  // Roll hit via game.rng
  const roll = game.rng.next() * 100;
  const isHit = roll <= fc.hit;

  if (!isHit) {
    addFloater(game, defender.x, defender.y, 'MISS', '#ffffff');
    pushLog(game, `${attacker.name} attacked ${defender.name} but missed!`);
    burst(game, defender.x, defender.y, '#ffffff', 6);
  } else {
    const isCrit = game.rng.next() * 100 <= fc.crit;
    const finalDmg = isCrit ? Math.round(fc.damage * 1.5) : fc.damage;
    defender.hp = Math.max(0, defender.hp - finalDmg);

    addFloater(game, defender.x, defender.y, `-${finalDmg}${isCrit ? '!' : ''}`, attacker.side === 'hero' ? '#ff4757' : '#ffc21f');
    pushLog(game, `${attacker.name} hit ${defender.name} for ${finalDmg} dmg${isCrit ? ' (CRIT!)' : ''}.`);
    burst(game, defender.x, defender.y, attacker.color, 16);

    if (defender.hp === 0) {
      handleUnitDeath(game, defender, attacker);
    }
  }

  // Counterattack if defender alive and in range
  if (defender.hp > 0) {
    const dist = Math.abs(defender.x - attacker.x) + Math.abs(defender.y - attacker.y);
    if (dist >= defender.rangeMin && dist <= defender.rangeMax && fc.counter > 0) {
      const counterRoll = game.rng.next() * 100;
      if (counterRoll <= fc.counterHit) {
        const cDmg = fc.counter;
        attacker.hp = Math.max(0, attacker.hp - cDmg);
        addFloater(game, attacker.x, attacker.y, `-${cDmg}`, '#ff8a1e');
        pushLog(game, `${defender.name} counterattacked for ${cDmg} dmg.`);
        burst(game, attacker.x, attacker.y, defender.color, 12);

        if (attacker.hp === 0) {
          handleUnitDeath(game, attacker, defender);
        }
      }
    }
  }

  attacker.acted = true;
  attacker.moved = true;
  game.mode = 'select';
  checkEnd(game);
  return true;
}

function handleUnitDeath(game, victim, killer) {
  pushLog(game, `${victim.name} was defeated!`);
  addFloater(game, victim.x, victim.y, 'DEFEATED', '#ff4757');
  burst(game, victim.x, victim.y, '#ff4757', 25);

  if (victim.side === 'enemy') {
    game.kills++;
    game.stats.kills++;
    const rewardGold = victim.xp || 20;
    game.gold += rewardGold;
    game.stats.goldEarned += rewardGold;

    if (killer && killer.side === 'hero') {
      killer.xp += victim.xp || 20;
      if (killer.xp >= killer.level * 40) {
        killer.level++;
        killer.maxHp += 15;
        killer.hp = Math.min(killer.maxHp, killer.hp + 25);
        killer.atk += 3;
        killer.def += 2;
        pushLog(game, `${killer.name} leveled up to Lv.${killer.level}!`);
        addFloater(game, killer.x, killer.y, 'LEVEL UP!', '#ffc21f');
      }
    }
  } else {
    game.losses++;
  }
}

export function useSkill(game, unit, target = null) {
  if (!unit || unit.hp <= 0 || unit.acted) return false;
  const skill = SKILL_BY_ID[unit.skillId] || SKILLS[0];
  if (unit.mp < skill.mp) {
    pushLog(game, `${unit.name} lacks MP for ${skill.name}.`);
    return false;
  }

  unit.mp -= skill.mp;
  unit.acted = true;
  unit.moved = true;

  pushLog(game, `${unit.name} used skill ${skill.name}!`);

  if (skill.kind === 'heal') {
    const healTarget = target || unit;
    const healAmt = skill.power + Math.round(unit.atk * 0.5);
    healTarget.hp = Math.min(healTarget.maxHp, healTarget.hp + healAmt);
    addFloater(game, healTarget.x, healTarget.y, `+${healAmt}`, '#1fd67a');
    pushLog(game, `${skill.name} restored ${healAmt} HP to ${healTarget.name}.`);
    burst(game, healTarget.x, healTarget.y, '#1fd67a', 14);
  } else if (skill.kind === 'buff') {
    unit.atk += 6;
    unit.def += 4;
    addFloater(game, unit.x, unit.y, 'BUFF!', '#ffc21f');
    pushLog(game, `${unit.name} gained heroic inspiration!`);
    burst(game, unit.x, unit.y, '#ffc21f', 14);
  } else {
    // Damage skill
    const foes = game.units.filter(u => u.side !== unit.side && u.hp > 0);
    // Find nearest foe in skill range or target
    let chosenFoe = target;
    if (!chosenFoe) {
      let minDist = 999;
      for (const f of foes) {
        const dist = Math.abs(f.x - unit.x) + Math.abs(f.y - unit.y);
        if (dist >= skill.rangeMin && dist <= skill.rangeMax && dist < minDist) {
          minDist = dist;
          chosenFoe = f;
        }
      }
    }

    if (chosenFoe) {
      const dmg = skill.power + Math.round(unit.atk * 0.8) - chosenFoe.def;
      const finalDmg = Math.max(1, dmg);
      chosenFoe.hp = Math.max(0, chosenFoe.hp - finalDmg);
      addFloater(game, chosenFoe.x, chosenFoe.y, `-${finalDmg}`, '#8b5cf6');
      pushLog(game, `${skill.name} struck ${chosenFoe.name} for ${finalDmg} damage!`);
      burst(game, chosenFoe.x, chosenFoe.y, '#8b5cf6', 18);

      if (chosenFoe.hp === 0) {
        handleUnitDeath(game, chosenFoe, unit);
      }
    } else {
      pushLog(game, `${skill.name} found no targets in range.`);
    }
  }

  game.mode = 'select';
  checkEnd(game);
  return true;
}

export function useItem(game, unit, itemIdx) {
  if (!unit || unit.hp <= 0) return false;
  const item = ITEMS[itemIdx % ITEMS.length];
  if (!item) return false;

  if (game.gold >= item.price) {
    game.gold -= item.price;
  } else {
    // Allow if carried / simple fallback
    if (itemIdx >= 4) return false;
  }

  unit.acted = true;
  unit.moved = true;

  if (item.kind === 'heal') {
    const healAmt = item.power;
    unit.hp = Math.min(unit.maxHp, unit.hp + healAmt);
    addFloater(game, unit.x, unit.y, `+${healAmt}`, '#1fd67a');
    pushLog(game, `${unit.name} used ${item.name} and recovered ${healAmt} HP.`);
  } else if (item.kind === 'mp') {
    const mpAmt = item.power;
    unit.mp = Math.min(unit.maxMp, unit.mp + mpAmt);
    addFloater(game, unit.x, unit.y, `+${mpAmt} MP`, '#1e9bff');
    pushLog(game, `${unit.name} used ${item.name} and recovered ${mpAmt} MP.`);
  } else if (item.kind === 'buff') {
    unit.atk += item.power;
    addFloater(game, unit.x, unit.y, 'ATTACK UP!', '#ff8a1e');
    pushLog(game, `${unit.name} used ${item.name} and boosted attack.`);
  } else if (item.kind === 'revive') {
    const downed = game.units.find(u => u.side === unit.side && u.hp === 0);
    if (downed) {
      downed.hp = Math.round(downed.maxHp * 0.5);
      addFloater(game, downed.x, downed.y, 'REVIVED', '#ffc21f');
      pushLog(game, `${unit.name} revived ${downed.name}!`);
    } else {
      unit.hp = Math.min(unit.maxHp, unit.hp + 50);
      pushLog(game, `${unit.name} used ${item.name}.`);
    }
  }

  burst(game, unit.x, unit.y, item.color, 12);
  game.mode = 'select';
  checkEnd(game);
  return true;
}

export function waitUnit(game, unit) {
  if (!unit || unit.hp <= 0) return false;
  unit.acted = true;
  unit.moved = true;
  pushLog(game, `${unit.name} waited.`);
  addFloater(game, unit.x, unit.y, 'WAIT', '#ffffff');

  // Auto-select next unacted hero
  const unactedHeroes = game.units.filter(u => u.side === 'hero' && u.hp > 0 && !u.acted);
  if (unactedHeroes.length > 0) {
    selectUnit(game, unactedHeroes[0]);
  } else {
    game.mode = 'select';
  }
  checkEnd(game);
  return true;
}

export function selectUnit(game, unit) {
  if (!unit) return;
  game.selectedId = unit.id;
  game.cursor.x = unit.x;
  game.cursor.y = unit.y;
  game.mode = (unit.side === 'hero' && !unit.acted) ? 'move' : 'select';
  updateForecast(game, unit);
}

export function enemyPhase(game) {
  pushLog(game, 'Enemy phase initiated.');
  const enemies = game.units.filter(u => u.side === 'enemy' && u.hp > 0);

  // Compute Dijkstra distance field from ALL living heroes over the board
  // where entering a tile costs its terrain moveCost (impassable water cost 99 = blocked, bridge passable; ignore unit occupancy for the field)
  const heroes = game.units.filter(u => u.side === 'hero' && u.hp > 0);
  const field = Array.from({ length: BOARD.rows }, () => Array(BOARD.cols).fill(Infinity));
  const queue = [];

  for (const h of heroes) {
    field[h.y][h.x] = 0;
    queue.push({ x: h.x, y: h.y, cost: 0 });
  }

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const curr = queue.shift();

    if (curr.cost > field[curr.y][curr.x]) continue;

    const neighbors = [
      { x: curr.x + 1, y: curr.y },
      { x: curr.x - 1, y: curr.y },
      { x: curr.x, y: curr.y + 1 },
      { x: curr.x, y: curr.y - 1 }
    ];

    for (const n of neighbors) {
      if (n.x < 0 || n.x >= BOARD.cols || n.y < 0 || n.y >= BOARD.rows) continue;
      const tId = game.tiles[n.y][n.x];
      const terrain = TERRAIN_BY_ID[tId] || { moveCost: 1 };
      const cost = terrain.moveCost;
      if (cost >= 99) continue;

      const totalCost = curr.cost + cost;
      if (totalCost < field[n.y][n.x]) {
        field[n.y][n.x] = totalCost;
        queue.push({ x: n.x, y: n.y, cost: totalCost });
      }
    }
  }

  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const currentHeroes = game.units.filter(u => u.side === 'hero' && u.hp > 0);
    if (currentHeroes.length === 0) break;

    const reach = reachableTiles(game, enemy);
    let bestTile = { x: enemy.x, y: enemy.y };
    let bestFieldDist = field[enemy.y]?.[enemy.x] ?? Infinity;

    for (const rt of reach) {
      const fDist = field[rt.y]?.[rt.x] ?? Infinity;
      if (fDist < bestFieldDist) {
        bestFieldDist = fDist;
        bestTile = rt;
      } else if (fDist === bestFieldDist) {
        // Tie-break: a tile from which a hero is within the enemy attack range wins; then lower Manhattan distance
        const rtInRange = currentHeroes.some(h => {
          const d = Math.abs(h.x - rt.x) + Math.abs(h.y - rt.y);
          return d >= enemy.rangeMin && d <= enemy.rangeMax;
        });
        const bestInRange = currentHeroes.some(h => {
          const d = Math.abs(h.x - bestTile.x) + Math.abs(h.y - bestTile.y);
          return d >= enemy.rangeMin && d <= enemy.rangeMax;
        });

        if (rtInRange && !bestInRange) {
          bestTile = rt;
        } else if (rtInRange === bestInRange) {
          const currManhattan = Math.min(...currentHeroes.map(h => Math.abs(h.x - rt.x) + Math.abs(h.y - rt.y)));
          const bestManhattan = Math.min(...currentHeroes.map(h => Math.abs(h.x - bestTile.x) + Math.abs(h.y - bestTile.y)));
          if (currManhattan < bestManhattan) {
            bestTile = rt;
          }
        }
      }
    }

    if (bestTile.x !== enemy.x || bestTile.y !== enemy.y) {
      enemy.x = bestTile.x;
      enemy.y = bestTile.y;
    }

    // After moving, attack the nearest hero in range if any (not only the previously nearest)
    let nearestHero = null;
    let minDist = 999;
    for (const h of currentHeroes) {
      const dist = Math.abs(h.x - enemy.x) + Math.abs(h.y - enemy.y);
      if (dist < minDist) {
        minDist = dist;
        nearestHero = h;
      }
    }

    if (nearestHero) {
      const finalDist = Math.abs(nearestHero.x - enemy.x) + Math.abs(nearestHero.y - enemy.y);
      if (finalDist >= enemy.rangeMin && finalDist <= enemy.rangeMax) {
        attackUnit(game, enemy, nearestHero);
      }
    }

    enemy.acted = true;
    enemy.moved = true;
  }
}

export function endPlayerTurn(game) {
  game.phase = 'enemy';
  game.banner = 'ENEMY PHASE';
  pushLog(game, '--- Enemy Phase ---');

  // Reset enemy acted flags
  for (const u of game.units) {
    if (u.side === 'enemy') {
      u.acted = false;
      u.moved = false;
    }
  }

  enemyPhase(game);

  // Check end after enemy phase
  if (checkEnd(game) !== 'battle') {
    return;
  }

  // Next player turn
  game.turn++;
  game.phase = 'player';
  game.banner = `PLAYER PHASE — TURN ${game.turn}`;
  pushLog(game, `--- Player Turn ${game.turn} ---`);

  for (const u of game.units) {
    if (u.side === 'hero') {
      u.acted = false;
      u.moved = false;
      // Fort healing (+4 HP)
      const tId = game.tiles[u.y]?.[u.x] || 'plain';
      const terrain = TERRAIN_BY_ID[tId];
      if (terrain && terrain.heal > 0) {
        u.hp = Math.min(u.maxHp, u.hp + terrain.heal);
        addFloater(game, u.x, u.y, `+${terrain.heal}`, '#1fd67a');
        pushLog(game, `${u.name} healed ${terrain.heal} HP on fortress.`);
      }
    }
  }

  const firstHero = game.units.find(u => u.side === 'hero' && u.hp > 0);
  if (firstHero) {
    selectUnit(game, firstHero);
  }
}

export function checkEnd(game) {
  const livingHeroes = game.units.filter(u => u.side === 'hero' && u.hp > 0);
  const livingEnemies = game.units.filter(u => u.side === 'enemy' && u.hp > 0);

  if (livingEnemies.length === 0) {
    game.screen = 'victory';
    game.stats.wins++;
    const map = currentMap(game);
    game.gold += map.reward;
    game.stats.goldEarned += map.reward;
    game.unlocked = Math.max(game.unlocked, game.mapIdx + 2);
    if (game.unlocked > 24) game.unlocked = 24;
    if (!game.cleared.includes(game.mapIdx)) {
      game.cleared.push(game.mapIdx);
    }
    game.banner = `VICTORY! Map ${game.mapIdx + 1} Cleared!`;
    pushLog(game, `Victory! Earned ${map.reward} gold.`);
    return 'victory';
  }

  if (livingHeroes.length === 0) {
    game.screen = 'defeat';
    game.banner = 'DEFEAT — All Heroes Fallen';
    pushLog(game, 'Defeat. All heroes have fallen.');
    return 'defeat';
  }

  return 'battle';
}

export function updateGame(game, dt) {
  game.animT += dt;

  // Update particles
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.t -= dt;
    if (p.t <= 0) {
      game.particles.splice(i, 1);
    }
  }

  // Update floaters
  for (let i = game.floaters.length - 1; i >= 0; i--) {
    const f = game.floaters[i];
    f.y -= 25 * dt;
    f.t -= dt;
    if (f.t <= 0) {
      game.floaters.splice(i, 1);
    }
  }
}

export function serializeGame(game) {
  const plain = {
    seed: game.seed,
    rngCounter: game.rng.counter,
    screen: game.screen,
    mapIdx: game.mapIdx,
    unlocked: game.unlocked,
    cleared: game.cleared,
    gold: game.gold,
    turn: game.turn,
    phase: game.phase,
    selectedId: game.selectedId,
    cursor: game.cursor,
    mode: game.mode,
    units: game.units,
    tiles: game.tiles,
    log: game.log,
    banner: game.banner,
    message: game.message,
    kills: game.kills,
    losses: game.losses,
    help: game.help,
    stats: game.stats
  };
  return JSON.stringify(plain);
}

export function deserializeGame(str) {
  try {
    const data = JSON.parse(str);
    const game = newGame(data.seed);
    game.mapIdx = data.mapIdx;
    game.unlocked = data.unlocked;
    game.cleared = data.cleared;
    game.gold = data.gold;
    game.turn = data.turn;
    game.phase = data.phase;
    game.selectedId = data.selectedId;
    game.cursor = data.cursor;
    game.mode = data.mode;
    game.units = data.units;
    game.tiles = data.tiles;
    game.log = data.log;
    game.banner = data.banner;
    game.message = data.message;
    game.kills = data.kills;
    game.losses = data.losses;
    game.help = data.help;
    game.stats = data.stats;
    game.screen = data.screen;

    // Recreate RNG and advance counter
    const rng = createRandom(data.seed);
    for (let i = 0; i < data.rngCounter; i++) {
      rng.next();
    }
    game.rng = rng;
    game.rngCounter = data.rngCounter;

    return game;
  } catch (err) {
    return null;
  }
}
