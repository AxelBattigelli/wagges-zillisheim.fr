import { access, readdir } from 'node:fs/promises';
import path from 'node:path';

const imageExt = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const videoExt = new Set(['.webm', '.mp4']);

export type MediaFile = {
  href: string;
  thumb: string | null;
  poster: string | null;
  video: boolean;
};

export async function listMedia(folder: string): Promise<MediaFile[]> {
  let names: string[];
  try {
    names = await readdir(path.join(process.cwd(), 'public', folder));
  } catch {
    return [];
  }

  const videoStems = new Set(
    names
      .filter((name) => path.extname(name).toLowerCase() === '.webm')
      .map((name) => name.slice(0, -path.extname(name).length)),
  );

  const files = names
    .filter((name) => {
      const ext = path.extname(name).toLowerCase();
      if (name.toLowerCase().endsWith('.thumb.webp')) return false;
      if (ext === '.webp' && videoStems.has(name.slice(0, -'.webp'.length))) return false;
      return imageExt.has(ext) || videoExt.has(ext);
    })
    .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));

  const folderHref = `/${folder.split('/').map(encodeURIComponent).join('/')}`;

  return Promise.all(
    files.map(async (name) => {
      const ext = path.extname(name).toLowerCase();
      const href = `${folderHref}/${encodeURIComponent(name)}`;
      const video = videoExt.has(ext);
      let thumb: string | null = null;
      let poster: string | null = null;
      if (ext === '.webp' || video) {
        const thumbName = name.replace(/\.(webp|webm|mp4)$/i, '.thumb.webp');
        try {
          await access(path.join(process.cwd(), 'public', folder, thumbName));
          thumb = `${folderHref}/${encodeURIComponent(thumbName)}`;
        } catch {
          thumb = null;
        }
      }
      if (video) {
        const posterName = name.replace(/\.(webm|mp4)$/i, '.webp');
        try {
          await access(path.join(process.cwd(), 'public', folder, posterName));
          poster = `${folderHref}/${encodeURIComponent(posterName)}`;
        } catch {
          poster = null;
        }
      }
      return { href, thumb, poster, video };
    }),
  );
}
