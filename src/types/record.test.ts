import { describe, expect, test } from 'vitest';
import { GENRES, WANT_LEVELS, isGenre, isWantLevel } from './record';

// isGenre関数のテスト
describe('isGenre', () => {
  test.each(GENRES)('%sは有効なジャンルである', (genre) => {
    expect(isGenre(genre)).toBe(true);
  });

  // ちゃんと無いものを false にするか
  test.each(['ROCK', 'hip hop', '', 'HIPHOP'])(
    '%sは無効なジャンルである',
    (value) => {
      expect(isGenre(value)).toBe(false);
    },
  );
});

// isWantLevel関数のテスト
describe('isWantLevel', () => {
  test.each(WANT_LEVELS)('%sは有効な欲しい度である', (level) => {
    expect(isWantLevel(level)).toBe(true);
  });
  test.each([0, 4, -1, 1.5, Number.NaN])(
    '%sは無効な欲しい度である',
    (value) => {
      expect(isWantLevel(value)).toBe(false);
    },
  );
});
