// this is SUNBANNER TACTICS, an original bright saturated turn-based tactics game (12 hero classes and 48 enemy types battle on a colourful grid across 24 maps in 4 biomes, with move-range and attack-range tiles, a visible turn order, HP bars and damage forecasts, terrain effects, 24 skills and 16 items, an AI enemy phase and a campaign map select, drawn in a 1280x720 frame); the run loop involves picking a map, moving heroes over blue tiles, striking inside the red attack ring using the damage forecast, surviving the AI enemy phase, and defeating the whole enemy force to advance through the campaign; the game controls consist of mouse clicks plus arrow keys or WASD for the cursor, Tab to cycle heroes, Space to confirm, E to end the turn, and C for campaign, with progress auto-saved in the browser; the game itself is the static files under game/ (game/index.html and its ES modules, loaded offline by a desktop browser); this program copies game/ and screenshots/ from beside itself into the output directory and writes dossier.json there, the summary the judge reads, built with the vendored make.fun library; locally you serve it with `node serve.ts` and open http://localhost:8080; outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output, with the example lines: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps
} from './vendor/makefun-game.ts';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyDirectory(src: string, dest: string): void {
  if (existsSync(src)) {
    mkdirSync(dest, { recursive: true });
    cpSync(src, dest, { recursive: true });
  }
}

function ensureOutputDirs(): void {
  mkdirSync(out, { recursive: true });
  const gameSrc = join(__dirname, 'game');
  const gameDest = join(out, 'game');
  copyDirectory(gameSrc, gameDest);

  const screenshotsSrc = join(__dirname, 'screenshots');
  const screenshotsDest = join(out, 'screenshots');
  copyDirectory(screenshotsSrc, screenshotsDest);
}

// Only text_max_bytes shapes the bytes while the others refuse an entry the scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all, or a path under game/ over 1000 bytes)
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

function walkDir(dir: string, fileList: string[] = []): string[] {
  if (!existsSync(dir)) return fileList;
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const res = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(res, fileList);
    } else {
      fileList.push(res);
    }
  }
  return fileList;
}

function recheckAndPrintRefusals(caps: DossierCaps, outDir: string): void {
  const gameDir = join(outDir, 'game');
  const files = walkDir(gameDir);
  
  if (files.length > caps.game_max_files) {
    console.error(`Refusal: game files count ${files.length} exceeds max ${caps.game_max_files}`);
  }

  let totalGameBytes = 0;
  for (const f of files) {
    try {
      const stats = lstatSync(f);
      totalGameBytes += stats.size;
      const relPathLen = Buffer.byteLength(f.slice(gameDir.length));
      if (relPathLen > caps.game_path_max_bytes) {
        console.error(`Refusal: path ${f} length ${relPathLen} exceeds max ${caps.game_path_max_bytes}`);
      }
    } catch {}
  }

  if (totalGameBytes > caps.game_max_bytes) {
    console.error(`Refusal: total game bytes ${totalGameBytes} exceeds max ${caps.game_max_bytes}`);
  }

  const screenshotsDir = join(outDir, 'screenshots');
  const ssFiles = walkDir(screenshotsDir);
  if (ssFiles.length > caps.screenshots.max) {
    console.error(`Refusal: screenshots count ${ssFiles.length} exceeds max ${caps.screenshots.max}`);
  }
  for (const s of ssFiles) {
    try {
      const stats = lstatSync(s);
      if (stats.size > caps.screenshots.max_bytes) {
        console.error(`Refusal: screenshot ${s} size ${stats.size} exceeds max ${caps.screenshots.max_bytes}`);
      }
    } catch {}
  }
}

try {
  ensureOutputDirs();
  const dossierContent = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossierContent, 'utf-8');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`DossierError: ${err.message}`);
    recheckAndPrintRefusals(caps, out);
    process.exit(1);
  } else {
    throw err;
  }
}
