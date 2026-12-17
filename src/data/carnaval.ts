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
   * Points de passage, dans l'ordre, [latitude, longitude].
   * Quelques points suffisent : le tracé suit les rues du plan local
   * (`streets.json`), sans service d'itinéraire.
   */
  route: [number, number][];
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
  route: [
    [47.699467, 7.292806],
    [47.697614, 7.291058],
    [47.695971, 7.292622],
    [47.696360, 7.293378],
    [47.696000, 7.293736],
    [47.694862, 7.293590],
    [47.696013, 7.297664],
    [47.696698, 7.297410],
    [47.696336, 7.294355],
    [47.696265, 7.294164],
    [47.696417, 7.293827],
  ],
};
