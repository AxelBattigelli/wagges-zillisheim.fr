export type CarnavalGroup = {
  name: string;
};

export type Carnaval = {
  /** Date ISO (AAAA-MM-JJ). */
  date: string;
  /** Heure de départ, 24 h (HH:MM). */
  departure: string;
  /** Heure d'arrivée, 24 h (HH:MM). Après minuit si elle est inférieure au départ. */
  arrival?: string;
  /** Ordre de passage, du premier au dernier. */
  groups: CarnavalGroup[];
  /**
   * Plan du parcours.
   * Original dans media/carnaval/ : plan.png, plan.jpg ou plan.jpeg.
   * Publication : public/media/carnaval/plan.webp, ou plan.png tel quel.
   */
  plan: string;
};

export const carnaval: Carnaval = {
  date: '2027-01-30',
  departure: '18:31',
  arrival: '00:01',
  groups: [
    { name: 'Group 1' },
    { name: 'Group 2' },
    { name: 'Group 3' },
    { name: 'Group 4' },
    { name: 'Group 5' },
    { name: 'Group 6' },
    { name: 'Group 7' }
  ],
  plan: 'media/carnaval/plan.webp',
};
