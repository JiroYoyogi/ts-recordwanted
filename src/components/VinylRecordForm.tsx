import './VinylRecordForm.css';
import { GENRES, WANT_LEVELS, isGenre, isWantLevel } from '../types/record';
import type { CreateVinylRecordInput } from '../types/record';
import { useState } from 'react';

const initialFormData = {
  artist: '',
  title: '',
  genre: 'HIP HOP',
  level: 3,
  youtubeUrl: '',
} satisfies CreateVinylRecordInput;

interface VinylRecordFormProps {
  addVinylRecordList: (input: CreateVinylRecordInput) => void;
}

function VinylRecordForm({ addVinylRecordList }: VinylRecordFormProps) {
  const [formData, setFormData] =
    useState<CreateVinylRecordInput>(initialFormData);

  // K はフォームデータに実在するプロパティ名に限る
  // value は選択したプロパティに対応する型
  const changeFormField = <K extends keyof CreateVinylRecordInput>(
    key: K,
    value: CreateVinylRecordInput[K],
  ) => {
    setFormData((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSubmit = (event: React.SubmitEvent) => {
    event.preventDefault();
    addVinylRecordList(formData);
    setFormData(initialFormData);
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form__item">
        <label htmlFor="item-artist">アーティスト</label>
        <input
          type="text"
          name="artist"
          id="item-artist"
          value={formData.artist}
          onChange={(event) => changeFormField('artist', event.target.value)}
        />
      </div>
      <div className="form__item">
        <label htmlFor="item-title">タイトル</label>
        <input
          type="text"
          name="title"
          id="item-title"
          value={formData.title}
          onChange={(event) => changeFormField('title', event.target.value)}
        />
      </div>
      <div className="form__item">
        <label htmlFor="item-youtube">YouTube URL</label>
        <input
          type="url"
          name="youtube"
          id="item-youtube"
          className="long"
          value={formData.youtubeUrl}
          onChange={(event) =>
            changeFormField('youtubeUrl', event.target.value)
          }
        />
      </div>
      <div className="form__item">
        <label htmlFor="item-genre">ジャンル</label>
        <select
          name="genre"
          id="item-genre"
          value={formData.genre}
          onChange={(event) => {
            const value = event.target.value;

            if (isGenre(value)) {
              changeFormField('genre', value);
            }
          }}
        >
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </div>
      <div className="form__item">
        <label htmlFor="item-level">欲しい度</label>
        <select
          name="level"
          id="item-level"
          value={formData.level}
          onChange={(event) => {
            const value = Number(event.target.value);

            if (isWantLevel(value)) {
              changeFormField('level', value);
            }
          }}
        >
          {WANT_LEVELS.toReversed().map((level) => (
            <option key={level} value={level}>
              {'★'.repeat(level)}
            </option>
          ))}
        </select>
      </div>
      <div className="form__item">
        <button className="button-register" type="submit">
          登録
        </button>
      </div>
    </form>
  );
}

export default VinylRecordForm;
