import {
  newGame,
  startMap,
  currentMap,
  selectedUnit,
  turnOrder,
  reachableTiles,
  attackTiles,
  updateForecast,
  moveUnit,
  attackUnit,
  useSkill,
  useItem,
  waitUnit,
  endPlayerTurn,
  selectUnit,
  serializeGame,
  deserializeGame,
  updateGame,
  addFloater,
  burst,
  unitAt,
  livingUnits
} from './engine.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { drawScene } from './render.js';
import { BUTTONS, mapNodeRect, tileRect, BOARD } from './config.js';
import { stageShot } from './shots.js';

const SAVE_KEY = 'sunbanner_tactics_save_v1';

document.addEventListener('DOMContentLoaded', () => {
  try {
    const canvas = document.getElementById('game');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let game = newGame(12345);
    const audio = createAudio();
    const input = createInput(canvas);

    // Try loading save
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        const loaded = deserializeGame(saved);
        if (loaded) {
          game = loaded;
        }
      }
    } catch (e) {}

    // Shot mode check from location.search
    const params = new URLSearchParams(window.location.search);
    const shotParam = params.get('shot');
    const seedParam = params.get('seed');
    if (shotParam) {
      const seedVal = seedParam ? Number(seedParam) : 7;
      game = newGame(seedVal);
      stageShot(shotParam, game);
      drawScene(ctx, game);
      window.__shotReady = true;
      return;
    }

    let lastTime = performance.now();
    let saveTimer = 0;

    function saveGameThrottled(dt) {
      saveTimer += dt;
      if (saveTimer > 3.0) {
        saveTimer = 0;
        try {
          const serialized = serializeGame(game);
          localStorage.setItem(SAVE_KEY, serialized);
        } catch (e) {}
      }
    }

    function handleClick(click) {
      const { x, y } = click;
      const screen = game.screen;

      if (screen === 'title') {
        const nb = BUTTONS.newGame;
        const cb = BUTTONS.continueGame;
        if (x >= nb.x && x <= nb.x + nb.w && y >= nb.y && y <= nb.y + nb.h) {
          startMap(game, 0);
          game.screen = 'battle';
          audio.start();
          game.message = 'Battle commenced. Select a hero unit.';
          return;
        }
        if (x >= cb.x && x <= cb.x + cb.w && y >= cb.y && y <= cb.y + cb.h) {
          audio.click();
          try {
            const saved = localStorage.getItem(SAVE_KEY);
            if (saved) {
              const loaded = deserializeGame(saved);
              if (loaded) game = loaded;
            }
          } catch (e) {}
          if (game.screen === 'title') {
            startMap(game, 0);
            game.screen = 'battle';
          }
          return;
        }
      } else if (screen === 'campaign') {
        const bb = BUTTONS.back;
        if (x >= bb.x && x <= bb.x + bb.w && y >= bb.y && y <= bb.y + bb.h) {
          audio.click();
          game.screen = 'battle';
          return;
        }

        for (let i = 0; i < 24; i++) {
          const r = mapNodeRect(i);
          if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
            const isLocked = i > (game.unlocked || 1) - 1;
            if (!isLocked) {
              audio.click();
              startMap(game, i);
              game.screen = 'battle';
            } else {
              audio.error();
              game.message = `Map ${i + 1} is locked. Clear prior maps first.`;
            }
            return;
          }
        }
      } else if (screen === 'victory') {
        const nmb = BUTTONS.nextMap;
        if (x >= nmb.x && x <= nmb.x + nmb.w && y >= nmb.y && y <= nmb.y + nmb.h) {
          audio.victory();
          const nextIdx = Math.min(game.mapIdx + 1, 23);
          startMap(game, nextIdx);
          game.screen = 'battle';
          return;
        }
      } else if (screen === 'defeat') {
        const rb = BUTTONS.restart;
        if (x >= rb.x && x <= rb.x + rb.w && y >= rb.y && y <= rb.y + rb.h) {
          audio.click();
          startMap(game, game.mapIdx);
          game.screen = 'battle';
          return;
        }
      }

      // Battle screen UI buttons (y 614..670)
      if (screen === 'battle' || screen === 'victory' || screen === 'defeat') {
        const ab = BUTTONS.attack;
        const skb = BUTTONS.skill;
        const itm = BUTTONS.item;
        const wt = BUTTONS.wait;
        const et = BUTTONS.endTurn;
        const cp = BUTTONS.campaign;
        const rst = BUTTONS.restart;
        const hlp = BUTTONS.help;

        if (y >= 614 && y <= 670) {
          const sel = selectedUnit(game);
          if (x >= ab.x && x <= ab.x + ab.w) {
            audio.click();
            game.mode = 'attack';
            game.message = 'Attack mode: click enemy in range.';
            return;
          }
          if (x >= skb.x && x <= skb.x + skb.w) {
            audio.click();
            if (sel) {
              useSkill(game, sel);
              audio.heal();
            }
            return;
          }
          if (x >= itm.x && x <= itm.x + itm.w) {
            audio.click();
            if (sel) {
              useItem(game, sel, 0);
              audio.heal();
            }
            return;
          }
          if (x >= wt.x && x <= wt.x + wt.w) {
            audio.click();
            if (sel) {
              waitUnit(game, sel);
            }
            return;
          }
          if (x >= et.x && x <= et.x + et.w) {
            audio.click();
            endPlayerTurn(game);
            return;
          }
          if (x >= cp.x && x <= cp.x + cp.w) {
            audio.click();
            game.screen = 'campaign';
            return;
          }
          if (x >= rst.x && x <= rst.x + rst.w) {
            audio.click();
            startMap(game, game.mapIdx);
            return;
          }
          if (x >= hlp.x && x <= hlp.x + hlp.w) {
            audio.click();
            game.help = !game.help;
            game.message = 'Controls: Click hero to move/attack. 1-4 buttons action bar. E: End Turn. C: Campaign. R: Restart.';
            return;
          }
        }

        // Board tile click check
        for (let r = 0; r < BOARD.rows; r++) {
          for (let c = 0; c < BOARD.cols; c++) {
            const tr = tileRect(c, r);
            if (x >= tr.x && x <= tr.x + tr.w && y >= tr.y && y <= tr.y + tr.h) {
              game.cursor = { x: c, y: r };
              const occupant = unitAt(game, c, r);
              const sel = selectedUnit(game);

              if (game.mode === 'attack' && occupant && occupant.side !== sel?.side) {
                const atts = attackTiles(game, sel);
                if (atts.some(a => a.x === c && a.y === r)) {
                  attackUnit(game, sel, occupant);
                  audio.attack();
                  return;
                }
              }

              if (occupant && occupant.side === 'hero') {
                selectUnit(game, occupant);
                audio.select();
                game.message = `Selected ${occupant.name} (Lv.${occupant.level} ${occupant.kindId}).`;
                return;
              }

              if (sel && game.mode === 'move' && sel.side === 'hero' && !sel.moved) {
                const reach = reachableTiles(game, sel);
                if (reach.some(rt => rt.x === c && rt.y === r)) {
                  moveUnit(game, sel, c, r);
                  audio.move();
                  game.mode = 'attack';
                  game.message = 'Unit moved. Choose attack, skill, item, or wait.';
                  return;
                }
              }

              if (occupant && occupant.side === 'enemy') {
                updateForecast(game, sel, occupant);
                game.message = `Target: ${occupant.name} (HP ${occupant.hp}/${occupant.maxHp}).`;
              }
              return;
            }
          }
        }
      }
    }

    function handleKey(key) {
      const screen = game.screen;
      const sel = selectedUnit(game);

      if (key === 'Escape') {
        if (screen === 'campaign' || screen === 'victory' || screen === 'defeat') {
          game.screen = 'battle';
          return;
        }
        if (screen === 'battle' && game.mode === 'attack') {
          game.mode = 'move';
          return;
        }
      }

      if (screen === 'title') {
        if (key === 'Enter' || key === ' ') {
          startMap(game, 0);
          game.screen = 'battle';
          audio.start();
          return;
        }
      }

      if (screen === 'campaign') {
        if (key === 'Escape' || key === 'c' || key === 'C') {
          game.screen = 'battle';
          return;
        }
      }

      if (screen === 'battle') {
        // Cursor movement
        let cx = game.cursor.x;
        let cy = game.cursor.y;
        if (key === 'ArrowUp' || key === 'w' || key === 'W') cy = Math.max(0, cy - 1);
        if (key === 'ArrowDown' || key === 's' || key === 'S') cy = Math.min(BOARD.rows - 1, cy + 1);
        if (key === 'ArrowLeft' || key === 'a' || key === 'A') cx = Math.max(0, cx - 1);
        if (key === 'ArrowRight' || key === 'd' || key === 'D') cx = Math.min(BOARD.cols - 1, cx + 1);

        if (cx !== game.cursor.x || cy !== game.cursor.y) {
          game.cursor = { x: cx, y: cy };
          audio.click();
          const occupant = unitAt(game, cx, cy);
          if (occupant) {
            game.message = `Cursor on ${occupant.name} (HP ${occupant.hp}/${occupant.maxHp}).`;
            if (sel && occupant.side !== sel.side) {
              updateForecast(game, sel, occupant);
            }
          }
          return;
        }

        // Tab: cycle unacted heroes
        if (key === 'Tab') {
          const heroes = game.units.filter(u => u.side === 'hero' && u.hp > 0);
          if (heroes.length > 0) {
            const idx = heroes.findIndex(h => h.id === game.selectedId);
            const nextHero = heroes[(idx + 1) % heroes.length];
            selectUnit(game, nextHero);
            audio.select();
          }
          return;
        }

        if (key === 'e' || key === 'E') {
          endPlayerTurn(game);
          audio.click();
          return;
        }
        if (key === 'c' || key === 'C') {
          game.screen = 'campaign';
          audio.click();
          return;
        }
        if (key === 'r' || key === 'R') {
          startMap(game, game.mapIdx);
          audio.click();
          return;
        }

        if (key === '1') {
          game.mode = 'attack';
          audio.click();
          return;
        }
        if (key === '2') {
          if (sel) {
            useSkill(game, sel);
            audio.heal();
          }
          return;
        }
        if (key === '3') {
          if (sel) {
            useItem(game, sel, 0);
            audio.heal();
          }
          return;
        }
        if (key === '4') {
          if (sel) {
            waitUnit(game, sel);
            audio.click();
          }
          return;
        }

        if (key === 'Enter' || key === ' ') {
          const occupant = unitAt(game, game.cursor.x, game.cursor.y);
          if (game.mode === 'attack' && occupant && sel && occupant.side !== sel.side) {
            attackUnit(game, sel, occupant);
            audio.attack();
          } else if (occupant && occupant.side === 'hero') {
            selectUnit(game, occupant);
            audio.select();
          } else if (sel && game.mode === 'move' && !sel.moved) {
            const reach = reachableTiles(game, sel);
            if (reach.some(rt => rt.x === game.cursor.x && rt.y === game.cursor.y)) {
              moveUnit(game, sel, game.cursor.x, game.cursor.y);
              audio.move();
              game.mode = 'attack';
            }
          }
          return;
        }
      }
    }

    function gameLoop(time) {
      const dt = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;

      const pollResult = input.poll();
      for (const click of pollResult.clicks) {
        if (click.up) {
          handleClick(click);
        }
      }
      for (const key of pollResult.keys) {
        handleKey(key);
      }

      game.mouse = pollResult.mouse;
      updateGame(game, dt);
      drawScene(ctx, game);
      saveGameThrottled(dt);

      requestAnimationFrame(gameLoop);
    }

    requestAnimationFrame(gameLoop);
  } catch (err) {}
});
