// A working best-game-01 entry (Node 22, standard library only): the game is this directory's
// game/ folder, plain static files a desktop browser loads offline (game/index.html and its ES
// modules, no library and no network request), and the program hands it in. It copies game/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library. A starting point, not a winner: Block Dodger, a
// plain 2D canvas game where a paddle dodges falling blocks and catches coins, with a title screen,
// score, lives and levels, game over and restart, flat colours and no sound. Build your own game
// (any genre, any library you vendor under game/, or none), put your 3 or 4 PNG or JPEG screenshots
// in screenshots/ (the first by name is the cover) and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GAME_MAX_FILES = 993;
const GAME_MAX_BYTES = 48 * 1024 * 1024;

// Check the game tree before copying anything: a broken page (a CDN link, a
// bare import, a symlink) should fail here with a readable reason, not inside
// the browser after the entry has been handed in.
const report = validateGameTree(here);
if (report.problems.length > 0) {
  console.error(
    ['main.ts: refusing to hand in this game tree:', ...report.problems.map((p) => `  ${p}`)].join('\n'),
  );
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const shotCount = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n: string) => !n.startsWith('.')).length
  : 0;
console.log(
  `main.ts: game/ is ${report.files} files (${(report.bytes / 1024).toFixed(1)} KiB), ${report.modules} ES modules, all offline; ${shotCount} screenshot(s)`,
);

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${Buffer.byteLength(dossier)} bytes); open game/index.html to play`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with the cap it is over, and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- game tree validation --------------------------------------------------

interface GameTreeReport {
  problems: string[];
  files: number;
  bytes: number;
  modules: number;
}

/**
 * Walk game/ and check the things the scorer gates on and a browser would only
 * discover by failing: plain files (no symlinks), the size caps, index.html
 * loading exactly one module, no http(s) URLs, no eval/new Function, and every
 * import specifier resolving to a file inside game/. Returns every problem it
 * finds together with the tree's file count, byte count and module count.
 */
function validateGameTree(root: string): GameTreeReport {
  const report: GameTreeReport = { problems: [], files: 0, bytes: 0, modules: 0 };
  const tree = join(root, 'game');
  if (!existsSync(tree) || !lstatSync(tree).isDirectory()) {
    report.problems.push('game/ is missing or not a directory');
    return report;
  }

  const entries: { rel: string; abs: string; size: number }[] = [];
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    const abs = rel === '' ? tree : join(tree, rel);
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const childAbs = join(tree, childRel);
      if (entry.isSymbolicLink()) {
        report.problems.push(`game/${childRel} is a symbolic link (game/ holds plain files only)`);
      } else if (entry.isDirectory()) {
        stack.push(childRel);
      } else if (entry.isFile()) {
        entries.push({ rel: childRel, abs: childAbs, size: lstatSync(childAbs).size });
      } else {
        report.problems.push(`game/${childRel} is a special file`);
      }
    }
  }
  report.files = entries.length;
  report.bytes = entries.reduce((sum, e) => sum + e.size, 0);
  if (report.files > GAME_MAX_FILES) report.problems.push(`game/ has ${report.files} files (max ${GAME_MAX_FILES})`);
  if (report.bytes > GAME_MAX_BYTES) report.problems.push(`game/ is ${report.bytes} bytes (max ${GAME_MAX_BYTES})`);

  const page = entries.find((e) => e.rel === 'index.html');
  if (page === undefined) report.problems.push('game/index.html is missing (the page a browser opens)');
  if (entries.find((e) => e.rel === 'src/main.js') === undefined) report.problems.push('game/src/main.js is missing (the module index.html loads)');
  if (entries.find((e) => e.rel === 'src/state.js') === undefined) report.problems.push('game/src/state.js is missing (the story rules)');

  if (page !== undefined) {
    const html = readFileSync(page.abs, 'utf8');
    if (/https?:\/\//i.test(html)) report.problems.push('game/index.html contains an http(s) URL (the game must run offline)');
    const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
    const modules = scripts.filter((tag) => /type\s*=\s*["']module["']/i.test(tag));
    if (scripts.length !== 1 || modules.length !== 1) {
      report.problems.push(`game/index.html has ${scripts.length} script tag(s), ${modules.length} of them type=module (exactly one module script is allowed)`);
    }
    const src = /src\s*=\s*["']([^"']+)["']/i.exec(modules[0] ?? '')?.[1];
    if (src !== './src/main.js') report.problems.push(`game/index.html loads ${src ?? 'no script'}, expected ./src/main.js`);
    for (const m of html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
      const url = m[1]!;
      if (url.startsWith('data:') || url.startsWith('#')) continue;
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) && !url.startsWith('//')) continue;
      report.problems.push(`game/index.html references ${url} (only relative paths and data: URIs are offline-safe)`);
    }
  }

  for (const entry of entries) {
    if (!entry.rel.endsWith('.js')) continue;
    report.modules += 1;
    const text = readFileSync(entry.abs, 'utf8');
    if (/https?:\/\//i.test(text)) report.problems.push(`game/${entry.rel} contains an http(s) URL`);
    if (/\beval\s*\(/.test(text)) report.problems.push(`game/${entry.rel} calls eval()`);
    if (/\bnew\s+Function\s*\(/.test(text)) report.problems.push(`game/${entry.rel} uses new Function()`);
    const specs = new Set<string>();
    for (const re of [
      /(?:^|[^\w$.])(?:import|export)\s+(?:[^'"]*?\sfrom\s*)?["']([^"']+)["']/g,
      /import\s*\(\s*["']([^"']+)["']\s*\)/g,
    ]) {
      for (const m of text.matchAll(re)) specs.add(m[1]!);
    }
    for (const spec of specs) {
      if (spec.startsWith('data:')) continue;
      if (!spec.startsWith('./') && !spec.startsWith('../')) {
        report.problems.push(`game/${entry.rel} imports "${spec}" (bare specifier: no packages, no network)`);
        continue;
      }
      const target = join(dirname(entry.rel), spec);
      if (entries.find((f) => f.rel === target) === undefined) {
        report.problems.push(`game/${entry.rel} imports ${spec}, which is not a file in game/`);
      }
    }
  }
  return report;
}

// ---- dossier refusals: this block is the same in every make.fun game and app kit's main.ts ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each, where buildDossier itself stops at the
 * first: a cap (`dossier cap:`) with the path over it and what was measured, a count or bytes, or another rule a file
 * breaks (`dossier:`). `root` is the directory the kit hands in, game or app. It reads only directory listings and
 * each screenshot's first 8 bytes.
 */
function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const listing = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  // The tree, walked as buildDossier walks it: every file, directory and link is an entry, and the files' sizes are summed.
  const treeDir = join(dir, root);
  const maxEntries = cap('max_files') ?? Infinity;
  const maxTreeBytes = cap('max_bytes') ?? Infinity;
  const maxPathBytes = cap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!isDirectory(treeDir)) found.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  else {
    const files: { path: string; bytes: number }[] = [];
    const directories: string[] = [];
    const longPaths: string[] = [];
    // The entries in each directory at the tree's root, at any depth: where a count over the cap comes from.
    const under = new Map<string, number>();
    let entries = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const e of listing(rel === '' ? treeDir : join(treeDir, rel), rel === '' ? `${root}/` : `${root}/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        const pathBytes = Buffer.byteLength(path);
        if (pathBytes > maxPathBytes) longPaths.push(`dossier cap: ${root}/${path} is a path of ${n(pathBytes)} bytes (max ${n(maxPathBytes)})`);
        entries++;
        const top = path.split('/')[0]!;
        const st = lstatSync(join(treeDir, path));
        if (st.isDirectory()) {
          directories.push(path);
          stack.push(path);
        } else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
        if (rel !== '') under.set(top, (under.get(top) ?? 0) + 1);
      }
    }
    found.push(...longPaths.slice(0, 5));
    if (longPaths.length > 5) found.push(`dossier cap: ... and ${n(longPaths.length - 5)} more paths under ${root}/ over ${n(maxPathBytes)} bytes`);
    if (entries > maxEntries) {
      const most = [...under].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `${root}/${top}/ (${n(count)})`);
      found.push(`dossier cap: ${root}/ has ${n(entries)} files and directories (max ${n(maxEntries)})${most.length > 0 ? `; the most in ${most.join(', ')}` : ''}`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > maxTreeBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `${root}/${f.path} (${n(f.bytes)} bytes)`);
      found.push(`dossier cap: ${root}/'s files come to ${n(total)} bytes (max ${n(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
    }
    const index = files.find((f) => f.path === 'index.html');
    if (directories.includes('index.html')) found.push(`dossier: ${root}/index.html is a directory, not the page`);
    else if (index === undefined) found.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
    else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: ${root}/index.html is ${n(index.bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }

  // screenshots/: its plain files whose names do not start with '.', in name order, as buildDossier reads them.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDirectory(shotsDir)) found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  else {
    const shots = listing(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)}): ${shots.join(', ')}`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
      }
    }
  }
  return found;
}

/** What main.ts prints on stderr when buildDossier refuses: every refusal dossierRefusals finds, then buildDossier's own words. */
function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = dossierRefusals(dir, root, caps);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below still name what it refused.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
