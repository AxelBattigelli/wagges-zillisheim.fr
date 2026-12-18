function upgrade(el: HTMLImageElement) {
  const src = el.dataset.src;
  const thumb = el.dataset.thumb;
  if (!src) return;
  delete el.dataset.src;
  if (thumb) {
    el.src = thumb;
    delete el.dataset.thumb;
  }
  const full = new Image();
  full.decoding = 'async';
  full.onload = () => {
    el.src = src;
  };
  full.src = src;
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
