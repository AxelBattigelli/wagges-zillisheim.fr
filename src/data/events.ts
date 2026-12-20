import { carnaval } from './carnaval';

export type Meetup = {
  name: string;
  /** Date ISO (AAAA-MM-JJ). Passée, l'événement rejoint les événements passés de l'année. */
  date: string;
  /** Heure de départ, 24 h (HH:MM). */
  departure?: string;
  href?: string;
  /** Fichier WebP sous public-original/media/vedette/, affiché à droite. */
  vedette?: string;
};

export const events: Meetup[] = [
  {
    name: 'Carnaval de Zillisheim',
    date: carnaval.date,
    departure: carnaval.departure,
    href: '/carnaval/',
    vedette: 'zillisheim.webp',
  },
  {
    name: 'Carnaval de Pfastatt',
    date: '2027-03-14',
    departure: '14:31',
    vedette: 'pfastatt.webp',
  },
];
