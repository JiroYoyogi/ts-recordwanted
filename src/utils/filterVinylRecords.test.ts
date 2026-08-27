import { describe, expect, test } from 'vitest';
import type { VinylRecord } from '../types/record';
import { filterVinylRecords } from './filterVinylRecords';

function createRecord(overrides: Partial<VinylRecord> = {}): VinylRecord {
  return {
    id: 'record-default',
    artist: 'Default Artist',
    title: 'Default Title',
    youtubeUrl: 'https://www.youtube.com/watch?v=default',
    genre: 'HIP HOP',
    level: 1,
    purchased: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

const records: VinylRecord[] = [
  createRecord({
    id: 'record-1',
    artist: 'Artist A',
    genre: 'R&B',
    purchased: true,
  }),
  createRecord({
    id: 'record-2',
    artist: 'Artist B',
    genre: 'SOUL',
  }),
  createRecord({
    id: 'record-3',
    artist: 'Artist C',
    genre: 'R&B',
  }),
];

describe('filterVinylRecords', () => {
  test('ジャンルと購入状態がALLの場合はすべてのレコードを返す', () => {
    const result = filterVinylRecords(records, 'ALL', 'ALL');
    expect(result).toEqual(records);
  });

  test('指定したジャンルのレコードだけを返す', () => {
    const result = filterVinylRecords(records, 'R&B', 'ALL');
    expect(result.map((record) => record.id)).toEqual(['record-1', 'record-3']);
  });

  test('該当するジャンルがない場合は空配列を返す', () => {
    const result = filterVinylRecords(records, 'FUNK', 'ALL');
    expect(result).toEqual([]);
  });

  test('購入済みのレコードだけを返す', () => {
    const result = filterVinylRecords(records, 'ALL', 'PURCHASED');
    expect(result.map((record) => record.id)).toEqual(['record-1']);
  });

  test('未購入のレコードだけを返す', () => {
    const result = filterVinylRecords(records, 'ALL', 'UNPURCHASED');
    expect(result.map((record) => record.id)).toEqual(['record-2', 'record-3']);
  });

  test('ジャンルと購入状態の両方に一致するレコードだけを返す', () => {
    const result = filterVinylRecords(records, 'R&B', 'UNPURCHASED');
    expect(result.map((record) => record.id)).toEqual(['record-3']);
  });

  test('絞り込み前の配列を変更しない', () => {
    const originalRecords = records.map((record) => ({ ...record }));
    filterVinylRecords(records, 'R&B', 'ALL');
    expect(records).toEqual(originalRecords);
  });
});
