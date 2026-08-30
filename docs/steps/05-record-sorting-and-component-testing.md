# 05 レコードの並び替えとReactコンポーネントのテスト

## このドキュメントの用途

このファイルは、人間向けの完成コード集ではなく、CodexやClaudeなどのAIエージェントがこの工程を別セッションでも再現できるようにするための作業指示書である。

エージェントは作業開始前にルートの`AGENTS.md`、`docs/steps/04-record-filtering.md`を読むこと。このプロジェクトの主目的は、アプリを早く完成させることではなく、実装とテストを通して実用的なTypeScriptを復習することである。

ユーザーから実装を明示的に依頼されていない場合は、ソート型、純粋関数、UIへの接続、テスト環境、コンポーネントテストを小さく分けて説明しながら進めること。

## 開始時点

- `App`が全レコードを`VinylRecord[]`のstateとして管理している。
- ジャンルと購入状態のフィルター条件がstateとして管理されている。
- `filterVinylRecords`がReactから分離された純粋関数として存在する。
- 絞り込み後の配列が`VinylRecordTable`へ渡されている。
- `VinylRecordFilters`には静的なソート用`select`があるが、まだstateや並び替え処理に接続されていない。
- Vitestが導入済みで、type guardと絞り込み関数のテストがある。
- React Testing Library、user-event、jsdomはまだ導入されていない。
- Git上では、ジャンルと購入状態による絞り込みを実装したコミットまでを前工程として扱う。コミットIDに依存せず、実際のファイルを確認して開始状態を判断すること。

## この工程のゴール

絞り込み後のレコードを、選択した並び順で表示する。

```text
vinylRecordList
  + genreFilter / purchaseFilter
  ↓ filterVinylRecords
filteredVinylRecords
  + sortOrder
  ↓ sortVinylRecords
sortedVinylRecords
  ↓
VinylRecordTable
```

さらにReactコンポーネントのテスト環境を導入し、純粋関数のテストでは確認できないUI固有の振る舞いを検証する。

この工程の完了時には、次の状態になっていること。

- アーティスト名を昇順・降順に並べ替えられる。
- 登録日を古い順・新しい順に並べ替えられる。
- ソート候補、型、表示ラベルが型でつながっている。
- DOMから受け取ったソート値をtype guardで検証する。
- `select`の表示値とReact stateが一致する。
- ソート処理がReactコンポーネントの外へ純粋関数として分離されている。
- ソート処理が元の配列を変更せず、新しい配列を返す。
- ソートの主要な分岐がVitestでテストされている。
- React Testing Library、jest-dom、user-event、jsdomが導入されている。
- 一覧、フィルター、フォームの意味のあるUI固有の振る舞いがテストされている。
- テスト間でDOMが共有されない。
- test、format、lint、buildが成功する。

## この工程で扱うTypeScript

- `typeof`
- `as const`
- readonly tupleからのunion type導出
- `Record<K, V>`
- type predicateを使ったtype guard
- propsを表す`interface`
- 関数型
- `useState<T>`
- `Partial<T>`
- `React.ComponentProps<T>`
- `typeof`でコンポーネントの型を取得する方法
- モック関数とコールバックの型
- DOM要素のroleとアクセシブルネーム

この工程では、ソート処理とコンポーネントテストに必要な型だけを扱う。高度な型を学習項目の消化だけを目的として導入しない。

## 変更対象

```text
src/
├── App.tsx
├── components/
│   ├── VinylRecordFilters.tsx
│   ├── VinylRecordFilters.test.tsx
│   ├── VinylRecordForm.test.tsx
│   └── VinylRecordTable.test.tsx
├── types/
│   └── recordSorter.ts
└── utils/
    ├── sortVinylRecords.ts
    └── sortVinylRecords.test.ts

package.json
package-lock.json
```

既存のCSSクラス名は変更しない。ただし、フィルターボタンの選択状態を支援技術へ伝えるため、`aria-pressed`を追加してよい。

## 実装手順

### 1. 現在の実装を確認する

最初に次のファイルを読むこと。

- `AGENTS.md`
- `docs/steps/04-record-filtering.md`
- `src/types/record.ts`
- `src/types/recordFilters.ts`
- `src/utils/filterVinylRecords.ts`
- `src/App.tsx`
- `src/components/VinylRecordFilters.tsx`
- `src/components/VinylRecordForm.tsx`
- `src/components/VinylRecordTable.tsx`

既に同等の変更が入っている場合は重複して実装しない。不足している部分だけを案内または修正する。

### 2. ソート候補と型を定義する

`src/types/recordSorter.ts`を作成する。

```ts
export const SORT_ORDERS = [
  'date-desc',
  'date-asc',
  'artist-asc',
  'artist-desc',
] as const;

export type SortOrders = (typeof SORT_ORDERS)[number];
```

エージェントは、少なくとも次の点をユーザーへ説明する。

- `as const`によって各要素が文字列リテラル型として保持される。
- `typeof SORT_ORDERS`で値からtuple型を取得する。
- `[number]`で配列要素のunion typeを取り出す。
- 定数とunion typeを別々に手書きしないため、候補追加時の更新漏れを減らせる。

プロジェクト内では`SortOrders`という名前を使っている。後から単数形の`SortOrder`へ変更する場合は、関連ファイルを一貫して変更すること。

### 3. `Record`でソートラベルを定義する

```ts
export const SORT_ORDERS_LABELS: Record<SortOrders, string> = {
  'artist-asc': 'アーティスト名：　A → Z',
  'artist-desc': 'アーティスト名：　Z → A',
  'date-asc': '登録日：　古 → 新',
  'date-desc': '登録日：　新 → 古',
};
```

`Record<SortOrders, string>`により、すべてのソート値に表示ラベルが必要になる。候補を追加してラベルを追加し忘れた場合はTypeScriptが検出する。

日付ラベルと比較処理の方向を一致させること。

```text
date-asc  = 古い日時 → 新しい日時
date-desc = 新しい日時 → 古い日時
```

### 4. DOMの値を検証するtype guardを作る

```ts
export function isSortOrder(value: string): value is SortOrders {
  return SORT_ORDERS.includes(value as SortOrders);
}
```

`select`の`event.target.value`は`string`であり、TypeScriptは自動的に`SortOrders`だと判断しない。type guardが`true`を返したブロック内で、値を`SortOrders`へ絞り込む。

この実装内部の型アサーションは、`includes`へ候補型として渡すために使っている。UI側で検証せず、直接`event.target.value as SortOrders`としてコールバックへ渡さないこと。

### 5. ソート処理を純粋関数として分離する

`src/utils/sortVinylRecords.ts`を作成する。

```ts
export function sortVinylRecords(
  records: VinylRecord[],
  sortType: SortOrders,
): VinylRecord[] {
  switch (sortType) {
    case 'artist-asc':
      return records.toSorted((a, b) => a.artist.localeCompare(b.artist, 'ja'));

    case 'artist-desc':
      return records.toSorted((a, b) => b.artist.localeCompare(a.artist, 'ja'));

    case 'date-asc':
      return records.toSorted((a, b) => a.createdAt.localeCompare(b.createdAt));

    case 'date-desc':
      return records.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
```

アーティスト名は`localeCompare`で比較する。降順でもコールバック引数は通常どおり`(a, b)`とし、比較する値の順序を逆にする。

```ts
// 昇順
a.artist.localeCompare(b.artist, 'ja');

// 降順
b.artist.localeCompare(a.artist, 'ja');
```

引数名を`(b, a)`へ変更しても、配列から渡される要素の順序は変わらないため、その書き方は避ける。

`createdAt`はISO 8601形式で保存されているため、同じ形式の文字列同士なら`localeCompare`で時系列順に比較できる。

`sort()`は元配列を変更する。React stateや他の処理への影響を避けるため、新しい配列を返す`toSorted()`を使用する。

### 6. ソート条件をReact stateとして管理する

`App.tsx`へstateを追加する。

```ts
const [sortOrder, setSortOrder] = useState<SortOrders>('date-desc');
```

表示用配列は、絞り込み後に並び替える。

```ts
const filteredVinylRecords = filterVinylRecords(
  vinylRecordList,
  genreFilter,
  purchaseFilter,
);

const sortedVinylRecords = sortVinylRecords(filteredVinylRecords, sortOrder);
```

一覧には`sortedVinylRecords`を渡す。

```tsx
<VinylRecordTable records={sortedVinylRecords} />
```

実装で同じ変数へ再代入しても動作するが、`filteredVinylRecords`と`sortedVinylRecords`を別名にすると、処理段階が読み取りやすい。

フィルター関数の中へソート処理を追加しない。フィルターは要素を選別し、ソートは順序を変更するため、責務とテストを分離する。

### 7. ソート選択欄をcontrolled componentにする

`VinylRecordFiltersProps`へ現在値とコールバックを追加する。

```ts
interface VinylRecordFiltersProps {
  sortOrder: SortOrders;
  genreFilter: GenreFilter;
  purchaseFilter: PurchaseFilter;
  onGenreFilterChange: (input: GenreFilter) => void;
  onPurchaseFilterChange: (input: PurchaseFilter) => void;
  onSortOrderChange: (input: SortOrders) => void;
}
```

`select`へ`value`と`onChange`を設定する。

```tsx
<select
  id="sort-order"
  name="sortOrder"
  value={sortOrder}
  onChange={(event) => {
    const value = event.target.value;

    if (isSortOrder(value)) {
      onSortOrderChange(value);
    }
  }}
>
  {SORT_ORDERS.map((type) => (
    <option key={type} value={type}>
      {SORT_ORDERS_LABELS[type]}
    </option>
  ))}
</select>
```

`value={sortOrder}`を省略しない。省略すると、React stateと画面に表示される選択肢が一致しない可能性がある。

`App`から現在値とstate setterを渡す。

```tsx
<VinylRecordFilters
  sortOrder={sortOrder}
  genreFilter={genreFilter}
  purchaseFilter={purchaseFilter}
  onGenreFilterChange={setGenreFilter}
  onPurchaseFilterChange={setPurchaseFilter}
  onSortOrderChange={setSortOrder}
/>
```

### 8. ソート関数をVitestでテストする

`src/utils/sortVinylRecords.test.ts`を作成する。

`Partial<VinylRecord>`を使ったレコード生成関数と、テストごとに新しい配列を返す`createRecords`を用意する。

```ts
function createRecords(): VinylRecord[] {
  return [
    createRecord({
      id: '1',
      artist: 'The Beatles',
      createdAt: '2026-01-02T00:00:00.000Z',
    }),
    createRecord({
      id: '2',
      artist: 'Aretha Franklin',
      createdAt: '2026-01-03T00:00:00.000Z',
    }),
    createRecord({
      id: '3',
      artist: 'Miles Davis',
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
  ];
}
```

テストファイル外の1つの配列を全テストで共有しない。実装が誤って破壊的な`sort()`へ変わった場合に、前のテスト結果が次のテストへ残ることを防ぐ。

少なくとも次の5つをテストする。

- アーティスト名の昇順
- アーティスト名の降順
- 登録日の昇順
- 登録日の降順
- 元配列を変更せず、新しい配列を返す

```ts
expect(records).toEqual(originalOrder);
expect(result).not.toBe(records);
```

空配列、1件、同値要素のテストは必須ではない。アプリの仕様として維持したい場合に追加する。フィルター結果が0件になることは通常あり得るため、空配列を受け取って例外を投げないことには一定の価値がある。

TypeScriptは`artist-desc`が許可された値であることを保証できるが、実際に降順になることは保証できない。比較処理の方向はVitestが確認する。

### 9. Reactコンポーネントのテスト環境を導入する

次の開発依存を追加する。

```bash
npm install -D \
  @testing-library/react \
  @testing-library/jest-dom \
  @testing-library/user-event \
  jsdom
```

役割は次のとおり。

- `@testing-library/react`: Reactコンポーネントを描画し、DOMを検索する。
- `@testing-library/jest-dom`: `toBeInTheDocument`や`toHaveValue`などのmatcherを追加する。
- `@testing-library/user-event`: クリック、入力、select変更などをユーザー操作に近い形で実行する。
- `jsdom`: Node.js上へブラウザ風のDOM環境を提供する。

各コンポーネントテストの先頭でjsdomを指定する。

```ts
// @vitest-environment jsdom
```

必要なAPIを明示的にimportする。

```ts
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vitest';
```

テスト間で描画結果を共有しないよう、各テスト後にDOMを破棄する。

```ts
afterEach(() => {
  cleanup();
});
```

### 10. Testing Libraryの検索方法を理解する

可能な限り、CSSクラスやDOM構造ではなく、ユーザーや支援技術から認識されるroleと名前で要素を探す。

```ts
screen.getByRole('button', { name: 'SOUL' });
screen.getByRole('combobox', { name: '並び順' });
screen.getByRole('row', { name: /Miles Davis/ });
```

HTML要素には暗黙のroleがある。

```text
button       → button
select       → combobox
table        → table
tr           → row
th           → columnheader
a[href]      → link
```

`label`の`htmlFor`とフォーム要素の`id`が一致すると、ラベル文字列がアクセシブルネームになる。

特定の行の中だけを検索する場合は`within`を使う。

```ts
const row = screen.getByRole('row', { name: /Miles Davis/ });
const link = within(row).getByRole('link');
```

### 11. 一覧コンポーネントの意味のある変換をテストする

`src/components/VinylRecordTable.test.tsx`を作成する。

単純に文字列を表示しているartistやtitleをすべて個別に確認する必要はない。コンポーネント固有の変換を優先する。

- `purchased: true`を「済」と表示する。
- `purchased: false`を「未」と表示する。
- `level: 1 | 2 | 3`を対応する数の星で表示する。
- `youtubeUrl`をリンクの`href`へ設定する。

欲しい度は`test.each`で対応を表現できる。

```ts
test.each([
  [1, '★'],
  [2, '★★'],
  [3, '★★★'],
] as const)(
  '欲しい度が%sなら「%s」と表示する',
  (level, expected) => {
    render(
      <VinylRecordTable records={[createRecord({ level })]} />,
    );

    expect(screen.getByText(expected)).toBeInTheDocument();
  },
);
```

同じ変換をまとめたテストと個別テストの両方で重複確認しない。YouTube URL、購入状態、星表示をそれぞれ責務が分かるテストへ整理する。

### 12. フィルターコンポーネントをテストする

`src/components/VinylRecordFilters.test.tsx`を作成する。

テスト用の標準propsをまとめるヘルパーを作れる。

```ts
type VinylRecordFiltersProps =
  React.ComponentProps<typeof VinylRecordFilters>;

function renderFilters(
  overrides: Partial<VinylRecordFiltersProps> = {},
) {
  const props: VinylRecordFiltersProps = {
    genreFilter: 'ALL',
    purchaseFilter: 'ALL',
    sortOrder: 'date-desc',
    onGenreFilterChange: vi.fn(),
    onPurchaseFilterChange: vi.fn(),
    onSortOrderChange: vi.fn(),
    ...overrides,
  };

  render(<VinylRecordFilters {...props} />);

  return props;
}
```

型は内側から次の順序で読む。

```text
typeof VinylRecordFilters
  → コンポーネント関数の型

React.ComponentProps<typeof VinylRecordFilters>
  → コンポーネントのprops型

Partial<React.ComponentProps<typeof VinylRecordFilters>>
  → そのpropsをすべて省略可能にした型
```

`...overrides`を標準値より後ろに置くことで、テストごとに必要なpropsだけを上書きできる。

意味のあるテストは次のとおり。

- ジャンルボタンを押すとコールバックが選択したジャンルで呼ばれる。
- 購入状態ボタンを押すとコールバックが選択した購入状態で呼ばれる。
- propsで指定したジャンルが選択状態として認識される。
- propsで指定した購入状態が選択状態として認識される。
- ソート選択を変更するとコールバックが選択した値で呼ばれる。
- propsで指定したソート順がselectへ反映される。

コールバックテストが保証するのは、親がstateを更新したことではない。子コンポーネントがpropsで渡された関数を正しい引数で呼んだことまでである。

```ts
const onGenreFilterChange = vi.fn();
renderFilters({ onGenreFilterChange });

await user.click(screen.getByRole('button', { name: 'SOUL' }));

expect(onGenreFilterChange).toHaveBeenCalledOnce();
expect(onGenreFilterChange).toHaveBeenCalledWith('SOUL');
```

selectの変更には`selectOptions`を使う。単一選択selectへ`deselectOptions`を使わない。

```ts
await user.selectOptions(sortSelect, 'artist-asc');
```

### 13. 選択状態を`aria-pressed`で表す

CSSの`is-active`だけでは、選択状態が支援技術へ伝わらない。ジャンルと購入状態のボタンへ`aria-pressed`を追加する。

```tsx
<button
  className={genreFilter === genre ? 'is-active' : undefined}
  aria-pressed={genreFilter === genre}
  type="button"
>
  {genre}
</button>
```

テストではクラス名という実装詳細ではなく、選択状態として認識されることを確認する。

```ts
expect(
  screen.getByRole('button', {
    name: 'SOUL',
    pressed: true,
  }),
).toBeInTheDocument();
```

### 14. フォームの入力から送信までをテストする

`src/components/VinylRecordForm.test.tsx`を作成する。

最も重要なテストは、各項目へ入力して登録したとき、`addVinylRecordList`が正しい`CreateVinylRecordInput`で呼ばれることである。

```ts
expect(addVinylRecordList).toHaveBeenCalledWith({
  artist: 'Miles Davis',
  title: 'Kind of Blue',
  youtubeUrl: 'https://www.youtube.com/watch?v=miles',
  genre: 'SOUL',
  level: 2,
});
```

特に、HTMLのselectから取得した`'2'`が、送信データでは数値の`2`へ変換されることを確認する。

```ts
await user.selectOptions(
  screen.getByRole('combobox', { name: '欲しい度' }),
  '2',
);
```

送信後に初期値へ戻すことをアプリの仕様として維持するなら、リセットもテストする。

```ts
expect(artistInput).toHaveValue('');
expect(titleInput).toHaveValue('');
expect(youtubeUrlInput).toHaveValue('');
expect(genreSelect).toHaveValue('HIP HOP');
expect(levelSelect).toHaveValue('3');
```

入力欄が存在することを個別にテストしない。入力操作のために取得できている時点で、存在は間接的に確認されている。

## テストの責務を分ける

この工程では、同じ仕様をすべての層で繰り返しテストしない。

```text
sortVinylRecords.test.ts
  → 各ソート方向のロジック

VinylRecordFilters.test.tsx
  → UI操作で正しいコールバックが呼ばれること
  → propsが選択状態へ反映されること

VinylRecordTable.test.tsx
  → 表示用の変換とリンク属性

VinylRecordForm.test.tsx
  → 入力、型変換、送信、リセット
```

App全体を描画する結合テストはこの工程では必須にしない。将来追加する場合は、ソート全パターンを重複して確認せず、「選択を変えると一覧の順序が変わる」のような代表的な接続だけを確認する。

## TypeScript上の重要な境界

### コンパイル時にTypeScriptが保証できること

- `sortOrder`へ定義されていない値を通常のTypeScriptコードから設定できない。
- すべてのソート値に表示ラベルが存在する。
- ソート関数が`VinylRecord[]`を受け取り、`VinylRecord[]`を返す。
- コンポーネントへ必要なpropsが渡されている。
- `Partial<Props>`へpropsに存在しないキーを渡せない。
- フォームの送信値が`CreateVinylRecordInput`を満たす。

### Vitestで実行時に確認すること

- 比較関数が実際に昇順・降順へ並べる。
- 元の配列を変更しない。
- ユーザー操作でコールバックが正しい引数で呼ばれる。
- propsの値がUIの選択状態へ反映される。
- booleanや数値が期待する表示へ変換される。
- フォームの文字列入力とselect値が正しい送信オブジェクトになる。

## 検証

次のコマンドを実行する。

```bash
npm test
npm run format
npm run lint
npm run build
```

必要に応じてwatch modeを使う。

```bash
npm run test:watch
```

ブラウザでは少なくとも次を確認する。

- 初期表示で登録日の新しい順になっている。
- アーティスト名をAからZ、ZからAへ切り替えられる。
- 登録日を古い順、新しい順へ切り替えられる。
- selectの表示と実際の並び順が一致する。
- ジャンル、購入状態、ソートを組み合わせられる。
- 条件に該当するレコードが0件でも画面が壊れない。
- フォーム登録後、新しいレコードが現在のフィルターとソートに従って表示される。

## 完了条件

- `SORT_ORDERS`から`SortOrders`が導出されている。
- `SORT_ORDERS_LABELS`が`Record<SortOrders, string>`で型付けされている。
- `isSortOrder`でDOMの文字列を検証している。
- `sortVinylRecords`がReactから分離されている。
- `toSorted()`により元配列を変更しない。
- アーティスト名と登録日の昇順・降順をテストしている。
- `App`が`sortOrder`をstateとして管理している。
- selectが`value={sortOrder}`を持つcontrolled componentになっている。
- 絞り込み後に並び替えて一覧へ渡している。
- React Testing Library、jest-dom、user-event、jsdomが導入されている。
- コンポーネントテストがroleとアクセシブルネームを優先して要素を取得している。
- フィルターボタンが`aria-pressed`で選択状態を表す。
- テスト間で`cleanup()`が行われる。
- 一覧、フィルター、フォームの重要な振る舞いがテストされている。
- `npm test`、`npm run format`、`npm run lint`、`npm run build`が成功する。

## この工程では扱わないこと

次の内容へ勝手に進まないこと。

- レコードクリックによるモーダル表示
- レコードの編集・削除
- 購入状態の更新
- `localStorage`への保存・読み込み
- Repositoryの作成
- 保存データ全体を検証する`isVinylRecord`の実装
- 空入力やYouTube URLの詳細なバリデーション
- E2Eテスト

## 次の工程

次は、**レコードをクリックして詳細モーダルを表示する機能**を小さく実装する。

まずは次の範囲に限定する。

- 一覧のレコード行を選択できる。
- 選択したレコードをstateとして管理する。
- モーダルでレコード情報を表示する。
- モーダルを閉じられる。

編集、削除、購入状態変更はモーダル表示と同時にすべて実装せず、表示と開閉が完成してから追加する。

## 次のタスクへの引き継ぎ

別タスクでモーダルを実装するエージェントは、作業開始前に次を読むこと。

- `AGENTS.md`
- `docs/steps/04-record-filtering.md`
- この`docs/steps/05-record-sorting-and-component-testing.md`
- `src/types/record.ts`
- `src/types/recordSorter.ts`
- `src/utils/filterVinylRecords.ts`
- `src/utils/sortVinylRecords.ts`
- `src/App.tsx`
- `src/components/VinylRecordTable.tsx`

Step 5完了時点では、全レコードのsource of truthは引き続き`vinylRecordList`である。`filteredVinylRecords`とソート済み配列は、stateから導出する表示用データであり、別のsource of truthにしない。

モーダルで選択中のレコードを管理するときも、一覧からコピーした独立データを恒久的なsource of truthにしない。まずは選択中のIDまたはレコードを一時的なUI stateとして扱い、更新機能を実装するときに全件stateとの同期方法を検討する。
