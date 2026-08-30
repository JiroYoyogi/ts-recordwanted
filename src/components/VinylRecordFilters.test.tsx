// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
import VinylRecordFilters from './VinylRecordFilters';

afterEach(() => {
  cleanup();
});

// 関数コンポーネントの型を取得
// React.ComponentProps<T> ... 関数の引数の型を抽出
type VinylRecordFiltersProps = React.ComponentProps<typeof VinylRecordFilters>;

function renderFilters(overrides: Partial<VinylRecordFiltersProps> = {}) {
  const props: React.ComponentProps<typeof VinylRecordFilters> = {
    genreFilter: 'ALL',
    purchaseFilter: 'ALL',
    sortOrder: 'date-desc',
    onGenreFilterChange: vi.fn(),
    onPurchaseFilterChange: vi.fn(),
    onSortOrderChange: vi.fn(),
    ...overrides,
  };

  render(<VinylRecordFilters {...props} />);
}

describe('VinylRecordFilters', () => {
  test('ジャンルボタンを押すとコールバックが選択したジャンルで呼ばれる', async () => {
    const user = userEvent.setup();
    // 1. この関数が呼ばれたかどうかのテスト。実際の挙動は見ない
    const onGenreFilterChange = vi.fn();
    renderFilters({ onGenreFilterChange });
    // 2. クリック操作
    await user.click(screen.getByRole('button', { name: 'SOUL' }));
    // 3. 1の関数が1度実行されたか
    expect(onGenreFilterChange).toHaveBeenCalledOnce();
    // 4. 1の関数SOULで呼ばされたか
    expect(onGenreFilterChange).toHaveBeenCalledWith('SOUL');
  });

  test('購入状態ボタンを押すとコールバックが選択した購入状態で呼ばれる', async () => {
    const user = userEvent.setup();
    const onPurchaseFilterChange = vi.fn();
    renderFilters({ onPurchaseFilterChange });

    await user.click(screen.getByRole('button', { name: '済' }));

    expect(onPurchaseFilterChange).toHaveBeenCalledOnce();
    expect(onPurchaseFilterChange).toHaveBeenCalledWith('PURCHASED');
  });

  test('propsで指定されたジャンルを選択状態として表示する', () => {
    renderFilters({ genreFilter: 'SOUL' });
    // aria-pressedがtrueのSOULボタンが存在するか
    expect(
      screen.getByRole('button', { name: 'SOUL', pressed: true }),
    ).toBeInTheDocument();
    // aria-pressedがfalseのALLボタンが存在するか
    expect(
      screen.getByRole('button', { name: 'ALL', pressed: false }),
    ).toBeInTheDocument();
  });

  test('propsで指定された購入状態を選択状態として表示する', () => {
    renderFilters({ purchaseFilter: 'UNPURCHASED' });
    expect(
      screen.getByRole('button', { name: '未', pressed: true }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '済', pressed: false }),
    ).toBeInTheDocument();
  });

  test('ソート選択を変更するとコールバックが選択した値で呼ばれる', async () => {
    const user = userEvent.setup();
    const onSortOrderChange = vi.fn();
    renderFilters({ onSortOrderChange });

    const sortSelect = screen.getByRole('combobox', { name: '並び順' });
    await user.selectOptions(sortSelect, 'artist-asc');

    expect(onSortOrderChange).toHaveBeenCalledOnce();
    expect(onSortOrderChange).toHaveBeenCalledWith('artist-asc');
  });

  test('propsで指定されたソート順を選択欄に表示する', () => {
    // 並び順を artist-desc とする
    renderFilters({ sortOrder: 'artist-desc' });
    const sortSelect = screen.getByRole('combobox', { name: '並び順' });
    // 並び順が artist-desc であるか？
    expect(sortSelect).toHaveValue('artist-desc');
  });
});
