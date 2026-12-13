import {
  VIEW,
  FONT,
  PALETTE,
  BIOMES,
  TERRAIN_BY_ID,
  BOARD,
  tileRect,
  tileCenter,
  BUTTONS,
  panelRect,
  mapNodeRect,
  turnChipRect,
  SCOPE_TEXT,
  clamp,
  inRect
} from './config.js';
import { MAPS, CLASSES, SKILL_BY_ID, ITEMS, COUNTS } from './data.js';
import {
  currentMap,
  selectedUnit,
  turnOrder,
  reachableTiles,
  attackTiles,
  livingUnits
} from './engine.js';

export function getValidGlyph(glyph, name, side) {
  if (glyph && glyph.length === 1 && glyph.charCodeAt(0) >= 32 && glyph.charCodeAt(0) <= 126) {
    return glyph.toUpperCase();
  }
  if (side === 'enemy' && name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2 && parts[1].length > 0) {
      return parts[1][0].toUpperCase();
    }
  }
  if (name && name.length > 0) {
    return name[0].toUpperCase();
  }
  return '?';
}

export function rr(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.beginPath();
    const radius = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

export function drawChip(ctx, x, y, w, h, text, color, bg = PALETTE.ink) {
  ctx.save();
  rr(ctx, x, y, w, h, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = color;
  ctx.stroke();

  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2);
  ctx.restore();
}

export function drawBar(ctx, x, y, w, h, val, max, color, bg = '#222') {
  ctx.save();
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();

  const frac = clamp(val / Math.max(1, max), 0, 1);
  if (frac > 0) {
    const innerW = Math.max(h, (w - 2) * frac);
    rr(ctx, x + 1, y + 1, innerW, h - 2, (h - 2) / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, curY);
      line = words[n] + ' ';
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, curY);
}

export function drawScene(ctx, game) {
  ctx.save();
  const map = currentMap(game);
  const biome = BIOMES.find(b => b.id === map.biome) || BIOMES[0];

  // 1. Sky gradient background
  const grad = ctx.createLinearGradient(0, 0, 0, 676);
  grad.addColorStop(0, biome.sky[0]);
  grad.addColorStop(1, biome.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, 676);

  // Decorative silhouettes at edges
  ctx.fillStyle = 'rgba(23, 58, 77, 0.15)';
  ctx.beginPath();
  ctx.moveTo(0, 676);
  ctx.lineTo(0, 520);
  ctx.lineTo(120, 580);
  ctx.lineTo(260, 500);
  ctx.lineTo(400, 600);
  ctx.lineTo(600, 510);
  ctx.lineTo(800, 590);
  ctx.lineTo(1000, 520);
  ctx.lineTo(1150, 580);
  ctx.lineTo(VIEW.w, 500);
  ctx.lineTo(VIEW.w, 676);
  ctx.closePath();
  ctx.fill();

  // Decorative sun
  ctx.save();
  ctx.fillStyle = biome.accent || PALETTE.gold;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(1100, 100, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Draw Screen Content
  if (game.screen === 'title') {
    drawTitleScreen(ctx, game);
  } else if (game.screen === 'campaign') {
    drawCampaignScreen(ctx, game);
  } else if (game.screen === 'victory') {
    drawBattleScreen(ctx, game);
    drawVictoryScreen(ctx, game);
  } else if (game.screen === 'defeat') {
    drawBattleScreen(ctx, game);
    drawDefeatScreen(ctx, game);
  } else {
    drawBattleScreen(ctx, game);
  }

  // Footer strip y676..720
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 676, VIEW.w, 44);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUNBANNER TACTICS', 24, 698);

  ctx.textAlign = 'center';
  ctx.fillText(SCOPE_TEXT || 'BRIGHT SATURATED TURN-BASED TACTICS', VIEW.w / 2, 698);

  ctx.restore();
}

function drawTitleScreen(ctx, game) {
  // Mini colorful grid preview with units in background center
  ctx.save();
  ctx.translate(VIEW.w / 2 - 240, 160);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  rr(ctx, 0, 0, 480, 260, 12);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  // Mini board preview
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 7; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(31, 214, 122, 0.4)' : 'rgba(142, 230, 58, 0.4)';
      ctx.fillRect(20 + c * 60, 20 + r * 50, 56, 46);
    }
  }

  // Mini units
  drawUnitToken(ctx, 50, 45, 18, { color: PALETTE.red, accent: PALETTE.gold, glyph: 'K', kindId: 'knight', side: 'hero', level: 5 });
  drawUnitToken(ctx, 170, 95, 18, { color: PALETTE.teal, accent: PALETTE.white, glyph: 'A', kindId: 'archer', side: 'hero', level: 4 });
  drawUnitToken(ctx, 290, 45, 18, { color: PALETTE.purple, accent: PALETTE.cyan, glyph: 'M', kindId: 'mage', side: 'hero', level: 6 });
  drawUnitToken(ctx, 380, 180, 18, { color: PALETTE.red, accent: PALETTE.orange, glyph: 'E', kindId: 'knight', side: 'enemy', level: 5, boss: true });
  ctx.restore();

  // Big Title
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 54px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUNBANNER TACTICS', VIEW.w / 2, 90);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('BRIGHT SATURATED TURN-BASED TACTICS', VIEW.w / 2, 134);

  // START BATTLE / CONTINUE buttons
  const nb = BUTTONS.newGame;
  const cb = BUTTONS.continueGame;

  // START BATTLE button
  ctx.save();
  rr(ctx, nb.x, nb.y, nb.w, nb.h, 12);
  const grad = ctx.createLinearGradient(nb.x, nb.y, nb.x, nb.y + nb.h);
  grad.addColorStop(0, PALETTE.gold);
  grad.addColorStop(1, PALETTE.orange);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.white;
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(nb.label, nb.x + nb.w / 2, nb.y + nb.h / 2);
  ctx.restore();

  // CONTINUE button
  ctx.save();
  rr(ctx, cb.x, cb.y, cb.w, cb.h, 10);
  ctx.fillStyle = PALETTE.teal;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.white;
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cb.label, cb.x + cb.w / 2, cb.y + cb.h / 2);
  ctx.restore();
}

function drawCampaignScreen(ctx, game) {
  ctx.save();
  // Header
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 32px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('CAMPAIGN — 24 MAPS · 4 BIOMES', 30, 24);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(`Cleared ${game.cleared ? game.cleared.length : 0}/24 · Gold ${game.gold}`, VIEW.w - 30, 30);

  // 24 map nodes
  for (let i = 0; i < 24; i++) {
    const r = mapNodeRect(i);
    const mapData = MAPS[i] || MAPS[0];
    const biome = BIOMES.find(b => b.id === mapData.biome) || BIOMES[0];
    const isCleared = game.cleared && game.cleared.includes(i);
    const isCurrent = game.mapIdx === i;
    const isLocked = i > (game.unlocked || 1) - 1;

    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    if (isLocked) {
      ctx.fillStyle = 'rgba(23, 58, 77, 0.6)';
    } else {
      ctx.fillStyle = biome.groundA;
    }
    ctx.fill();

    ctx.lineWidth = isCurrent ? 3 : 1.5;
    ctx.strokeStyle = isCurrent ? PALETTE.gold : (isLocked ? '#444' : biome.accent);
    ctx.stroke();

    if (isLocked) {
      ctx.fillStyle = PALETTE.white;
      ctx.font = `bold 18px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`⚷ MAP ${i + 1}`, r.x + r.w / 2, r.y + r.h / 2);
    } else {
      ctx.fillStyle = PALETTE.paper;
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`${i + 1}. ${mapData.name}`, r.x + r.w / 2, r.y + 8);

      ctx.fillStyle = PALETTE.gold;
      ctx.font = `11px ${FONT}`;
      ctx.fillText(biome.name, r.x + r.w / 2, r.y + 30);

      ctx.fillStyle = PALETTE.white;
      ctx.font = `11px ${FONT}`;
      ctx.fillText(`Enemies: ${mapData.enemyCount || 4} · ⛃ ${mapData.reward || 100}`, r.x + r.w / 2, r.y + 52);

      if (isCleared) {
        ctx.fillStyle = PALETTE.gold;
        ctx.font = `bold 16px ${FONT}`;
        ctx.fillText('★ CLEARED', r.x + r.w / 2, r.y + 72);
      }
    }
    ctx.restore();
  }

  // BACK button
  const bb = BUTTONS.back;
  ctx.save();
  rr(ctx, bb.x, bb.y, bb.w, bb.h, 10);
  ctx.fillStyle = PALETTE.purple;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.white;
  ctx.stroke();

  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bb.label, bb.x + bb.w / 2, bb.y + bb.h / 2);
  ctx.restore();

  ctx.restore();
}

function drawBattleScreen(ctx, game) {
  ctx.save();
  const map = currentMap(game);
  const biome = BIOMES.find(b => b.id === map.biome) || BIOMES[0];
  const heroesAlive = livingUnits(game, 'hero').length;
  const enemiesAlive = livingUnits(game, 'enemy').length;
  const sel = selectedUnit(game);
  const reach = sel && game.mode === 'move' ? reachableTiles(game, sel) : [];
  const att = sel && game.mode === 'attack' ? attackTiles(game, sel) : [];

  // Top HUD bar y20..62
  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(20, 12, 784, 46);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.gold;
  ctx.strokeRect(20, 12, 784, 46);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUNBANNER', 32, 35);

  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText(`${map.name} (${biome.name}) · TURN ${game.turn}`, 160, 35);

  // Phase pill
  const isPlayer = game.phase === 'player';
  const pillColor = isPlayer ? PALETTE.green : PALETTE.red;
  const pillText = isPlayer ? 'PLAYER PHASE' : 'ENEMY PHASE';
  drawChip(ctx, 430, 20, 130, 30, pillText, pillColor);

  // Counts & Objective
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText(`Heroes: ${heroesAlive}`, 576, 27);

  ctx.fillStyle = PALETTE.red;
  ctx.fillText(`Enemies: ${enemiesAlive}`, 576, 45);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `italic 12px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('⚑ Defeat all enemies!', 790, 35);
  ctx.restore();

  // Turn-order ribbon y60..100 (drawn above board or beside)
  // Let's place turn order ribbon at top or right under HUD
  drawTurnOrderRibbon(ctx, game);

  // Board drawing (x: 20, y: 110, cols: 13, rows: 9, tile: 44 or 46 to fit)
  // Wait, config BOARD is x:20, y:66, cols:13, rows:9, tile:60 ? Let's check BOARD dimensions.
  // BOARD.tile = 60 means 13*60 = 780 width, 9*60 = 540 height.
  // If top HUD is y12..58, board at y66 might overlap or touch. Let's adjust BOARD y or render appropriately.
  // Actually BOARD is defined in config. Let's use BOARD.x, BOARD.y etc.
  
  // Render Board Tiles
  for (let r = 0; r < BOARD.rows; r++) {
    for (let c = 0; c < BOARD.cols; c++) {
      const tr = tileRect(c, r);
      const tId = game.tiles[r] && game.tiles[r][c] ? game.tiles[r][c] : 'plain';
      const terrain = TERRAIN_BY_ID[tId] || TERRAIN_BY_ID['plain'];

      // Checker ground
      const isAlt = (r + c) % 2 === 0;
      ctx.fillStyle = isAlt ? biome.groundA : biome.groundB;
      ctx.fillRect(tr.x, tr.y, tr.w, tr.h);

      // Terrain specific drawing
      drawTerrainIcon(ctx, tr.x, tr.y, tr.w, tr.h, tId, terrain);

      // Grid lines white alpha
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tr.x, tr.y, tr.w, tr.h);

      // Coordinates letters/numbers on edges small
      if (r === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = `10px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(String.fromCharCode(65 + c), tr.x + tr.w / 2, tr.y);
      }
      if (c === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = `10px ${FONT}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(r + 1), tr.x + 2, tr.y + tr.h / 2);
      }
    }
  }

  // Reachable tiles & Attack tiles (always draw reachableTiles when selected unit is a living hero and not acted, and always draw attackTiles)
  if (sel && sel.side === 'hero' && sel.hp > 0 && !sel.acted) {
    const allReach = reachableTiles(game, sel);
    for (const t of allReach) {
      const tr = tileRect(t.x, t.y);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.50)';
      ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
      ctx.fillStyle = PALETTE.white;
      ctx.beginPath();
      ctx.arc(tr.x + tr.w / 2, tr.y + tr.h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Attack tiles (always draw attackTiles if selected hero)
  if (sel && sel.side === 'hero' && sel.hp > 0) {
    const allAtt = attackTiles(game, sel);
    for (const t of allAtt) {
      const tr = tileRect(t.x, t.y);
      ctx.fillStyle = 'rgba(255, 71, 87, 0.38)';
      ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
      ctx.lineWidth = 2;
      ctx.strokeStyle = PALETTE.red;
      ctx.strokeRect(tr.x, tr.y, tr.w, tr.h);
    }
  }

  // Path hint (dashed gold line from selected unit to cursor tile)
  if (sel && game.cursor) {
    const startCenter = tileCenter(sel.x, sel.y);
    const cursorCenter = tileCenter(game.cursor.x, game.cursor.y);
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([6, 4]);
    ctx.moveTo(startCenter.x, startCenter.y);
    ctx.lineTo(cursorCenter.x, cursorCenter.y);
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.gold;
    ctx.stroke();
    ctx.restore();

    // Cursor tile white/gold thick outline
    const cr = tileRect(game.cursor.x, game.cursor.y);
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.gold;
    ctx.strokeRect(cr.x, cr.y, cr.w, cr.h);
    ctx.restore();
  }

  // Units drawing
  for (const u of game.units) {
    if (u.hp <= 0) continue;
    const center = tileCenter(u.x, u.y);
    const isSel = sel && sel.id === u.id;
    drawUnitToken(ctx, center.x, center.y, 24, u, isSel);
  }

  // Particles & Floatings
  if (game.particles) {
    for (const p of game.particles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size || 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (game.floaters) {
    for (const f of game.floaters) {
      ctx.save();
      ctx.font = `bold 13px ${FONT}`;
      const metrics = ctx.measureText(f.text);
      const tw = metrics.width + 16;
      const th = 24;
      const fx = f.x;
      const fy = f.y - (1 - f.t) * 30;

      // semi-transparent ink pill background with gold border, text centred in pill
      rr(ctx, fx - tw / 2, fy - th / 2, tw, th, 12);
      ctx.fillStyle = 'rgba(23, 58, 77, 0.85)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = PALETTE.gold;
      ctx.stroke();

      ctx.fillStyle = f.color || PALETTE.white;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.text, fx, fy);
      ctx.restore();
    }
  }

  // Banner if present
  if (game.banner) {
    ctx.save();
    ctx.fillStyle = 'rgba(23, 58, 77, 0.85)';
    rr(ctx, 200, 120, 412, 44, 8);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.gold;
    ctx.stroke();

    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.banner, 200 + 206, 120 + 22);
    ctx.restore();
  }

  // Right Panel (panelRect)
  drawRightPanel(ctx, game);

  // Bottom Buttons & Hint line
  drawBottomControls(ctx, game);

  ctx.restore();
}

function drawTurnOrderRibbon(ctx, game) {
  const order = turnOrder ? turnOrder(game) : (game.units || []).slice(0, 12);
  ctx.save();
  // ink background rect x812 y12 w448 h46 with gold border
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(812, 12, 448, 46);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.gold;
  ctx.strokeRect(812, 12, 448, 46);

  // label 'TURN ORDER' at left inside (x822, small bold gold, two words may stack or fit at 11px)
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TURN', 822, 27);
  ctx.fillText('ORDER', 822, 41);

  // up to 12 unit chips in a row starting x~892 with 30px spacing, circle r13
  let startX = 892;
  const maxChips = Math.min(order.length, 12);
  for (let i = 0; i < maxChips; i++) {
    const u = order[i];
    const isHero = u.side === 'hero';
    const isSel = game.selectedId === u.id;
    const cx = startX + i * 30;
    const cy = 35;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fillStyle = u.color || (isHero ? PALETTE.teal : PALETTE.red);
    ctx.fill();
    ctx.lineWidth = isSel ? 3 : 1.5;
    ctx.strokeStyle = isSel ? PALETTE.gold : (isHero ? PALETTE.teal : PALETTE.red);
    ctx.stroke();

    ctx.fillStyle = PALETTE.white;
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getValidGlyph(u.glyph, u.name, u.side), cx, cy);

    if (u.acted) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.red;
      ctx.font = `bold 12px ${FONT}`;
      ctx.fillText('✕', cx, cy);
    }

    // tiny HP bar under each chip
    const hpFrac = clamp((u.hp || 1) / Math.max(1, u.maxHp || 100), 0, 1);
    drawBar(ctx, cx - 12, cy + 15, 24, 3, u.hp, u.maxHp || 100, hpFrac > 0.3 ? PALETTE.green : PALETTE.red);

    ctx.restore();
  }
  ctx.restore();
}

function drawTerrainIcon(ctx, x, y, w, h, tId, terrain) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;

  if (tId === 'forest') {
    // 3 green triangles + trunks
    ctx.fillStyle = '#0b5e8c';
    ctx.fillRect(cx - 3, cy + 2, 6, 12);
    ctx.fillStyle = '#1fd67a';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx - 14, cy + 6);
    ctx.lineTo(cx + 14, cy + 6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 4);
    ctx.lineTo(cx - 22, cy + 14);
    ctx.lineTo(cx + 2, cy + 14);
    ctx.closePath();
    ctx.fill();
  } else if (tId === 'hill') {
    // Amber mound arcs
    ctx.strokeStyle = '#ff8a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 20, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 8, cy + 12, 14, Math.PI, 0, false);
    ctx.stroke();
  } else if (tId === 'water') {
    // Blue waves
    ctx.strokeStyle = '#1e9bff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 4);
    ctx.quadraticCurveTo(cx - 8, cy - 12, cx, cy - 4);
    ctx.quadraticCurveTo(cx + 8, cy + 4, cx + 16, cy - 4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 8);
    ctx.quadraticCurveTo(cx - 8, cy, cx, cy + 8);
    ctx.quadraticCurveTo(cx + 8, cy + 16, cx + 16, cy + 8);
    ctx.stroke();
  } else if (tId === 'fort') {
    // Stone/gold battlements
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(cx - 18, cy - 12, 36, 24);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(cx - 18, cy - 18, 8, 8);
    ctx.fillRect(cx - 4, cy - 18, 8, 8);
    ctx.fillRect(cx + 10, cy - 18, 8, 8);
  } else if (tId === 'sand') {
    // Dots
    ctx.fillStyle = '#ffc21f';
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        ctx.beginPath();
        ctx.arc(cx + i * 12, cy + j * 12, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (tId === 'crystal') {
    // Violet shards
    ctx.fillStyle = '#ff6bcd';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx - 8, cy);
    ctx.lineTo(cx, cy + 16);
    ctx.lineTo(cx + 8, cy);
    ctx.closePath();
    ctx.fill();
  } else if (tId === 'bridge') {
    // Planks
    ctx.fillStyle = '#173a4d';
    ctx.fillRect(cx - 24, cy - 16, 48, 32);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    for (let i = -16; i <= 16; i += 8) {
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + i);
      ctx.lineTo(cx + 24, cy + i);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawUnitToken(ctx, x, y, r, u, isSelected = false) {
  ctx.save();
  const isHero = u.side === 'hero';

  // Selected pulsing gold ring + corner brackets
  if (isSelected) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(x, y, r + 6, 0, Math.PI * 2);
    ctx.stroke();
    // Brackets
    const bsz = r + 10;
    ctx.strokeRect(x - bsz, y - bsz, bsz * 2, bsz * 2);
    ctx.restore();
  }

  // Token circle radial-ish two-tone fill
  const grad = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, r);
  grad.addColorStop(0, u.accent || PALETTE.white);
  grad.addColorStop(1, u.color || (isHero ? PALETTE.teal : PALETTE.red));

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = isHero ? PALETTE.teal : PALETTE.red;
  ctx.stroke();

  // Glyph letter bold white centre
  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getValidGlyph(u.glyph, u.name, u.side), x, y);

  // Side banner triangle (teal heroes left-pointing, red enemies right-pointing)
  ctx.fillStyle = isHero ? PALETTE.teal : PALETTE.red;
  ctx.beginPath();
  if (isHero) {
    ctx.moveTo(x - r - 6, y - 6);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - r - 6, y + 6);
  } else {
    ctx.moveTo(x + r + 6, y - 6);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r + 6, y + 6);
  }
  ctx.closePath();
  ctx.fill();

  // Boss crown ★
  if (u.boss) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText('★', x, y - r - 10);
  }

  // Level badge 'Lv n' & HP bar under token
  const hpFrac = clamp((u.hp || 1) / Math.max(1, u.maxHp || 100), 0, 1);
  drawBar(ctx, x - r, y + r + 4, r * 2, 6, u.hp, u.maxHp || 100, hpFrac > 0.3 ? PALETTE.green : PALETTE.red);

  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`Lv ${u.level || 1}`, x, y + r + 12);

  // Acted units desaturated overlay + 'DONE' tag
  if (u.acted) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    drawChip(ctx, x - 22, y - 10, 44, 20, 'DONE', PALETTE.red, PALETTE.ink);
  }

  ctx.restore();
}

function drawRightPanel(ctx, game) {
  const p = panelRect();
  ctx.save();
  // Panel background
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.gold;
  ctx.strokeRect(p.x, p.y, p.w, p.h);

  // Objective banner at panel top
  ctx.fillStyle = 'rgba(255, 194, 31, 0.150)';
  ctx.fillRect(p.x + 10, p.y + 10, p.w - 20, 32);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚑ Defeat the enemy force!', p.x + p.w / 2, p.y + 26);

  // Selected hero card / info
  const sel = selectedUnit(game);
  if (sel && sel.side === 'hero') {
    // Hero details
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`${sel.name} (${sel.kindId.toUpperCase()})`, p.x + 16, p.y + 54);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(`Level ${sel.level || 1} · ${sel.weapon || 'Weapon'}`, p.x + 16, p.y + 76);

    // HP / MP bars
    ctx.fillStyle = PALETTE.white;
    ctx.font = `12px ${FONT}`;
    ctx.fillText(`HP: ${sel.hp}/${sel.maxHp}`, p.x + 16, p.y + 98);
    drawBar(ctx, p.x + 120, p.y + 100, 140, 10, sel.hp, sel.maxHp, PALETTE.green);

    ctx.fillText(`MP: ${sel.mp || 50}/${sel.maxMp || 100}`, p.x + 16, p.y + 118);
    drawBar(ctx, p.x + 120, p.y + 120, 140, 10, sel.mp || 50, sel.maxMp || 100, PALETTE.blue);

    // Stat chips
    const stats = [
      `ATK ${sel.atk}`,
      `DEF ${sel.def}`,
      `SPD ${sel.spd}`,
      `MOV ${sel.move}`,
      `RNG ${sel.rangeMin}-${sel.rangeMax}`
    ];
    let sx = p.x + 16;
    let sy = p.y + 142;
    for (const st of stats) {
      drawChip(ctx, sx, sy, 76, 26, st, PALETTE.gold, 'rgba(255,255,255,0.08)');
      sx += 82;
      if (sx > p.x + p.w - 80) {
        sx = p.x + 16;
        sy += 30;
      }
    }
  } else {
    // Prompt to select hero
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Select a Hero unit to command', p.x + p.w / 2, p.y + 100);
  }

  // DAMAGE FORECAST box
  const fY = p.y + 224;
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  rr(ctx, p.x + 12, fY, p.w - 24, 96, 8);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('DAMAGE FORECAST', p.x + 24, fY + 8);

  if (!game.forecast) {
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `italic 12px ${FONT}`;
    ctx.fillText('Select a target in the red ring', p.x + 24, fY + 34);
  } else {
    const f = game.forecast;
    const attackerObj = game.units.find(u => u.id === f.attackerId);
    const defenderObj = game.units.find(u => u.id === f.defenderId);
    const attackerName = attackerObj ? attackerObj.name : (sel?.name || 'Hero');
    const defenderName = defenderObj ? defenderObj.name : 'Enemy';

    ctx.fillStyle = PALETTE.white;
    ctx.font = `12px ${FONT}`;
    ctx.fillText(`${attackerName} → ${defenderName}`, p.x + 24, fY + 28);

    ctx.fillStyle = PALETTE.red;
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(`DMG ${f.damage}`, p.x + 24, fY + 48);

    ctx.fillStyle = PALETTE.teal;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(`HIT ${f.hit}% · CRIT ${f.crit}%`, p.x + 24 + 180, fY + 52);

    ctx.fillStyle = PALETTE.paper;
    ctx.font = `11px ${FONT}`;
    ctx.fillText(`Counter ${f.counter || 0} · Terrain: ${f.terrainName || 'Plain'}`, p.x + 24, fY + 74);

    if (f.lethal) {
      drawChip(ctx, p.x + p.w - 110, fY + 48, 90, 26, 'LETHAL!', PALETTE.red, PALETTE.ink);
    }
  }

  // ENEMY FORCE list: at most 6 enemy rows with 17px row height, then if more enemies exist a '+N more enemies' line; log box starts below list with no overlap
  const eY = p.y + 328;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ENEMY FORCE', p.x + 16, eY);

  const allEnemies = livingUnits(game, 'enemy');
  const enemies = allEnemies.slice(0, 6);
  let rowY = eY + 20;
  for (const en of enemies) {
    ctx.fillStyle = en.boss ? PALETTE.gold : PALETTE.white;
    ctx.font = `11px ${FONT}`;
    ctx.fillText(`${en.boss ? '★ ' : ''}${en.name} (Lv ${en.level})`, p.x + 16, rowY);

    drawBar(ctx, p.x + 170, rowY + 2, 110, 7, en.hp, en.maxHp, PALETTE.red);

    ctx.fillStyle = PALETTE.paper;
    ctx.font = `10px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${en.hp}/${en.maxHp}`, p.x + p.w - 16, rowY);
    ctx.textAlign = 'left';

    rowY += 17;
  }

  if (allEnemies.length > 6) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `italic 11px ${FONT}`;
    ctx.fillText(`+${allEnemies.length - 6} more enemies`, p.x + 16, rowY);
    rowY += 16;
  }

  // Battle log box starts below list with no overlap
  const lY = Math.max(rowY + 6, p.y + p.h - 70);
  const lH = p.y + p.h - lY - 8;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(p.x + 12, lY, p.w - 24, lH);

  ctx.fillStyle = PALETTE.paper;
  ctx.font = `11px ${FONT}`;
  const logLines = (game.log || []).slice(-3);
  let curLogY = lY + 6;
  for (const line of logLines) {
    ctx.fillText(line, p.x + 20, curLogY);
    curLogY += 14;
  }

  ctx.restore();
}

function drawBottomControls(ctx, game) {
  // Action buttons right under panel (ATTACK/SKILL/ITEM/WAIT)
  const btnKeys = ['attack', 'skill', 'item', 'wait'];
  for (const k of btnKeys) {
    const b = BUTTONS[k];
    if (!b) continue;
    ctx.save();
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = k === 'wait' && !game.selectedId ? '#444' : PALETTE.teal;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = PALETTE.white;
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
    ctx.restore();
  }

  // Left bottom buttons: END TURN, CAMPAIGN, RESTART, HELP
  const leftKeys = ['endTurn', 'campaign', 'restart', 'help'];
  for (const k of leftKeys) {
    const b = BUTTONS[k];
    if (!b) continue;
    ctx.save();
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = PALETTE.purple;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = PALETTE.gold;
    ctx.stroke();

    ctx.fillStyle = PALETTE.white;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
    ctx.restore();
  }
}

function drawVictoryScreen(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(23, 58, 77, 0.97)';
  rr(ctx, 190, 104, 820, 478, 12);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold 48px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('VICTORY!', VIEW.w / 2, 124);

  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText(`★ ★ ★ MAP CLEARED ★ ★ ★`, VIEW.w / 2, 188);

  const map = currentMap(game);
  ctx.font = `16px ${FONT}`;
  ctx.fillText(`${map.name} · Turns: ${game.turn} · Kills: ${game.kills || 0} · Gold Earned: ⛃ ${map.reward || 150}`, VIEW.w / 2, 234);

  // Heroes standing with HP bars
  const heroes = livingUnits(game, 'hero');
  let hx = VIEW.w / 2 - (heroes.length * 60) / 2;
  for (const h of heroes) {
    drawUnitToken(ctx, hx + 30, 320, 22, h, false);
    hx += 60;
  }

  // NEXT MAP / CAMPAIGN buttons
  const nb = BUTTONS.nextMap;
  ctx.save();
  rr(ctx, VIEW.w / 2 - 160, 480, 150, 56, 10);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.white;
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NEXT MAP', VIEW.w / 2 - 85, 508);
  ctx.restore();

  ctx.save();
  rr(ctx, VIEW.w / 2 + 10, 480, 150, 56, 10);
  ctx.fillStyle = PALETTE.purple;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.white;
  ctx.stroke();

  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CAMPAIGN', VIEW.w / 2 + 85, 508);
  ctx.restore();

  ctx.restore();
}

function drawDefeatScreen(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(23, 58, 77, 0.97)';
  rr(ctx, 190, 104, 820, 478, 12);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.red;
  ctx.stroke();

  ctx.fillStyle = PALETTE.red;
  ctx.font = `bold 48px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('DEFEAT', VIEW.w / 2, 124);

  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('All heroes have fallen in battle...', VIEW.w / 2, 188);

  const map = currentMap(game);
  ctx.font = `15px ${FONT}`;
  ctx.fillText(`Map: ${map.name} · Turn: ${game.turn}`, VIEW.w / 2, 234);

  // RESTART / CAMPAIGN buttons
  const rb = BUTTONS.restart;
  ctx.save();
  rr(ctx, VIEW.w / 2 - 160, 420, 150, 56, 10);
  ctx.fillStyle = PALETTE.red;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.white;
  ctx.stroke();

  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RESTART', VIEW.w / 2 - 85, 448);
  ctx.restore();

  ctx.save();
  rr(ctx, VIEW.w / 2 + 10, 420, 150, 56, 10);
  ctx.fillStyle = PALETTE.purple;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.white;
  ctx.stroke();

  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CAMPAIGN', VIEW.w / 2 + 85, 448);
  ctx.restore();

  ctx.restore();
}

export function drawUnit(ctx, unit, cx, cy, r, game) {
  drawUnitToken(ctx, cx, cy, r, unit, game && game.selectedId === unit.id);
}
