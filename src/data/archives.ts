export type ArchiveEvent = {
  name: string;
  /** Date ISO (AAAA-MM-JJ). Le jour de la semaine est calculé à l'affichage. */
  date: string;
  /** Chemin sous public/. Produit depuis public-original/. */
  media: string;
};

export function archiveYear(date: string) {
  return date.slice(0, 4);
}

export const archives: ArchiveEvent[] = [
  {
    name: 'Carnaval de Lörrach',
    date: '2025',
    media: 'media/archives/2025/lörrach',
  },
  {
    name: 'Carnaval de Pfastatt',
    date: '2025',
    media: 'media/archives/2025/pfastatt',
  },
  {
    name: 'Internationales Narrentreffen de Schwörstadt',
    date: '2024-02-04',
    media: 'media/archives/2024/schwörstadt',
  },
  {
    name: 'Carnaval de Lörrach',
    date: '2024-02-11',
    media: 'media/archives/2024/lörrach',
  },
  {
    name: 'Carnaval de Pfastatt',
    date: '2024-03-10',
    media: 'media/archives/2024/pfastatt',
  },
  {
    name: 'Carnaval de Schlierbach',
    date: '2024-03-16',
    media: 'media/archives/2024/schlierbach',
  },
  {
    name: 'Carnaval de Cernay',
    date: '2023-04-02',
    media: 'media/archives/2023/cernay',
  },
  {
    name: 'Carnaval de Pfastatt',
    date: '2023-03-12',
    media: 'media/archives/2023/pfastatt',
  },
  {
    name: 'Visite à l\'EHPAD Jean DOLLFUS',
    date: '2023-03-04',
    media: 'media/archives/2023/ehpad-jean-dollfus',
  },
  {
    name: 'Carnaval de Mulhouse',
    date: '2023-02-26',
    media: 'media/archives/2023/mulhouse',
  },
  {
    name: 'Carnaval de Lörrach',
    date: '2023-02-19',
    media: 'media/archives/2023/lörrach',
  },
  {
    name: 'Carnaval de Kembs',
    date: '2022-02-19',
    media: 'media/archives/2022/kembs',
  },
];

export const archiveYears = [...new Set(archives.map((event) => archiveYear(event.date)))].sort(
  (a, b) => Number(b) - Number(a),
);

export const latestArchiveYear = archiveYears[0] ?? String(new Date().getFullYear());
