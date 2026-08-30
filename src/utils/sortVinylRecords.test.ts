import { describe, expect, test } from 'vitest';
import type { VinylRecord } from '../types/record';
import { sortVinylRecords } from './sortVinylRecords';

function createRecord(overrides: Partial<VinylRecord> = {}): VinylRecord {
  return {
    id: 'record-id',
    artist: 'Artist',
    title: 'Title',
    youtubeUrl: '',
    genre: 'HIP HOP',
    level: 1,
    purchased: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function createRecords(): VinylRecord[] {
  return [
    createRecord({
      id: '1',
      artist: 'The Beatles',
      createdAt: '2026-01-02T00:00:00.000Z',
    }),
    createRecord({
      id: '2',
      artist: 'Aretha Franklin',
      createdAt: '2026-01-03T00:00:00.000Z',
    }),
    createRecord({
      id: '3',
      artist: 'Miles Davis',
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
  ];
}

describe('sortVinylRecords', () => {
  test('artist-ascならアーティスト名の昇順に並べる', () => {
    const records = createRecords();
    const result = sortVinylRecords(records, 'artist-asc');
    expect(result.map((record) => record.artist)).toEqual([
      'Aretha Franklin',
      'Miles Davis',
      'The Beatles',
    ]);
  });

  test('artist-descならアーティスト名の降順に並べる', () => {
    const records = createRecords();
    const result = sortVinylRecords(records, 'artist-desc');
    expect(result.map((record) => record.artist)).toEqual([
      'The Beatles',
      'Miles Davis',
      'Aretha Franklin',
    ]);
  });

  test('date-ascなら公開日の昇順に並べる', () => {
    const records = createRecords();
    const result = sortVinylRecords(records, 'date-asc');
    expect(result.map((record) => record.artist)).toEqual([
      'Miles Davis',
      'The Beatles',
      'Aretha Franklin',
    ]);
  });

  test('date-descなら公開日の降順に並べる', () => {
    const records = createRecords();
    const result = sortVinylRecords(records, 'date-desc');
    expect(result.map((record) => record.artist)).toEqual([
      'Aretha Franklin',
      'The Beatles',
      'Miles Davis',
    ]);
  });
  // 破壊的な変更をしないかどうか（sort, toSorted）
  test('元の配列を変更せず、新しい配列を返す', () => {
    const records = createRecords();
    const originalOrder = [...records];
    const result = sortVinylRecords(records, 'artist-asc');
    expect(records).toEqual(originalOrder);
    expect(result).not.toBe(records);
  });

  test('空配列を渡した場合は空配列を返す', () => {
    const result = sortVinylRecords([], 'artist-asc');
    expect(result).toEqual([]);
  });

  test('レコードが1件の場合はそのレコードを返す', () => {
    const records = [
      createRecord({
        artist: 'Miles Davis',
      }),
    ];

    const result = sortVinylRecords(records, 'artist-asc');

    expect(result.map((record) => record.artist)).toEqual(['Miles Davis']);
  });

  test('同じアーティスト名のレコードもすべて保持する', () => {
    const records = [
      createRecord({
        artist: 'Miles Davis',
        title: 'Kind of Blue',
      }),
      createRecord({
        artist: 'Miles Davis',
        title: 'Bitches Brew',
      }),
    ];

    const result = sortVinylRecords(records, 'artist-asc');

    expect(result.map((record) => record.title)).toEqual([
      'Kind of Blue',
      'Bitches Brew',
    ]);
  });

  test('同じ登録日時のレコードもすべて保持する', () => {
    const records = [
      createRecord({
        title: 'Kind of Blue',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
      createRecord({
        title: 'Bitches Brew',
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
    ];

    const result = sortVinylRecords(records, 'date-asc');

    expect(result.map((record) => record.title)).toEqual([
      'Kind of Blue',
      'Bitches Brew',
    ]);
  });
});
