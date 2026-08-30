// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import type { VinylRecord } from '../types/record';
import VinylRecordTable from './VinylRecordTable';

afterEach(() => {
  cleanup();
});

function createRecord(overrides: Partial<VinylRecord> = {}): VinylRecord {
  return {
    id: 'record-id',
    artist: 'Artist',
    title: 'Title',
    youtubeUrl: 'https://www.youtube.com/watch?v=example',
    genre: 'HIP HOP',
    level: 1,
    purchased: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('VinylRecordTable', () => {
  test('購入済み、欲しい度、YouTube URLを表示する', () => {
    const youtubeUrl = 'https://www.youtube.com/watch?v=miles';

    render(<VinylRecordTable records={[createRecord({ youtubeUrl })]} />);

    expect(screen.getByRole('link')).toHaveAttribute('href', youtubeUrl);
  });

  test('購入済みなら「済」と表示する', () => {
    render(<VinylRecordTable records={[createRecord({ purchased: true })]} />);
    expect(screen.getByText('済')).toBeInTheDocument();
  });

  test('未購入なら「未」と表示する', () => {
    render(<VinylRecordTable records={[createRecord({ purchased: false })]} />);
    expect(screen.getByText('未')).toBeInTheDocument();
  });

  test.each([
    [1, '★'],
    [2, '★★'],
    [3, '★★★'],
  ] as const)('欲しい度が%sならば「%s」と表示する', (level, expected) => {
    render(<VinylRecordTable records={[createRecord({ level })]} />);
    // 1回目：level = 1 → 画面内に「★」があるか
    // 2回目：level = 2 → 画面内に「★★」があるか
    // 3回目：level = 3 → 画面内に「★★★」があるか
    expect(screen.getByText(expected)).toBeInTheDocument();
  });
});
