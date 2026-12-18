import { spawn } from 'node:child_process';
import { copyFile, mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sourceDir = path.join(root, 'public-original');
const outputDir = path.join(root, 'public');

const imageExt = new Set(['.png', '.jpg', '.jpeg', '.svg']);
const videoExt = new Set(['.mp4', '.mov', '.m4v']);

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} a quitté avec le code ${code}`));
    });
  });
}

async function stale(source, target) {
  try {
    const [src, out] = await Promise.all([stat(source), stat(target)]);
    return out.mtimeMs < src.mtimeMs;
  } catch (error) {
    if (error.code === 'ENOENT') return true;
    throw error;
  }
}

function outputFor(file) {
  const ext = path.extname(file).toLowerCase();
  const relative = path.relative(sourceDir, file);
  if (imageExt.has(ext)) return relative.replace(/\.[^.]+$/, '.webp');
  if (videoExt.has(ext)) return relative.replace(/\.[^.]+$/, '.webm');
  return relative;
}

await mkdir(outputDir, { recursive: true });

const files = await walk(sourceDir);
const expected = new Set();
let images = 0;
let videos = 0;
let copied = 0;
let skipped = 0;

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  const relativeOut = outputFor(file);
  const target = path.join(outputDir, relativeOut);
  expected.add(relativeOut);

  if (!(await stale(file, target))) {
    skipped += 1;
    continue;
  }

  await mkdir(path.dirname(target), { recursive: true });

  if (imageExt.has(ext)) {
    await sharp(file, ext === '.svg' ? { density: 384 } : undefined)
      .rotate()
      .resize({ width: 2400, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(target);
    images += 1;
    continue;
  }

  if (videoExt.has(ext)) {
    await run('ffmpeg', [
      '-y',
      '-i',
      file,
      '-map',
      '0:v:0',
      '-map',
      '0:a?',
      '-c:v',
      'libvpx-vp9',
      '-crf',
      '34',
      '-b:v',
      '0',
      '-row-mt',
      '1',
      '-c:a',
      'libopus',
      '-b:a',
      '96k',
      target,
    ]);
    videos += 1;
    continue;
  }

  await copyFile(file, target);
  copied += 1;
}

let removed = 0;
for (const file of await walk(outputDir)) {
  const relative = path.relative(outputDir, file);
  if (expected.has(relative)) continue;
  await rm(file);
  removed += 1;
}

console.log(
  `public/ : ${images} image(s), ${videos} vidéo(s), ${copied} copie(s), ${skipped} déjà à jour, ${removed} retiré(s).`,
);
