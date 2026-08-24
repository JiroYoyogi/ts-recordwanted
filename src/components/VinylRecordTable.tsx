import './VinylRecordTable.css';

function VinylRecordTable() {
  return (
    <table className="record-table">
      <thead className="record-table__header">
        <tr className="record-table__item">
          <th className="item__artist">アーティスト</th>
          <th className="item__title">タイトル</th>
          <th className="item__purchased">購入完了</th>
          <th className="item__registration-date">登録日</th>
          <th className="item__genre">ジャンル</th>
          <th className="item__level">欲しい度</th>
          <th className="item__youtube">YouTube</th>
        </tr>
      </thead>
      <tbody className="record-table__body">
        <tr className="record-table__item">
          <td className="item__artist">Sounds Of Blackness</td>
          <td className="item__title">
            Everything Is Gonna Be Alright (CJ's Extended)
          </td>
          <td className="item__purchased">済</td>
          <td className="item__registration-date">2026年1月1日</td>
          <td className="item__genre">R&B</td>
          <td className="item__level">★★★</td>
          <td className="item__youtube">
            <a href="https://www.youtube.com/watch?v=tquEraeQOR0">
              https://www.youtube.com/watch?v=tquEraeQOR0
            </a>
          </td>
        </tr>
        <tr className="record-table__item">
          <td className="item__artist">Sounds Of Blackness</td>
          <td className="item__title">
            Everything Is Gonna Be Alright (CJ's Extended)
          </td>
          <td className="item__purchased">未</td>
          <td className="item__registration-date">2026年1月1日</td>
          <td className="item__genre">R&B</td>
          <td className="item__level">★★★</td>
          <td className="item__youtube">
            <a href="https://www.youtube.com/watch?v=tquEraeQOR0">
              https://www.youtube.com/watch?v=tquEraeQOR0
            </a>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export default VinylRecordTable;
