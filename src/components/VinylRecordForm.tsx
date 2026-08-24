import './VinylRecordForm.css';

function VinylRecordForm() {
  return (
    <form className="form">
      <div className="form__item">
        <label htmlFor="item-artist">アーティスト</label>
        <input type="text" name="artist" id="item-artist" />
      </div>
      <div className="form__item">
        <label htmlFor="item-title">タイトル</label>
        <input type="text" name="title" id="item-title" />
      </div>
      <div className="form__item">
        <label htmlFor="item-youtube">YouTube URL</label>
        <input type="url" name="youtube" id="item-youtube" className="long" />
      </div>
      <div className="form__item">
        <label htmlFor="item-genre">ジャンル</label>
        <select name="genre" id="item-genre">
          <option value="hiphop">HIP HOP</option>
          <option value="rb">R&B</option>
          <option value="soul">SOUL</option>
        </select>
      </div>
      <div className="form__item">
        <label htmlFor="item-level">欲しい度</label>
        <select name="level" id="item-level">
          <option value="3">★★★</option>
          <option value="2">★★</option>
          <option value="1">★</option>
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
