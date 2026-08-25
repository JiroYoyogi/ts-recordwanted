# 02 ドメイン型とダミーデータを作成する

## このドキュメントの用途

このファイルは、人間向けの完成コード集ではなく、CodexやClaudeなどのAIエージェントがこの工程を別セッションでも再現できるようにするための作業指示書である。

エージェントは作業開始前にルートの`AGENTS.md`を読み、このプロジェクトがTypeScriptの復習を主目的としていることを確認すること。ユーザーから実装を明示的に依頼されていない場合は、すべてを一度に実装せず、各手順の目的とTypeScript上の意味を説明しながら進めること。

## 開始時点

- React + TypeScript + Viteの環境構築が完了している。
- Prettier、Oxlint、リセットCSS、グローバルCSSが導入済みである。
- ヘッダー、フッター、入力フォーム、フィルター、レコード一覧が静的なHTMLとCSSで作成済みである。
- `VinylRecordTable.tsx`にはレコード行が直接ハードコードされている。
- フォーム入力、state、登録処理、永続化などの機能はまだ実装しない。
- Git上では、静的UIを作成したコミットまでを前工程として扱う。コミットIDに依存せず、実際のファイルを確認して開始状態を判断すること。

## この工程のゴール

次のデータフローを、TypeScriptの型がつながった状態で作る。

```text
ドメイン型
  ↓
型付きダミーデータ
  ↓
App
  ↓ props
VinylRecordTable
  ↓ map
一覧表示
```

この工程の完了時には、次の状態になっていること。

- 音楽レコードを表すドメイン型が定義されている。
- ジャンルと欲しい度に、取り得る値を限定したunion typeが使われている。
- フォーム登録用の入力型が`Omit`でドメイン型から派生している。
- ダミーデータが`VinylRecord[]`として型チェックされている。
- `App`から`VinylRecordTable`へpropsでダミーデータが渡されている。
- `VinylRecordTable`が`map`で一覧行を生成している。
- format、lint、buildが成功する。

## この工程で扱うTypeScript

- `type`
- `interface`
- union type
- `Omit`
- 配列型の`VinylRecord[]`
- propsを表す`interface`
- `import type`
- コールバック引数の型推論

## 変更対象

```text
src/
├── App.tsx
├── components/
│   └── VinylRecordTable.tsx
├── data/
│   └── dummyVinylRecords.ts
└── types/
    └── record.ts
```

既存の見た目とCSSは、この工程では原則として変更しない。

## 実装手順

### 1. 現在の実装を確認する

最初に次のファイルを読むこと。

- `AGENTS.md`
- `src/App.tsx`
- `src/components/VinylRecordTable.tsx`
- `src/components/VinylRecordForm.tsx`

既に同等の変更が入っている場合は重複して実装しない。不足している部分だけを案内または修正する。

### 2. ドメイン型を定義する

`src/types/record.ts`を作成し、次の型をexportする。

```ts
export type Genre = 'HIP HOP' | 'R&B' | 'SOUL' | 'FUNK' | 'OTHERS';

export type WantLevel = 1 | 2 | 3;

export interface VinylRecord {
  id: string;
  artist: string;
  title: string;
  purchased: boolean;
  genre: Genre;
  level: WantLevel;
  youtubeUrl: string;
  createdAt: string;
  updatedAt: string;
}

export type CreateVinylRecordInput = Omit<
  VinylRecord,
  'id' | 'purchased' | 'createdAt' | 'updatedAt'
>;
```

エージェントは、少なくとも次の点をユーザーへ説明する。

- `Genre`と`WantLevel`は候補を限定するため、union typeとして`type`で定義している。
- `VinylRecord`はアプリの中心となるオブジェクト構造であるため、プロジェクト方針に従って`interface`で定義している。ただし、技術的には`type`でも表現できる。
- `CreateVinylRecordInput`は完成済みレコードから作る派生型なので、`Omit`の結果に`type`で名前を付けている。
- `id`、購入状態、作成日時、更新日時はフォーム利用者が入力する値ではないため、作成用入力型から除外している。
- 型に`export`を付け、必要なファイルが明示的にimportできるモジュールにする。

日時は表示用の`2026年1月1日`ではなく、保存・比較しやすいISO 8601形式の文字列を持たせる。画面用の整形は後の工程で扱う。

### 3. 型付きダミーデータを作成する

`src/data/dummyVinylRecords.ts`を作成する。

```ts
import type { VinylRecord } from '../types/record';

export const dummyVinylRecords: VinylRecord[] = [
  // VinylRecordを満たすダミーデータを2件程度定義する
];
```

各要素には、`VinylRecord`の全プロパティを含める。データ例では次のような値を使用できる。

```ts
{
  id: 'record-1',
  artist: 'Sounds Of Blackness',
  title: "Everything Is Gonna Be Alright (CJ's Extended)",
  youtubeUrl: 'https://www.youtube.com/watch?v=tquEraeQOR0',
  genre: 'R&B',
  level: 3,
  purchased: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}
```

エージェントは、少なくとも次の点を説明する。

- `VinylRecord[]`は「要素が`VinylRecord`である配列」を表す。
- `genre: 'ROCK'`、`level: 5`、`purchased: 'yes'`などは型エラーになる。
- `import type`は実行時の値ではなく、型としてだけ利用するimportである。

この工程では`satisfies`を無理に導入せず、まずは明示的な`VinylRecord[]`を使う。

### 4. 一覧コンポーネントにpropsの型を定義する

`src/components/VinylRecordTable.tsx`で`VinylRecord`を型としてimportする。

```ts
import type { VinylRecord } from '../types/record';

interface VinylRecordTableProps {
  records: VinylRecord[];
}
```

コンポーネントはpropsから`records`を受け取る。

```ts
function VinylRecordTable({ records }: VinylRecordTableProps) {
  // JSX
}
```

エージェントは、`VinylRecordTableProps`がコンポーネントへ渡せる値の構造を定義していることを説明する。

### 5. ハードコードされた行を`map`へ置き換える

`tbody`内に直接書かれているレコード行を削除し、`records.map(...)`で行を生成する。

実装条件は次のとおり。

- 各行の`key`には`record.id`を使用する。
- 購入状態は`record.purchased`から表示を分岐する。
- 欲しい度は`'★'.repeat(record.level)`で表示できる。
- YouTubeリンクの`href`と表示文字列には`record.youtubeUrl`を使う。
- CSSクラスは既存の見た目を維持するため、そのまま利用してよい。

```tsx
<tbody>
  {records.map((record) => (
    <tr key={record.id} className="record-table__item">
      <td className="item__artist">{record.artist}</td>
      <td className="item__title">{record.title}</td>
      <td className="item__purchased">{record.purchased ? '済' : '未'}</td>
      <td className="item__registration-date">{record.createdAt}</td>
      <td className="item__genre">{record.genre}</td>
      <td className="item__level">{'★'.repeat(record.level)}</td>
      <td className="item__youtube">
        <a href={record.youtubeUrl}>{record.youtubeUrl}</a>
      </td>
    </tr>
  ))}
</tbody>
```

`records`が`VinylRecord[]`なので、`map`のコールバック引数`record`は明示的に注釈しなくても`VinylRecord`と推論される。この型推論をユーザーへ説明する。

この時点では、行を`VinylRecordRow`コンポーネントへ分割しない。クリック処理やモーダル表示など、行固有の責務が増えた段階で検討する。

### 6. `App`からダミーデータを渡す

`src/App.tsx`でダミーデータをimportする。

```ts
import { dummyVinylRecords } from './data/dummyVinylRecords';
```

一覧コンポーネントへpropsとして渡す。

```tsx
<VinylRecordTable records={dummyVinylRecords} />
```

この工程では、まだ`useState`へ移さない。まず、型付きデータがpropsを通って正しく表示されることだけを確認する。

## 検証

次のコマンドを実行する。

```bash
npm run format
npm run lint
npm run build
```

必要に応じて開発サーバーを起動し、ダミーデータが一覧に表示されることを確認する。

```bash
npm run dev
```

## 完了条件

- `src/types/record.ts`からすべての型をimportできる。
- 不正なジャンルや欲しい度をダミーデータへ設定すると、TypeScriptがエラーを検出する。
- `VinylRecordTable`内にレコード固有の値が直接ハードコードされていない。
- `App`から渡された件数と同じ数の行が表示される。
- 各行に安定した`key`として`record.id`が設定されている。
- `npm run format`、`npm run lint`、`npm run build`が成功する。

## この工程では扱わないこと

次の内容へ勝手に進まないこと。

- フォームをcontrolled componentにする
- `useState`で一覧データを管理する
- フォームからレコードを登録する
- 並び替えや絞り込みを実装する
- モーダルで編集・削除する
- `localStorage`へ保存する
- Repositoryを作る
- type guardで外部データを検証する
- Jestを導入する

## 次の工程

次は、`App`で`VinylRecord[]`を`useState`として管理し、フォームから`CreateVinylRecordInput`を受け取って新しいレコードを一覧へ追加する。
