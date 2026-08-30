# 04 ジャンルと購入状態でレコードを絞り込む

## このドキュメントの用途

このファイルは、人間向けの完成コード集ではなく、CodexやClaudeなどのAIエージェントがこの工程を別セッションでも再現できるようにするための作業指示書である。

エージェントは作業開始前にルートの`AGENTS.md`と`docs/steps/03-record-creation.md`を読み、このプロジェクトがTypeScriptの復習を主目的としていることを確認すること。ユーザーから実装を明示的に依頼されていない場合は、完成コードを一度に提示せず、型、純粋関数、Reactへの接続を小さく分けて説明しながら進めること。

## 開始時点

- `VinylRecord`、`Genre`、`WantLevel`、`CreateVinylRecordInput`が定義されている。
- `GENRES`と`WANT_LEVELS`から対応するunion typeが導出されている。
- ジャンルと欲しい度を検証する`isGenre`、`isWantLevel`がある。
- `App`が全レコードを`VinylRecord[]`のstateとして管理している。
- フォームから新規レコードを登録し、一覧の先頭へ追加できる。
- `VinylRecordFilters`には静的なジャンル・購入状態ボタンがあるが、まだ操作しても一覧は変化しない。
- `VinylRecordTable`には全レコードがそのまま渡されている。
- Vitestはまだ導入されていない。
- Git上では、フォームからレコードを登録できるコミットまでを前工程として扱う。コミットIDに依存せず、実際のファイルを確認して開始状態を判断すること。

## この工程のゴール

全レコードのstateを保持したまま、フィルター条件から表示用配列を導出する。

```text
vinylRecordList（全件・source of truth）
  +
genreFilter / purchaseFilter（絞り込み条件）
  ↓
filterVinylRecords（純粋関数）
  ↓
filteredVinylRecords（表示用の派生データ）
  ↓
VinylRecordTable
```

この工程の完了時には、次の状態になっていること。

- ジャンルを`ALL`または定義済みジャンルから選択できる。
- 購入状態を`ALL`、`PURCHASED`、`UNPURCHASED`から選択できる。
- 選択中のフィルターボタンに`is-active`が付く。
- ジャンルと購入状態を組み合わせて絞り込める。
- 全件の`vinylRecordList`を絞り込み結果で上書きしない。
- 絞り込み処理がReactコンポーネントの外へ純粋関数として分離されている。
- フィルター候補とラベルの対応が型で検査される。
- Vitestが導入され、type guardと絞り込み関数にruntime testがある。
- test、format、lint、buildが成功する。

## この工程で扱うTypeScript

- union type
- 既存のunion typeを再利用した型の合成
- `typeof`
- `as const`
- readonly tupleからのunion type導出
- `Record<K, V>`
- propsを表す`interface`
- 関数型
- `useState<T>`
- 配列の`filter`
- `Partial<T>`を使ったテストデータ生成
- type guardのruntime test
- TypeScriptのコンパイル時保証とVitestの実行時検証の違い

この工程では、絞り込みに必要のない高度な型を無理に導入しない。`GenreFilter`や`PurchaseFilter`で取り得る状態を明示し、純粋関数の引数とReact stateを同じ型でつなぐことを優先する。

## 変更対象

```text
src/
├── App.tsx
├── components/
│   └── VinylRecordFilters.tsx
├── types/
│   ├── record.test.ts
│   └── recordFilters.ts
└── utils/
    ├── filterVinylRecords.ts
    └── filterVinylRecords.test.ts

package.json
package-lock.json
```

既存のCSSクラス名は変更しない。このプロジェクトでは`.filter`や`.is-active`のような短いグローバルクラス名を意図的に使用している。

## 実装手順

### 1. 現在の実装を確認する

最初に次のファイルを読むこと。

- `AGENTS.md`
- `docs/steps/03-record-creation.md`
- `src/types/record.ts`
- `src/App.tsx`
- `src/components/VinylRecordFilters.tsx`
- `src/components/VinylRecordTable.tsx`

既に同等の変更が入っている場合は重複して実装しない。不足している部分だけを案内または修正する。

### 2. フィルター条件の型を定義する

`src/types/recordFilters.ts`を作成する。

ジャンルフィルターは、既存の`Genre`を再利用し、全件を表す`ALL`を加える。

```ts
import type { Genre } from './record';

export type GenreFilter = Genre | 'ALL';
```

ジャンル名をもう一度手書きしないこと。

```ts
// 避ける
type GenreFilter = 'HIP HOP' | 'R&B' | 'SOUL' | 'FUNK' | 'OTHERS' | 'ALL';
```

既存の`Genre`を利用することで、ジャンル候補を変更したときにフィルター型も自動的に追従する。

購入状態は定数をsource of truthとして定義する。

```ts
export const PURCHASE_FILTERS = ['UNPURCHASED', 'PURCHASED', 'ALL'] as const;

export type PurchaseFilter = (typeof PURCHASE_FILTERS)[number];
```

エージェントは、少なくとも次の点をユーザーへ説明する。

- `as const`により各要素が`string`ではなく文字列リテラルとして保持される。
- `typeof PURCHASE_FILTERS`で定数からtuple型を取得する。
- `[number]`で配列要素のunion typeを取り出す。
- stateや関数の引数を`string`にせず、許可された値だけに限定できる。

### 3. `Record`で購入状態のラベルを定義する

各フィルター値と表示文字列の対応を`Record`で表す。

```ts
export const PURCHASE_FILTER_LABELS: Record<PurchaseFilter, string> = {
  UNPURCHASED: '未',
  PURCHASED: '済',
  ALL: '全',
};
```

`Record<PurchaseFilter, string>`は、`PurchaseFilter`のすべてのキーに文字列を割り当てる型である。キーが不足した場合や、存在しないキーを書いた場合はTypeScriptが検出する。

```ts
// PURCHASEDが不足するため型エラー
const labels: Record<PurchaseFilter, string> = {
  UNPURCHASED: '未',
  ALL: '全',
};
```

このラベルはUI表示用であり、フィルター処理では`PURCHASED`などのドメイン上の値を使う。

### 4. 絞り込みを純粋関数として分離する

`src/utils/filterVinylRecords.ts`を作成する。

```ts
import type { VinylRecord } from '../types/record';
import type { GenreFilter, PurchaseFilter } from '../types/recordFilters';

export function filterVinylRecords(
  records: VinylRecord[],
  genreFilter: GenreFilter,
  purchaseFilter: PurchaseFilter,
): VinylRecord[] {
  return records.filter((record) => {
    const matchesGenre = genreFilter === 'ALL' || record.genre === genreFilter;

    const matchesPurchase =
      purchaseFilter === 'ALL' ||
      (purchaseFilter === 'PURCHASED' ? record.purchased : !record.purchased);

    return matchesGenre && matchesPurchase;
  });
}
```

この関数は、同じ引数に対して同じ結果を返し、引数や外部stateを変更しない純粋関数として作る。

判定を`matchesGenre`と`matchesPurchase`へ分けることで、次の仕様を読み取れるようにする。

- ジャンルが`ALL`ならすべて一致する。
- それ以外はレコードのジャンルと一致する場合だけ残す。
- 購入状態が`ALL`ならすべて一致する。
- `PURCHASED`なら`record.purchased === true`を残す。
- `UNPURCHASED`なら`record.purchased === false`を残す。
- 最後に2条件を`&&`で組み合わせる。

Reactコンポーネントの中にこの判定を直接書かない。純粋関数へ分離することで、UIを描画せずにテストでき、後から条件を追加するときも変更箇所を限定できる。

### 5. フィルターコンポーネントのpropsを定義する

`src/components/VinylRecordFilters.tsx`でフィルター状態とコールバックをpropsとして受け取る。

```ts
interface VinylRecordFiltersProps {
  genreFilter: GenreFilter;
  purchaseFilter: PurchaseFilter;
  onGenreFilterChange: (input: GenreFilter) => void;
  onPurchaseFilterChange: (input: PurchaseFilter) => void;
}
```

```ts
function VinylRecordFilters({
  genreFilter,
  purchaseFilter,
  onGenreFilterChange,
  onPurchaseFilterChange,
}: VinylRecordFiltersProps) {
  // JSX
}
```

このコンポーネント自身は一覧を絞り込まない。現在の選択状態を表示し、操作された値をpropsのコールバックへ渡す責務を持つ。

### 6. ジャンルボタンを定数から生成する

全件ボタンと`GENRES`から生成するジャンルボタンを配置する。

```tsx
<button
  className={genreFilter === 'ALL' ? 'is-active' : undefined}
  type="button"
  onClick={() => onGenreFilterChange('ALL')}
>
  ALL
</button>;

{
  GENRES.map((genre) => (
    <button
      key={genre}
      className={genreFilter === genre ? 'is-active' : undefined}
      type="button"
      onClick={() => onGenreFilterChange(genre)}
    >
      {genre}
    </button>
  ));
}
```

`genre`は`GENRES`から推論されるため、`Genre`としてコールバックへ渡せる。選択中の値と一致するボタンだけに`is-active`を付ける。

この工程ではフォームのsubmitを誤って発生させないため、buttonに`type="button"`を明示する。

### 7. 購入状態ボタンを定数とラベルから生成する

```tsx
{
  PURCHASE_FILTERS.map((filter) => (
    <button
      key={filter}
      className={purchaseFilter === filter ? 'is-active' : undefined}
      type="button"
      onClick={() => onPurchaseFilterChange(filter)}
    >
      {PURCHASE_FILTER_LABELS[filter]}
    </button>
  ));
}
```

`filter`は`PurchaseFilter`と推論されるため、次の両方で安全に使える。

- `onPurchaseFilterChange(filter)`の引数
- `PURCHASE_FILTER_LABELS[filter]`のキー

ラベルとフィルター値を別々の配列で管理しない。1つのフィルター値から対応する表示文字列を取得する。

### 8. `App`でフィルター条件をstateとして管理する

`App.tsx`へ2つのstateを追加する。

```ts
const [genreFilter, setGenreFilter] = useState<GenreFilter>('ALL');

const [purchaseFilter, setPurchaseFilter] =
  useState<PurchaseFilter>('UNPURCHASED');
```

初期表示では全ジャンルの未購入レコードを表示する。

`useState<GenreFilter>`と`useState<PurchaseFilter>`を明示することで、初期値のリテラルだけに狭く推論されず、各union typeの候補へ更新できる。

全件の`vinylRecordList`を絞り込み結果で上書きしないこと。

```ts
// 避ける
setVinylRecordList(
  filterVinylRecords(vinylRecordList, genreFilter, purchaseFilter),
);
```

この方法では、除外されたレコードがstateから失われ、フィルターを解除しても元へ戻せない。

### 9. 表示用配列を導出する

全レコードとフィルター条件から、レンダーごとに表示用配列を作る。

```ts
const filteredVinylRecords = filterVinylRecords(
  vinylRecordList,
  genreFilter,
  purchaseFilter,
);
```

この配列は独立したstateとして保存しない。既存stateから計算できる派生データだからである。

フィルターコンポーネントには現在値とstate更新関数を渡す。

```tsx
<VinylRecordFilters
  genreFilter={genreFilter}
  purchaseFilter={purchaseFilter}
  onGenreFilterChange={setGenreFilter}
  onPurchaseFilterChange={setPurchaseFilter}
/>
```

Reactのstate setterは新しい値を直接受け取れるため、このpropsの関数型と互換性がある。

一覧には全件ではなく表示用配列を渡す。

```tsx
<VinylRecordTable records={filteredVinylRecords} />
```

### 10. Vitestを導入する

開発依存へVitestを追加する。

```bash
npm install -D vitest
```

`package.json`へスクリプトを追加する。

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- `npm test`はテストを1回実行して終了する。
- `npm run test:watch`はファイル変更を監視し、関連テストを再実行する。

この工程では、純粋なTypeScript関数だけをテストするため、jsdomやReact Testing Libraryはまだ導入しない。

### 11. type guardをテストする

`src/types/record.test.ts`を作成する。

テストAPIはVitestから明示的にimportする。

```ts
import { describe, expect, test } from 'vitest';
```

有効な候補は定数を使って網羅する。

```ts
describe('isGenre', () => {
  test.each(GENRES)('%sは有効なジャンルである', (genre) => {
    expect(isGenre(genre)).toBe(true);
  });

  test.each(['ROCK', 'hip hop', '', 'HIPHOP'])(
    '%sは無効なジャンルである',
    (value) => {
      expect(isGenre(value)).toBe(false);
    },
  );
});
```

`isWantLevel`も、有効値と無効値を分けて確認する。

```ts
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
```

TypeScriptのtype predicateはコンパイル時の絞り込みに使われるが、関数が正しい真偽値を返すかは実行時の処理である。そのためVitestで確認する価値がある。

### 12. 絞り込み関数をテストする

`src/utils/filterVinylRecords.test.ts`を作成する。

テストに必要な差分だけ指定できる生成関数を用意する。

```ts
function createRecord(overrides: Partial<VinylRecord> = {}): VinylRecord {
  return {
    id: 'record-default',
    artist: 'Default Artist',
    title: 'Default Title',
    youtubeUrl: 'https://www.youtube.com/watch?v=default',
    genre: 'HIP HOP',
    level: 1,
    purchased: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}
```

`Partial<VinylRecord>`は、`VinylRecord`のすべてのプロパティを省略可能にする。標準値を用意し、各テストで重要なプロパティだけを上書きできる。

少なくとも次の振る舞いをテストする。

- 両方が`ALL`なら全件を返す。
- 指定ジャンルだけを返す。
- 該当ジャンルがなければ空配列を返す。
- 購入済みだけを返す。
- 未購入だけを返す。
- ジャンルと購入状態の両方に一致するレコードだけを返す。
- 元の配列を変更しない。

結果はレコード全体ではなく、必要に応じてIDの配列へ変換して比較する。

```ts
const result = filterVinylRecords(records, 'R&B', 'UNPURCHASED');

expect(result.map((record) => record.id)).toEqual(['record-3']);
```

これは「どのレコードが残ったか」というテストの意図を明確にし、関係のないプロパティ変更でテストが壊れることを避ける。

## TypeScript上の重要な境界

### コンパイル時にTypeScriptが保証できること

- `GenreFilter`へ定義されていないジャンルを通常のTypeScriptコードから渡せない。
- `PurchaseFilter`へ`DONE`などの存在しない値を渡せない。
- `PURCHASE_FILTER_LABELS`にすべてのフィルター値が存在する。
- `filterVinylRecords`の引数と戻り値が正しい型である。
- フィルターコンポーネントへ必要なpropsが渡されている。
- React state setterへ許可されたフィルター値だけを設定できる。

### Vitestで実行時に確認すること

- type guardが候補値に対して`true`を返す。
- type guardが不正値に対して`false`を返す。
- フィルター条件に応じて正しいレコードだけが残る。
- 複数のフィルター条件が正しく組み合わされる。
- 絞り込み前の配列が変更されない。

不正な型代入そのものをVitestでテストしない。それはTypeScriptコンパイラの責務である。

## 検証

次のコマンドを実行する。

```bash
npm test
npm run format
npm run lint
npm run build
```

必要に応じてwatch modeを利用する。

```bash
npm run test:watch
```

ブラウザでは少なくとも次を確認する。

- 初期表示では、全ジャンルの未購入レコードだけが表示される。
- ジャンルボタンを押すと、そのジャンルだけが表示される。
- 「未」を押すと未購入だけが表示される。
- 「済」を押すと購入済みだけが表示される。
- 「全」を押すと購入状態に関係なく表示される。
- ジャンルと購入状態の両方が同時に適用される。
- 選択中の各ボタンに`is-active`が付く。
- 条件に該当しない場合、データ行が0件になるが画面は壊れない。
- フィルターを解除すると、除外されていたレコードが再表示される。

## 完了条件

- `GenreFilter`が既存の`Genre`と`ALL`から作られている。
- `PurchaseFilter`が`PURCHASE_FILTERS`から導出されている。
- `PURCHASE_FILTER_LABELS`が`Record<PurchaseFilter, string>`で型付けされている。
- 絞り込み処理が`filterVinylRecords`へ分離されている。
- 絞り込み関数が引数の配列を変更しない。
- `VinylRecordFilters`が現在の条件と変更コールバックをpropsで受け取る。
- フィルターボタンが定数から生成される。
- `App`がジャンルと購入状態をstateとして管理する。
- 全件stateを変更せず、表示用配列を導出している。
- type guardと絞り込み関数のVitestテストがある。
- `npm test`、`npm run format`、`npm run lint`、`npm run build`が成功する。

## この工程では扱わないこと

次の内容へ勝手に進まないこと。

- アーティスト名や登録日による並び替え
- React Testing Libraryを使ったコンポーネントテスト
- モーダル表示
- レコードの更新・削除・購入状態変更
- `localStorage`への保存・読み込み
- Repositoryの作成
- 保存データ全体を検証する`isVinylRecord`の実装
- 空入力やYouTube URLの詳細なバリデーション

## 次の工程

次は、**アーティスト名と登録日による並び替え**を実装する。

並び替えもReactコンポーネントの外に純粋関数として分離し、少なくとも次を扱う。

```ts
type SortOrder = 'artist-asc' | 'artist-desc' | 'date-asc' | 'date-desc';
```

並び替えでは、次の点を確認する。

- UIの表示ラベルと実際の昇順・降順が一致する。
- `select`の表示値とReact stateが一致する。
- `sort()`で元配列を破壊せず、`toSorted()`などで新しい配列を返す。
- 昇順と降順の比較関数をそれぞれVitestで確認する。

## 次のタスクへの引き継ぎ

別タスクで並び替えを実装するエージェントは、作業開始前に次を読むこと。

- `AGENTS.md`
- `docs/steps/03-record-creation.md`
- この`docs/steps/04-record-filtering.md`
- `src/types/record.ts`
- `src/types/recordFilters.ts`
- `src/utils/filterVinylRecords.ts`
- `src/App.tsx`
- `src/components/VinylRecordFilters.tsx`

Step 4完了時点では、`vinylRecordList`が全件のsource of truthであり、`filteredVinylRecords`はフィルター条件から毎レンダー時に導出される表示用配列である。

Step 5では、絞り込み後の配列を並び替えて一覧へ渡す。全件stateを直接並び替えたり、絞り込み関数の中へソート処理を混在させたりしない。

想定するデータフローは次のとおり。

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

フィルターとソートは責務が異なるため、それぞれ独立した純粋関数とテストファイルを維持する。Step 5ではモーダル、永続化、更新・削除へ同時に進まない。
