import { startMap, updateForecast, livingUnits, unitAt } from './engine.js';

export function stageShot(name, game) {
  try {
    startMap(game, 0);
  } catch (e) {
    // Guard
  }

  const helperRichBattle = (g, mapIdx) => {
    try {
      startMap(g, mapIdx);
    } catch (e) {}
    g.screen = 'battle';
    g.gold = 486;
    g.turn = 4;
    g.kills = 3;
    g.stats = { battles: 4, wins: 3, kills: 12, goldEarned: 1450 };

    // Heroes hp varied
    const heroes = g.units.filter(u => u.side === 'hero' && u.hp > 0);
    if (heroes.length > 0) {
      heroes[0].hp = Math.round(heroes[0].maxHp * 0.6);
      heroes[0].acted = true;
      heroes[0].moved = true;
    }
    if (heroes.length > 1) {
      heroes[1].hp = heroes[1].maxHp;
    }

    // Enemies hp varied
    const enemies = g.units.filter(u => u.side === 'enemy' && u.hp > 0);
    if (enemies.length > 0) {
      enemies[0].hp = Math.round(enemies[0].maxHp * 0.4);
    }
    if (enemies.length > 1) {
      enemies[1].hp = Math.round(enemies[1].maxHp * 0.7);
    }
    if (enemies.length > 2) {
      enemies[2].hp = enemies[2].maxHp; // boss full
    }

    // Select hero with good range (mage/archer if present else first)
    let chosenHero = heroes.find(h => h.kindId === 'mage' || h.kindId === 'archer') || heroes[0];
    if (chosenHero && enemies.length > 0) {
      chosenHero.x = 6;
      chosenHero.y = 4;
      enemies[0].x = 7;
      enemies[0].y = 4;
      if (enemies.length > 1) {
        enemies[1].x = 6;
        enemies[1].y = 5;
      }
      g.selectedId = chosenHero.id;
      g.cursor = { x: enemies[0].x, y: enemies[0].y };
      g.mode = 'target';
      updateForecast(g, chosenHero, enemies[0]);
    }

    g.log = [
      'Battle commenced at tactical front.',
      'Heroes secured defensive positioning.',
      'Enemy vanguard forces engaged.',
      'Awaiting decisive commander order.'
    ];

    // Particles deterministic confetti
    g.particles = [];
    for (let i = 0; i < 40; i++) {
      const colors = ['#ffc21f', '#ff4757', '#1e9bff', '#1fd67a', '#8b5cf6', '#ff6bcd'];
      g.particles.push({
        x: (i * 173) % 780 + 20,
        y: 80 + (i * 97) % 500,
        vx: 0,
        vy: 0,
        color: colors[i % colors.length],
        t: 0.9,
        size: 3 + (i % 5)
      });
    }

    // Floaters
    g.floaters = [
      { x: 430, y: 220, text: '-14 CRIT!', color: '#ffc21f', t: 0.8 },
      { x: 560, y: 300, text: '+6 HP', color: '#1fd67a', t: 0.7 }
    ];
  };

  if (name === 'cover') {
    helperRichBattle(game, 1);
    game.banner = '⚑ DEFEAT THE ENEMY FORCE!';
    game.phase = 'player';
    game.message = 'Position units and command the vanguard.';
    game.mode = 'target';
    if (game.forecast && game.forecast.defender) {
      game.cursor = { x: game.forecast.defender.x, y: game.forecast.defender.y };
    }
  } else if (name === 'attack') {
    helperRichBattle(game, 7);
    game.banner = game.forecast ? ('DAMAGE FORECAST — ' + game.forecast.damage + ' DMG · ' + game.forecast.hit + '% HIT') : 'DAMAGE FORECAST — 18 DMG · 92% HIT';
    game.message = 'Attack targeted hostile unit.';
    game.mode = 'target';
    if (game.forecast && game.forecast.defender) {
      game.cursor = { x: game.forecast.defender.x, y: game.forecast.defender.y };
    }
  } else if (name === 'campaign') {
    try {
      startMap(game, 5);
    } catch (e) {}
    game.screen = 'campaign';
    game.unlocked = 13;
    game.cleared = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    game.gold = 1240;
    game.stats = { battles: 12, wins: 9, kills: 61, goldEarned: 3400 };
    game.banner = 'CAMPAIGN STAGE MAP 6';
    game.message = 'Select map to deploy tactical forces.';
    game.particles = [];
    game.floaters = [];
  } else if (name === 'victory') {
    helperRichBattle(game, 11);
    game.screen = 'victory';
    game.forecast = null;
    game.turn = 7;
    game.kills = 9;
    game.gold = 1710;
    game.banner = 'VICTORY!';
    game.message = 'Enemy force completely routed.';

    // Remove all but 0 enemies (hp=0) - keep units array
    for (const u of game.units) {
      if (u.side === 'enemy') {
        u.hp = 0;
      }
    }

    // 60 confetti particles
    game.particles = [];
    for (let i = 0; i < 60; i++) {
      const colors = ['#ffc21f', '#ff4757', '#1e9bff', '#1fd67a', '#8b5cf6', '#ff6bcd', '#22d3ee'];
      game.particles.push({
        x: (i * 137) % 1240 + 20,
        y: 60 + (i * 83) % 600,
        vx: 0,
        vy: 0,
        color: colors[i % colors.length],
        t: 1.0,
        size: 3 + (i % 6)
      });
    }
  } else {
    helperRichBattle(game, 0);
  }
}
