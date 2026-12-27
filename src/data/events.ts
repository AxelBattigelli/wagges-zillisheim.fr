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
    vedette: 'media/vedettes/2027/zillisheim.webp',
  },
  {
    name: 'Carnaval de Lörrach',
    date: '2027-02-07',
    departure: '14:31',
    vedette: 'media/vedettes/2027/lörrach.webp',
  },
  {
    name: 'Carnaval de Mulhouse',
    date: '2027-02-14',
    departure: '14:31',
    vedette: 'media/vedettes/2027/mulhouse.webp',
    href: 'https://carnaval-mulhouse.com/festivites/carnaval-le-programme',
  },
  {
    name: 'Carnaval de Rouffach',
    date: '2027-02-28',
    departure: '14:30',
    vedette: 'media/vedettes/2027/rouffach.webp',
  },
  {
    name: 'Carnaval de Pfastatt',
    date: '2027-03-14',
    departure: '14:31',
    vedette: 'media/vedettes/2027/pfastatt.webp',
  },
];
