import type { VinylRecord } from '../types/record';

export const dummyVinylRecords: VinylRecord[] = [
  {
    id: 'record-1',
    artist: 'Sounds Of Blackness',
    title: "Everything Is Gonna Be Alright (CJ's Extended)",
    youtubeUrl: 'https://www.youtube.com/watch?v=tquEraeQOR0',
    genre: 'R&B',
    level: 3,
    purchased: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'record-2',
    artist: 'Example Artist',
    title: 'Example Title',
    youtubeUrl: 'https://www.youtube.com/watch?v=example',
    genre: 'SOUL',
    level: 2,
    purchased: false,
    createdAt: '2026-01-10T00:00:00.000Z',
    updatedAt: '2026-01-10T00:00:00.000Z',
  },
];
