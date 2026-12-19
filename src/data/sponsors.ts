export type Sponsor = {
  name: string;
  /** Fichier WebP sous public-original/media/sponsors/, recopié en WebP dans public/. */
  file: string;
  /** Site du sponsor, ouvert dans un nouvel onglet. */
  href?: string;
};

export const sponsors: Sponsor[] = [
  {
    name: 'Passion Clim',
    file: 'passion-clim.webp',
    href: 'https://www.passionclim.fr/'
  },
  {
    name: 'Agence Valoir Immobilier',
    file: 'agence-valoir-immobilier.webp',
    href: 'https://agencevaloirimmobilier.fr/'
  },
  {
    name: "Mader",
    file: 'mader.webp',
    href: 'https://www.mader-sa.fr/'
  },
  {
    name: "Sondenecker",
    file: 'sondenecker.webp',
    href: 'https://www.sondenecker.fr/'
  },
];
