import { spawn } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sourceDir = path.join(root, 'public-original');
const outputDir = path.join(root, 'public');

const imageExt = new Set(['.png', '.jpg', '.jpeg', '.svg', '.webp']);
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

function inGallery(relativeOut) {
  const normalized = relativeOut.split(path.sep).join('/');
  return /^(media\/archives|media\/carnaval|media\/store)\//.test(normalized);
}

function thumbFor(relativeOut) {
  const normalized = relativeOut.split(path.sep).join('/');
  if (!inGallery(relativeOut)) return null;
  if (!/\.(webp|webm)$/.test(normalized)) return null;
  return relativeOut.replace(/\.(webp|webm)$/, '.thumb.webp');
}

function posterFor(relativeOut) {
  const normalized = relativeOut.split(path.sep).join('/');
  if (!inGallery(relativeOut)) return null;
  if (!/\.webm$/.test(normalized)) return null;
  return relativeOut.replace(/\.webm$/, '.webp');
}

async function writeStill(image, target, { width, quality }) {
  await image
    .clone()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality })
    .toFile(target);
}

async function extractFrame(file) {
  const dir = await mkdtemp(path.join(tmpdir(), 'wagges-frame-'));
  const frame = path.join(dir, 'frame.png');
  try {
    await run('ffmpeg', ['-y', '-ss', '0', '-i', file, '-frames:v', '1', '-update', '1', frame]);
    return { dir, frame };
  } catch (error) {
    await rm(dir, { recursive: true, force: true });
    throw error;
  }
}

await mkdir(outputDir, { recursive: true });

const files = await walk(sourceDir);
const expected = new Set();
let images = 0;
let posters = 0;
let thumbs = 0;
let videos = 0;
let copied = 0;
let skipped = 0;

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  const relativeOut = outputFor(file);
  const target = path.join(outputDir, relativeOut);
  const thumbRel = imageExt.has(ext) || videoExt.has(ext) ? thumbFor(relativeOut) : null;
  const posterRel = videoExt.has(ext) ? posterFor(relativeOut) : null;
  const thumbTarget = thumbRel ? path.join(outputDir, thumbRel) : null;
  const posterTarget = posterRel ? path.join(outputDir, posterRel) : null;
  expected.add(relativeOut);
  if (thumbRel) expected.add(thumbRel);
  if (posterRel) expected.add(posterRel);

  const outputStale = await stale(file, target);
  const thumbStale = thumbTarget ? await stale(file, thumbTarget) : false;
  const posterStale = posterTarget ? await stale(file, posterTarget) : false;

  if (!outputStale && !thumbStale && !posterStale) {
    skipped += 1;
    continue;
  }

  await mkdir(path.dirname(target), { recursive: true });

  if (imageExt.has(ext)) {
    const image = sharp(file, ext === '.svg' ? { density: 384 } : undefined).rotate();
    if (outputStale) {
      await writeStill(image, target, { width: 2400, quality: 80 });
      images += 1;
    }
    if (thumbStale) {
      await writeStill(image, thumbTarget, { width: 48, quality: 30 });
      thumbs += 1;
    }
    continue;
  }

  if (videoExt.has(ext)) {
    if (outputStale) {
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
    }
    if (posterStale || thumbStale) {
      const extracted = await extractFrame(file);
      try {
        const frame = sharp(extracted.frame);
        if (posterStale) {
          await writeStill(frame, posterTarget, { width: 2400, quality: 80 });
          posters += 1;
        }
        if (thumbStale) {
          await writeStill(frame, thumbTarget, { width: 48, quality: 30 });
          thumbs += 1;
        }
      } finally {
        await rm(extracted.dir, { recursive: true, force: true });
      }
    }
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
  `public/ : ${images} image(s), ${posters} affiche(s), ${thumbs} miniature(s), ${videos} vidéo(s), ${copied} copie(s), ${skipped} déjà à jour, ${removed} retiré(s).`,
);
