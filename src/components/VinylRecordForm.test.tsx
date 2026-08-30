// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
import VinylRecordForm from './VinylRecordForm';

afterEach(() => {
  cleanup();
});

describe('VinylRecordFrom', () => {
  test('入力した内容でコールバックが呼ばれる', async () => {
    const user = userEvent.setup();
    const addVinylRecordList = vi.fn();

    render(<VinylRecordForm addVinylRecordList={addVinylRecordList} />);

    await user.type(
      screen.getByRole('textbox', { name: 'アーティスト' }),
      'Miles Davis',
    );

    await user.type(
      screen.getByRole('textbox', { name: 'タイトル' }),
      'Kind of Blue',
    );

    await user.type(
      screen.getByRole('textbox', { name: 'YouTube URL' }),
      'https://www.youtube.com/watch?v=miles',
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'ジャンル' }),
      'SOUL',
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: '欲しい度' }),
      '2',
    );

    await user.click(screen.getByRole('button', { name: '登録' }));

    expect(addVinylRecordList).toHaveBeenCalledOnce();
    expect(addVinylRecordList).toHaveBeenCalledWith({
      artist: 'Miles Davis',
      title: 'Kind of Blue',
      youtubeUrl: 'https://www.youtube.com/watch?v=miles',
      genre: 'SOUL',
      level: 2,
    });
  });

  test('送信後に入力内容を初期値へ戻す', async () => {
    const user = userEvent.setup();

    render(<VinylRecordForm addVinylRecordList={vi.fn()} />);

    const artistInput = screen.getByRole('textbox', {
      name: 'アーティスト',
    });

    const titleInput = screen.getByRole('textbox', {
      name: 'タイトル',
    });

    const youtubeUrlInput = screen.getByRole('textbox', {
      name: 'YouTube URL',
    });

    const genreSelect = screen.getByRole('combobox', {
      name: 'ジャンル',
    });

    const levelSelect = screen.getByRole('combobox', {
      name: '欲しい度',
    });

    await user.type(artistInput, 'Miles Davis');
    await user.type(titleInput, 'Kind of Blue');
    await user.type(youtubeUrlInput, 'https://www.youtube.com/watch?v=miles');
    await user.selectOptions(genreSelect, 'SOUL');
    await user.selectOptions(levelSelect, '1');

    await user.click(
      screen.getByRole('button', {
        name: '登録',
      }),
    );

    expect(artistInput).toHaveValue('');
    expect(titleInput).toHaveValue('');
    expect(youtubeUrlInput).toHaveValue('');
    expect(genreSelect).toHaveValue('HIP HOP');
    expect(levelSelect).toHaveValue('3');
  });
});
