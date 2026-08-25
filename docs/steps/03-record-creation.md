# 03 フォームからレコードを登録する

## このドキュメントの用途

このファイルは、人間向けの完成コード集ではなく、CodexやClaudeなどのAIエージェントがこの工程を別セッションでも再現できるようにするための作業指示書である。

エージェントは作業開始前にルートの`AGENTS.md`と`docs/steps/02-domain-types.md`を読み、このプロジェクトがTypeScriptの復習を主目的としていることを確認すること。ユーザーから実装を明示的に依頼されていない場合は、完成コードを一度に提示せず、各手順の目的とTypeScript上の意味を説明しながら進めること。

## 開始時点

- React + TypeScript + Viteの環境構築が完了している。
- `src/types/record.ts`に`Genre`、`WantLevel`、`VinylRecord`、`CreateVinylRecordInput`が定義されている。
- `src/data/dummyVinylRecords.ts`に`VinylRecord[]`型のダミーデータがある。
- `App`から`VinylRecordTable`へダミーデータがpropsで渡されている。
- `VinylRecordTable`は受け取ったレコードを`map`で一覧表示している。
- `VinylRecordForm`は静的なフォームであり、まだcontrolled componentではない。
- 一覧はまだ`useState`で管理されておらず、フォームからレコードを登録できない。
- Git上では、ドメイン型とダミーデータを作成して一覧表示したコミットまでを前工程として扱う。コミットIDに依存せず、実際のファイルを確認して開始状態を判断すること。

## この工程のゴール

次のデータフローを、TypeScriptの型がつながった状態で作る。

```text
フォーム入力
  ↓ controlled component
CreateVinylRecordInput
  ↓ propsのコールバック
App
  ↓ ID・購入状態・日時を追加
VinylRecord
  ↓ useStateを更新
VinylRecordTable
```

この工程の完了時には、次の状態になっていること。

- フォームがcontrolled componentになっている。
- フォームのstateが`CreateVinylRecordInput`として型付けされている。
- `App`が`VinylRecord[]`を`useState`で管理している。
- フォームから受け取った入力値を基に、新しい`VinylRecord`を作成できる。
- 作成したレコードが一覧の先頭へ追加される。
- 登録後にフォームが初期値へ戻る。
- ジャンルと欲しい度の選択肢が、ドメイン型の定義元となる定数から生成される。
- DOMから受け取った値がtype guardで検証される。
- `keyof`とindexed access typeを使い、キーと値の型が連動したフォーム更新関数がある。
- formの`onSubmit`で登録処理を行い、ボタンクリックとEnterキーの両方で送信できる。
- format、lint、buildが成功する。

## この工程で扱うTypeScript

- `useState<T>`
- propsを表す`interface`
- 関数型
- `keyof`
- indexed access typeの`T[K]`に相当する型指定
- Generics
- `typeof`
- `as const`
- 配列要素からのunion type導出
- `satisfies`
- type predicateを使ったtype guard
- DOMから来る値とドメイン型の違い
- Reactのsubmitイベント型

この工程のフォーム更新関数が使うGeneric型引数は`K`の1つだけである。プロジェクト全体の学習目標にある「2つ以上のGeneric型引数」は、この工程だけで無理に満たそうとしない。後の工程で、`updateField<T, K extends keyof T>`のような汎用関数が自然に必要になった場合に扱う。

## 変更対象

```text
src/
├── App.tsx
├── components/
│   └── VinylRecordForm.tsx
└── types/
    └── record.ts
```

既存の見た目とCSSは、この工程では原則として変更しない。

## 実装手順

### 1. 現在の実装を確認する

最初に次のファイルを読むこと。

- `AGENTS.md`
- `docs/steps/02-domain-types.md`
- `src/types/record.ts`
- `src/data/dummyVinylRecords.ts`
- `src/App.tsx`
- `src/components/VinylRecordForm.tsx`
- `src/components/VinylRecordTable.tsx`

既に同等の変更が入っている場合は重複して実装しない。不足している部分だけを案内または修正する。

### 2. 選択肢の定数からunion typeを導出する

`src/types/record.ts`で、ジャンルと欲しい度の候補をreadonly tupleとして定義する。

```ts
export const GENRES = ['HIP HOP', 'R&B', 'SOUL', 'FUNK', 'OTHERS'] as const;

export type Genre = (typeof GENRES)[number];

export const WANT_LEVELS = [1, 2, 3] as const;

export type WantLevel = (typeof WANT_LEVELS)[number];
```

エージェントは、少なくとも次の点をユーザーへ説明する。

- `as const`によって、各要素が単なる`string`や`number`ではなくリテラル型として保持される。
- `typeof GENRES`は値である`GENRES`から配列の型を取得する。
- `(typeof GENRES)[number]`は配列要素の型を取り出し、ジャンルのunion typeを作る。
- 定数、型、UIの選択肢を同じ情報源から作ることで、候補の二重管理を避けられる。

`VinylRecord`と`CreateVinylRecordInput`の構造は前工程のまま維持する。

### 3. DOMの値を検証するtype guardを追加する

同じ`src/types/record.ts`へ、選択値を検証する関数を追加する。

```ts
export function isGenre(value: string): value is Genre {
  return GENRES.some((genre) => genre === value);
}

export function isWantLevel(value: number): value is WantLevel {
  return WANT_LEVELS.some((level) => level === value);
}
```

HTMLのフォームから取得する値は、TypeScriptが保証したドメインデータではない。特に`select`の`event.target.value`は常に`string`である。

`value is Genre`や`value is WantLevel`はtype predicateである。条件が真になったブロック内では、TypeScriptが値を対応するunion typeへ絞り込む。

型アサーションで次のように強制しないこと。

```ts
const genre = event.target.value as Genre;
```

型アサーションは実行時検証を行わず、不正な値でもTypeScriptへ正しいと伝えてしまう。

### 4. フォームの初期値を定義する

`src/components/VinylRecordForm.tsx`にフォームの初期値を定義する。

```ts
const initialFormData = {
  artist: '',
  title: '',
  genre: 'HIP HOP',
  level: 3,
  youtubeUrl: '',
} satisfies CreateVinylRecordInput;
```

`satisfies`は、オブジェクトが`CreateVinylRecordInput`を満たすことを検査しながら、式自身の具体的な型をできるだけ維持する。

この工程では、`ReturnType`を使うためだけに初期値を関数化しない。フォームの形は既に`CreateVinylRecordInput`が表しており、これをstateの型として使うほうがドメインとの関係が明確である。

### 5. フォームのpropsを型付けする

親コンポーネントから受け取る登録関数の構造を`interface`で定義する。

```ts
interface VinylRecordFormProps {
  addVinylRecordList: (input: CreateVinylRecordInput) => void;
}
```

コンポーネントの分割代入へ型を付ける。

```ts
function VinylRecordForm({ addVinylRecordList }: VinylRecordFormProps) {
  // ...
}
```

関数型の`(input: CreateVinylRecordInput) => void`は、フォームが親へ渡す引数と、戻り値を利用しないことを表す。propsを`any`にしないことで、親子コンポーネント間の契約をTypeScriptが検査できる。

### 6. フォームをcontrolled componentにする

フォーム入力を`useState`で管理する。

```ts
const [formData, setFormData] =
  useState<CreateVinylRecordInput>(initialFormData);
```

各inputへ、対応するstateと変更処理を設定する。

```tsx
<input
  type="text"
  name="artist"
  id="item-artist"
  value={formData.artist}
  onChange={(event) => changeFormField('artist', event.target.value)}
/>
```

JSXの`onChange`からコールバックの文脈が決まるため、ここでの`event`は明示的に型注釈しなくても推論される。

### 7. キーと値が連動するフォーム更新関数を作る

フォーム専用の更新関数を1つ定義する。

```ts
const changeFormField = <K extends keyof CreateVinylRecordInput>(
  key: K,
  value: CreateVinylRecordInput[K],
) => {
  setFormData((previous) => ({
    ...previous,
    [key]: value,
  }));
};
```

エージェントは、少なくとも次の点をユーザーへ説明する。

- `K`は呼び出し時に渡されたキーから推論されるGeneric型引数である。
- `K extends keyof CreateVinylRecordInput`により、存在するプロパティ名だけを渡せる。
- `CreateVinylRecordInput[K]`は、選択したプロパティに対応する値の型である。
- `changeFormField('level', 3)`は正しいが、`changeFormField('level', '3')`は型エラーになる。
- stateの直前の値を基に更新するため、`setFormData`の関数型更新を利用している。

この関数はフォームに用途を限定しており、現段階では十分に分かりやすい。Generic型引数を増やすためだけに汎用関数へ分割しない。

### 8. ジャンルの選択肢を生成して検証する

`GENRES`からoptionを生成する。

```tsx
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
```

optionの`value`には`hiphop`や`rb`のような別名を使わず、ドメイン型と同じ`HIP HOP`や`R&B`を使う。

### 9. 欲しい度を数値へ変換して検証する

`event.target.value`は文字列なので、`Number`で変換した後にtype guardを通す。

```tsx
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
```

`Number`の戻り値は`number`であり、自動的に`WantLevel`にはならない。`isWantLevel`を通すことで、`1 | 2 | 3`へ絞り込む。

`WANT_LEVELS`は`as const`で作ったreadonly tupleである。降順表示のために元配列を破壊せず、`toReversed()`を利用する。

### 10. formのsubmit処理を実装する

送信処理はbuttonの`onClick`ではなく、formの`onSubmit`へ設定する。

```ts
const handleSubmit = (event: React.SubmitEvent) => {
  event.preventDefault();
  addVinylRecordList(formData);
  setFormData(initialFormData);
};
```

```tsx
<form className="form" onSubmit={handleSubmit}>
  {/* 入力項目 */}
  <button className="button-register" type="submit">
    登録
  </button>
</form>
```

formの`onSubmit`を使うことで、ボタンクリックとEnterキーによる送信が同じ処理を通る。`preventDefault()`はブラウザ標準のページ遷移を防ぐ。

登録後は`initialFormData`を設定し、フォームを初期値へ戻す。

### 11. `App`で一覧をstateとして管理する

`App`でダミーデータを初期値として、レコード一覧をstateへ移す。

```ts
const [vinylRecordList, setVinylRecordList] =
  useState<VinylRecord[]>(dummyVinylRecords);
```

今回は初期値の`dummyVinylRecords`が`VinylRecord[]`なので、型引数を省略しても推論できる。学習中にstateの型を明示する目的で`useState<VinylRecord[]>`と書いてよい。

新しいレコードを作成する関数を定義する。

```ts
const addVinylRecordList = (formData: CreateVinylRecordInput) => {
  const currentTime = new Date().toISOString();

  const vinylRecord: VinylRecord = {
    ...formData,
    id: globalThis.crypto.randomUUID(),
    purchased: false,
    createdAt: currentTime,
    updatedAt: currentTime,
  };

  setVinylRecordList((previous) => [vinylRecord, ...previous]);
};
```

フォーム利用者が入力しない値は`App`側で補う。

- `id`: `crypto.randomUUID()`で生成する。
- `purchased`: 新規登録時は`false`にする。
- `createdAt`: ISO 8601形式の現在日時にする。
- `updatedAt`: 新規登録時は`createdAt`と同じ日時にする。

`vinylRecord: VinylRecord`という型注釈により、必要なプロパティの不足や不正な値をTypeScriptが検出する。

一覧は前のstateを基に更新する。新しいレコードを配列の先頭へ追加し、元の配列は変更しない。

### 12. フォームと一覧へstateを接続する

登録関数をフォームへpropsとして渡す。

```tsx
<VinylRecordForm addVinylRecordList={addVinylRecordList} />
```

一覧コンポーネントにはダミーデータを直接渡さず、stateを渡す。

```tsx
<VinylRecordTable records={vinylRecordList} />
```

これにより、フォームから追加されたレコードがReactの再レンダーによって一覧へ反映される。

## TypeScript上の重要な境界

この工程では、次の2種類の保証を区別する。

### コンパイル時にTypeScriptが保証できること

- `changeFormField`へ存在しないキーを渡せない。
- `level`へ文字列を渡せない。
- `genre`へ定義されていないリテラルを通常のTypeScriptコードから渡せない。
- `VinylRecord`の作成時に必須プロパティが揃っている。
- 親からフォームへ正しい登録関数が渡されている。

### 実行時の確認が必要なこと

- DOMから取得した文字列が本当に`Genre`の候補に含まれるか。
- 数値へ変換した欲しい度が`1 | 2 | 3`のどれか。
- artistやtitleが空文字ではないか。
- YouTube URLがアプリの要件を満たしているか。

この工程では、select値の検証まで実装する。空入力やURLの詳細なバリデーションは次工程へ持ち込まず、必要になった段階で別途検討する。

## 検証

次のコマンドを実行する。

```bash
npm run format
npm run lint
npm run build
```

必要に応じて開発サーバーを起動する。

```bash
npm run dev
```

ブラウザでは少なくとも次を確認する。

- 各入力欄へ入力できる。
- ジャンルをすべての候補から選択できる。
- 欲しい度を`★★★`、`★★`、`★`から選択できる。
- 登録ボタンで一覧の先頭へレコードが追加される。
- 入力欄でEnterを押しても登録できる。
- 登録されたレコードの購入状態が「未」になる。
- 登録後にフォームが初期値へ戻る。
- 既存のダミーデータも消えずに表示される。

## 完了条件

- `GENRES`と`WANT_LEVELS`から対応するunion typeが導出されている。
- ジャンルと欲しい度のoptionが定数から生成されている。
- DOMから取得した選択値をtype guardで検証している。
- `VinylRecordFormProps`が登録関数の型を定義している。
- フォームが`CreateVinylRecordInput`型のcontrolled componentになっている。
- フォーム更新関数で`keyof`とindexed access typeが使われている。
- formの`onSubmit`で登録処理が行われている。
- `App`が`VinylRecord[]`をstateとして管理している。
- 新規レコードのID、購入状態、作成日時、更新日時が`App`で補われている。
- 新規レコードが一覧の先頭へ追加される。
- 登録後にフォームが初期化される。
- `npm run format`、`npm run lint`、`npm run build`が成功する。

## この工程では扱わないこと

次の内容へ勝手に進まないこと。

- ジャンルや購入状態による絞り込み
- 並び替え
- モーダル表示
- レコードの更新・削除・購入状態変更
- `localStorage`への保存・読み込み
- Repositoryの作成
- 保存データ全体を検証する`isVinylRecord`の実装
- Jestの導入
- 空入力やYouTube URLの詳細なバリデーション

## 次の工程

次は、**ジャンルと購入状態によるレコード一覧の絞り込み**を実装する。

並び替えよりも先に絞り込みを扱う。絞り込みは比較的単純な純粋関数としてReactコンポーネントから分離でき、次のunion typeを実用的に復習しやすいためである。

```ts
type GenreFilter = Genre | 'ALL';

type PurchaseFilter = 'ALL' | 'PURCHASED' | 'UNPURCHASED';
```

絞り込みの後は、次のロードマップで進める。

```text
Step 4  ジャンル・購入状態による絞り込み
Step 5  並び替え
Step 6  モーダル表示
Step 7  更新・削除・購入状態変更
Step 8  RepositoryとlocalStorage保存
Step 9  type guard付き読み込み
Step 10 ReactとRepositoryの接続・初期化
Step 11 テストと型ユーティリティの整理
```

## 次のタスクへの引き継ぎ

別タスクで絞り込みを実装するエージェントは、作業開始前に次を読むこと。

- `AGENTS.md`
- `docs/steps/02-domain-types.md`
- この`docs/steps/03-record-creation.md`
- `src/types/record.ts`
- `src/App.tsx`
- `src/components/VinylRecordFilters.tsx`
- `src/components/VinylRecordTable.tsx`

Step 3完了時点では、`App`の`vinylRecordList`が表示対象となる全レコードのsource of truthである。フォームからレコードを追加すると、このstateが更新される。

Step 4では、元の`vinylRecordList`自体を絞り込み結果で上書きしないこと。全件のstateとは別にフィルター条件をstateとして管理し、フィルター条件と`vinylRecordList`から表示用配列を導出して`VinylRecordTable`へ渡す。これにより、フィルターを解除したときに全件を復元できる。

想定するデータフローは次のとおり。

```text
vinylRecordList（全件・source of truth）
  +
genreFilter / purchaseFilter（絞り込み条件）
  ↓
Reactから分離した純粋な絞り込み関数
  ↓
filteredVinylRecords（表示用の派生データ）
  ↓
VinylRecordTable
```

Step 4の主目的は、union typeでフィルター状態を限定し、絞り込み処理をReactコンポーネントの外に純粋関数として分離することである。可能であれば、この純粋関数を最初のJestテスト対象として検討する。ただし、Jestの導入をStep 4に含めるかは、作業開始時に現在の依存関係とユーザーの意向を確認する。

Step 4では並び替え、モーダル、永続化へ同時に進まない。絞り込みだけを小さく完成させ、型、状態、純粋関数、表示結果の関係を確認してから次の工程へ進む。
