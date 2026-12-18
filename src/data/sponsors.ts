export type Sponsor = {
  name: string;
  /** Fichier WebP sous public-original/media/sponsors/, recopié en WebP dans public/. */
  file: string;
  /** Site du sponsor, ouvert dans un nouvel onglet. */
  href?: string;
};

export const sponsors: Sponsor[] = [
  {
    name: 'Commune de Zillisheim',
    file: 'zillisheim.webp',
    href: 'https://www.zillisheim.fr/'
  },
  {
    name: "Sondenecker",
    file: 'sondenecker.webp',
    href: 'https://www.sondenecker.fr/'
  }
];
