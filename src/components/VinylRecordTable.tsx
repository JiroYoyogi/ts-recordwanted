import './VinylRecordTable.css';
import type { VinylRecord } from '../types/record';

interface VinylRecordTableProps {
  records: VinylRecord[];
}

function VinylRecordTable({ records }: VinylRecordTableProps) {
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
        {records.map((record) => (
          <tr key={record.id} className="record-table__item">
            <td className="item__artist">{record.artist}</td>

            <td className="item__title">{record.title}</td>

            <td className="item__purchased">
              {record.purchased ? '済' : '未'}
            </td>

            <td className="item__registration-date">{record.createdAt}</td>

            <td className="item__genre">{record.genre}</td>

            <td className="item__level">{'★'.repeat(record.level)}</td>

            <td className="item__youtube">
              <a href={record.youtubeUrl}>{record.youtubeUrl}</a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default VinylRecordTable;
