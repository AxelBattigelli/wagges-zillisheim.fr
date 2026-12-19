export type CarnavalGroup = {
  name: string;
  /** C = Clique, M = Musique, G = Guggenmusik. */
  type?: string;
  city?: string;
  /** F = France, D = Allemagne, CH = Suisse. */
  country?: string;
  website?: string;
};

export type Carnaval = {
  /** Date ISO (AAAA-MM-JJ). */
  date: string;
  /** Heure de départ, 24 h (HH:MM). */
  departure: string;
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
  groups: [
    {
      type: "",
      name: 'Voiture ouvreuse Brigade verte',
      city: "",
      country: "F",
      website: "",
    },
    {
      type: "C", // C, M, G
      name: 'Group',
      city: "xxx",
      country: "xxx", // F, D, CH
      website: "xxx",
    },
    { name: 'Group 2' }
  ],
};
