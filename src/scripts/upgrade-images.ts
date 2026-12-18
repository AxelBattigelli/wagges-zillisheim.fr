function paintThumb(el: HTMLImageElement, thumb: string) {
  const fit = getComputedStyle(el).objectFit;
  el.style.backgroundImage = `url("${thumb}")`;
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.backgroundSize = fit === 'contain' ? 'contain' : 'cover';
}

function clearThumb(el: HTMLImageElement) {
  el.style.backgroundImage = '';
  el.style.backgroundRepeat = '';
  el.style.backgroundPosition = '';
  el.style.backgroundSize = '';
}

async function upgrade(el: HTMLImageElement) {
  const src = el.dataset.src;
  if (!src) return;
  delete el.dataset.src;

  const full = new Image();
  full.decoding = 'async';
  full.src = src;

  try {
    await full.decode();
  } catch {
    el.src = src;
    return;
  }

  const thumb = el.getAttribute('src');
  if (thumb) paintThumb(el, thumb);
  el.src = src;
  try {
    await el.decode();
  } catch {
    /* the background thumb covers the gap until the bitmap is ready */
  }
  clearThumb(el);
}

const images = document.querySelectorAll<HTMLImageElement>('img[data-src]');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        upgrade(entry.target as HTMLImageElement);
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '240px 0px' },
  );
  images.forEach((el) => observer.observe(el));
} else {
  images.forEach(upgrade);
}
