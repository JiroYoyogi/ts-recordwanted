# 06 Reactコンポーネントをテストする

## このドキュメントの用途

このファイルは、人間向けの完成コード集ではなく、CodexやClaudeなどのAIエージェントがこの工程を別セッションでも再現できるようにするための作業指示書である。

エージェントは作業開始前にルートの`AGENTS.md`と、`docs/steps/05-record-sorting-and-component-testing.md`を読むこと。このプロジェクトの主目的は、アプリを早く完成させることではなく、実装とテストを通して実用的なTypeScriptを復習することである。

この工程では、既存のReactコンポーネントを全面的にテストするのではなく、コンポーネント固有の判断、変換、ユーザー操作を優先してテストする。単純にpropsの文字列を表示するだけの箇所や、CSSクラス名だけを確認するテストを無理に増やさない。

## 開始時点

- レコードの登録、ジャンル・購入状態による絞り込み、並び替えが実装済みである。
- type guard、絞り込み関数、ソート関数にVitestのテストがある。
- VitestはNode.js環境で純粋なTypeScriptロジックをテストできる。
- React Testing Library、jest-dom、user-event、jsdomはまだ導入されていない。
- `VinylRecordTable`には購入状態、欲しい度、YouTubeリンクの表示変換がある。
- `VinylRecordFilters`はpropsの現在値を表示し、操作時にpropsのコールバックを呼ぶ。
- `VinylRecordForm`はcontrolled componentであり、入力値を`CreateVinylRecordInput`としてコールバックへ渡し、送信後に初期値へ戻る。
- Git上では、ソート機能とその純粋関数テストを実装したコミットまでを前工程として扱う。コミットIDに依存せず、実際のファイルを確認して開始状態を判断すること。

## この工程のゴール

次の役割分担で、UI固有の重要な振る舞いをテストする。

```text
純粋関数のテスト
  → 絞り込み・ソートなどのロジック

Reactコンポーネントのテスト
  → propsから表示への変換
  → ユーザー操作とコールバックの接続
  → controlled componentの現在値
  → フォーム入力・送信・リセット
```

この工程の完了時には、次の状態になっていること。

- Reactコンポーネントをjsdom上へ描画できる。
- roleとアクセシブルネームを使って要素を取得できる。
- user-eventでクリック、入力、select変更を実行できる。
- `vi.fn()`でコールバックの呼び出し回数と引数を確認できる。
- フィルターボタンの選択状態が`aria-pressed`で支援技術にも伝わる。
- 一覧の購入状態、欲しい度、YouTubeリンクがテストされている。
- フィルターの選択状態とコールバックがテストされている。
- フォームの入力、送信データ、数値変換、リセットがテストされている。
- 各テスト後にDOMが破棄され、テスト同士が独立している。
- test、format、lint、buildが成功する。

## この工程で扱うTypeScript

- `Partial<T>`
- `typeof`
- `React.ComponentProps<T>`
- 関数コンポーネントからprops型を取得する方法
- propsの標準値と上書き値の型
- モック関数とコールバック関数
- `test.each`とreadonly tuple
- DOM要素の型とTesting Libraryのquery
- TypeScriptのコンパイル時保証とUIのruntime testの違い

この工程では、テスト用の型を理解できる形で書くことを優先する。入れ子のutility typeが読みにくい場合は、中間の型エイリアスを作る。

## 変更対象

```text
src/
└── components/
    ├── VinylRecordFilters.tsx
    ├── VinylRecordFilters.test.tsx
    ├── VinylRecordForm.test.tsx
    └── VinylRecordTable.test.tsx

package.json
package-lock.json
```

この工程では、絞り込みやソートの純粋関数を変更しない。既存のロジックテストと重複するテストも増やさない。

## 実装手順

### 1. 現在の実装と既存テストを確認する

最初に次のファイルを読むこと。

- `AGENTS.md`
- `docs/steps/05-record-sorting-and-component-testing.md`
- `src/components/VinylRecordTable.tsx`
- `src/components/VinylRecordFilters.tsx`
- `src/components/VinylRecordForm.tsx`
- `src/utils/filterVinylRecords.test.ts`
- `src/utils/sortVinylRecords.test.ts`
- `package.json`

既存の純粋関数テストで保証済みの内容を確認する。例えば、ソートの全方向は`sortVinylRecords.test.ts`で確認済みなので、コンポーネントテストで同じ組み合わせをすべて繰り返さない。

### 2. Reactコンポーネントのテスト依存を導入する

次の開発依存を追加する。

```bash
npm install -D \
  @testing-library/react \
  @testing-library/jest-dom \
  @testing-library/user-event \
  jsdom
```

各パッケージの役割は次のとおり。

- `@testing-library/react`: Reactコンポーネントを描画し、DOMを検索する。
- `@testing-library/jest-dom`: `toBeInTheDocument`、`toHaveAttribute`、`toHaveValue`などのDOM用matcherを追加する。
- `@testing-library/user-event`: クリック、テキスト入力、select変更などをユーザー操作に近い形で実行する。
- `jsdom`: Node.js上へブラウザ風のDOM環境を提供する。

これらは本番アプリの実行には不要なので、`dependencies`ではなく`devDependencies`へ追加する。

### 3. コンポーネントテストの基本設定を書く

各コンポーネントテストの先頭でjsdom環境を指定する。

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

このプロジェクトではVitestのグローバルAPIを有効にせず、`test`や`expect`を明示的にimportする方針を維持する。

各テスト後に描画結果を破棄する。

```ts
afterEach(() => {
  cleanup();
});
```

`cleanup()`がないと、前のテストで描画したDOMが次のテストにも残り、`getByText`などが同じ要素を複数発見して失敗する可能性がある。

### 4. Testing Libraryのqueryを理解する

可能な限り、CSSクラスやDOMの階層ではなく、ユーザーや支援技術から認識されるroleと名前で要素を探す。

```ts
screen.getByRole('button', { name: 'SOUL' });
screen.getByRole('combobox', { name: '並び順' });
screen.getByRole('textbox', { name: 'アーティスト' });
screen.getByRole('link');
```

代表的なHTML要素と暗黙のroleは次のとおり。

```text
button       → button
input[text]  → textbox
select       → combobox
table        → table
tr           → row
th           → columnheader
a[href]      → link
```

`label`の`htmlFor`とフォーム要素の`id`が一致すると、labelの文字列がアクセシブルネームになる。

```tsx
<label htmlFor="item-artist">アーティスト</label>
<input id="item-artist" />
```

このinputは次のように取得できる。

```ts
screen.getByRole('textbox', { name: 'アーティスト' });
```

`getByRole`は要素が見つからない場合、または複数見つかった場合に例外を投げる。`queryByRole`は存在しないことを確認するときに使う。

### 5. `VinylRecordTable`のテスト対象を選ぶ

`src/components/VinylRecordTable.test.tsx`を作成する。

テストデータ全体を毎回書かずに済むよう、`Partial<VinylRecord>`を使った生成関数を用意する。

```ts
function createRecord(overrides: Partial<VinylRecord> = {}): VinylRecord {
  return {
    id: 'record-id',
    artist: 'Artist',
    title: 'Title',
    youtubeUrl: 'https://www.youtube.com/watch?v=example',
    genre: 'HIP HOP',
    level: 1,
    purchased: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}
```

`Partial<VinylRecord>`はすべてのプロパティを省略可能にする。生成関数が完全な`VinylRecord`を返すため、各テストでは関係する値だけを上書きできる。

次の表示変換をテストする。

- `purchased: true`なら「済」と表示する。
- `purchased: false`なら「未」と表示する。
- `level`を対応する数の星で表示する。
- `youtubeUrl`をリンクの`href`へ設定する。

```ts
test('YouTube URLをリンクのhrefに設定する', () => {
  const youtubeUrl = 'https://www.youtube.com/watch?v=miles';

  render(
    <VinylRecordTable
      records={[createRecord({ youtubeUrl })]}
    />,
  );

  expect(screen.getByRole('link')).toHaveAttribute(
    'href',
    youtubeUrl,
  );
});
```

artist、title、genre、createdAtは値をそのまま表示しているだけなので、すべてを個別に確認しなくてよい。Reactが文字列を表示できることではなく、このコンポーネントが行う変換を優先する。

### 6. `test.each`で欲しい度と星の対応をテストする

`WantLevel`の全候補と表示の対応は、テーブル駆動テストで表現できる。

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

`as const`によって`level`は単なる`number`ではなく`1 | 2 | 3`として推論される。そのため、`createRecord({ level })`へ`WantLevel`として渡せる。

このテストでは、各実行で1件だけのレコードを描画し、画面に期待する数の星が存在することを確認する。

### 7. フィルター用の描画ヘルパーを作る

`src/components/VinylRecordFilters.test.tsx`を作成する。

propsが多いため、標準propsを用意する描画ヘルパーを作る。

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

型は内側から読む。

```text
typeof VinylRecordFilters
  → VinylRecordFiltersという関数コンポーネントの型

React.ComponentProps<typeof VinylRecordFilters>
  → そのコンポーネントが受け取るpropsの型

Partial<VinylRecordFiltersProps>
  → すべてのpropsを省略可能にした型
```

`overrides`はテストごとに標準propsの一部を上書きするために使う。オブジェクトでは後ろに書いたプロパティが前の値を上書きするため、`...overrides`は最後に置く。

### 8. モック関数でコールバックをテストする

`vi.fn()`は、呼び出し回数や引数を記録できるモック関数を作る。

```ts
const onGenreFilterChange = vi.fn();

renderFilters({ onGenreFilterChange });

await user.click(screen.getByRole('button', { name: 'SOUL' }));

expect(onGenreFilterChange).toHaveBeenCalledOnce();
expect(onGenreFilterChange).toHaveBeenCalledWith('SOUL');
```

このテストが保証する範囲は次のとおり。

```text
SOULボタンをクリック
  ↓
propsで渡された関数が'SOUL'で呼ばれる
```

親コンポーネントがその値を受け取り、stateを更新して一覧を絞り込んだことまでは保証しない。親子を含む一連の挙動は、将来`App`の結合テストを追加するときに確認する。

購入状態とソート選択についても、同じ考え方で正しい値がコールバックへ渡ることを確認する。

selectの変更には`selectOptions`を使う。

```ts
await user.selectOptions(sortSelect, 'artist-asc');
```

単一選択のselectへ`deselectOptions`を使うと、選択を解除できないためテストが失敗する。

### 9. 選択状態をアクセシブルにする

選択中のボタンには既に`is-active`が付いているが、CSSクラスだけでは選択状態が支援技術へ伝わらない。

ジャンルと購入状態のボタンへ`aria-pressed`を追加する。

```tsx
<button
  className={genreFilter === genre ? 'is-active' : undefined}
  aria-pressed={genreFilter === genre}
  type="button"
  onClick={() => onGenreFilterChange(genre)}
>
  {genre}
</button>
```

テストではクラス名ではなく、選択状態として認識されることを確認する。

```ts
expect(
  screen.getByRole('button', {
    name: 'SOUL',
    pressed: true,
  }),
).toBeInTheDocument();
```

未選択の代表として、`pressed: false`のボタンも確認できる。

```ts
expect(
  screen.getByRole('button', {
    name: 'ALL',
    pressed: false,
  }),
).toBeInTheDocument();
```

### 10. controlled selectの現在値をテストする

ソート選択欄は`sortOrder` propsを`value`へ反映するcontrolled componentである。

```ts
renderFilters({ sortOrder: 'artist-desc' });

const sortSelect = screen.getByRole('combobox', {
  name: '並び順',
});

expect(sortSelect).toHaveValue('artist-desc');
```

これはアプリの初期値が`artist-desc`であることを確認するテストではない。任意の`sortOrder` propsがselectへ反映されることを確認する。

このテストにより、`value={sortOrder}`を誤って削除してstateと画面表示が一致しなくなる回帰を検知できる。

### 11. フォームの入力と送信をテストする

`src/components/VinylRecordForm.test.tsx`を作成する。

フォームへ実際に入力し、登録ボタンを押したとき、コールバックが正しい`CreateVinylRecordInput`で呼ばれることを確認する。

```ts
const addVinylRecordList = vi.fn();

render(
  <VinylRecordForm
    addVinylRecordList={addVinylRecordList}
  />,
);

await user.type(
  screen.getByRole('textbox', { name: 'アーティスト' }),
  'Miles Davis',
);
```

ジャンルと欲しい度は`selectOptions`で変更する。

```ts
await user.selectOptions(
  screen.getByRole('combobox', { name: 'ジャンル' }),
  'SOUL',
);

await user.selectOptions(
  screen.getByRole('combobox', { name: '欲しい度' }),
  '2',
);
```

送信後の引数を確認する。

```ts
expect(addVinylRecordList).toHaveBeenCalledOnce();

expect(addVinylRecordList).toHaveBeenCalledWith({
  artist: 'Miles Davis',
  title: 'Kind of Blue',
  youtubeUrl: 'https://www.youtube.com/watch?v=miles',
  genre: 'SOUL',
  level: 2,
});
```

HTMLのselect操作では文字列`'2'`を指定しているが、コールバックには数値`2`が渡されることが重要である。これはフォーム内の`Number`変換と`isWantLevel`による検証がUI操作を通して機能することを確認する。

### 12. 送信後のリセットをテストする

現在のフォームは送信後に`initialFormData`へ戻る。これを維持する仕様として扱うなら、リセットをテストする。

```ts
expect(artistInput).toHaveValue('');
expect(titleInput).toHaveValue('');
expect(youtubeUrlInput).toHaveValue('');
expect(genreSelect).toHaveValue('HIP HOP');
expect(levelSelect).toHaveValue('3');
```

将来「送信後も入力を保持する」仕様へ変える場合は、このテストも仕様に合わせて変更する。

入力欄や登録ボタンが単に存在することを個別にテストしない。入力・送信テストの中で要素を取得できているため、存在は間接的に確認されている。

## 意味のあるテストを選ぶ基準

次の問いを使ってテストの価値を判断する。

> このテストが失敗したら、コンポーネントの仕様またはアプリの利用者に影響する問題だと言えるか。

優先するテストは次のとおり。

- コンポーネント独自の値変換
- ユーザー操作とコールバックの接続
- propsとcontrolled componentの表示状態の一致
- 入力値から送信オブジェクトへの変換
- 過去に実際に発生した不具合の回帰防止

優先度が低いテストは次のとおり。

- propsの文字列をそのまま表示するだけの箇所
- CSSクラス名そのもの
- Reactや標準DOM APIが動作することだけを確認するテスト
- 純粋関数テストで既に網羅している全パターンの重複

## TypeScript上の重要な境界

### コンパイル時にTypeScriptが保証できること

- テスト用レコードが`VinylRecord`の構造を満たす。
- `level`へ`WantLevel`以外の数値を通常のTypeScriptコードから渡せない。
- `renderFilters`の上書き値が実在するpropsに限定される。
- コンポーネントへ必須propsがすべて渡される。
- コールバック引数の型がジャンル、購入状態、ソート候補に限定される。

### VitestとTesting Libraryで実行時に確認すること

- booleanや数値が期待する表示へ変換される。
- URLがリンク属性へ設定される。
- ユーザー操作でコールバックが実際に呼ばれる。
- コールバックの呼び出し回数と引数が正しい。
- propsの現在値が選択状態へ反映される。
- フォーム操作によってstateが更新され、期待するオブジェクトが送信される。
- 送信後にフォームが初期値へ戻る。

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

テスト失敗時にTesting Libraryが出力するaccessible rolesを読むこと。例えば、検索名を「購入済み」と書いて要素が見つからない場合、出力から実際のボタン名が「済」であることを確認できる。

## 完了条件

- React Testing Library、jest-dom、user-event、jsdomがdevDependenciesにある。
- コンポーネントテストがjsdom環境で実行される。
- VitestのAPIが明示的にimportされている。
- 各テスト後に`cleanup()`が行われる。
- `VinylRecordTable`の購入状態、欲しい度、YouTubeリンクがテストされている。
- `VinylRecordFilters`のコールバックと選択状態がテストされている。
- ソートselectの変更と現在値がテストされている。
- フィルターボタンが`aria-pressed`で選択状態を表す。
- `VinylRecordForm`の入力、送信データ、数値変換がテストされている。
- フォーム送信後のリセットがテストされている。
- 実装詳細よりrole、アクセシブルネーム、ユーザー操作を優先している。
- `npm test`、`npm run format`、`npm run lint`、`npm run build`が成功する。

## この工程では扱わないこと

次の内容へ勝手に進まないこと。

- App全体の結合テスト
- ブラウザを実際に起動するE2Eテスト
- レコードクリックによるモーダル表示
- レコードの編集・削除
- 購入状態の更新
- `localStorage`への保存・読み込み
- Repositoryの作成
- 空入力やYouTube URLの詳細なバリデーション

## 次の工程

次は、**レコードをクリックして詳細モーダルを表示する機能**を小さく実装する。

最初は次の範囲に限定する。

- 一覧からレコードを選択できる。
- 選択中のレコードをUI stateとして管理する。
- モーダルへレコード情報を表示する。
- モーダルを閉じられる。

編集、削除、購入状態変更は、表示と開閉が完成してから段階的に追加する。

## 次のタスクへの引き継ぎ

別タスクでモーダルを実装するエージェントは、作業開始前に次を読むこと。

- `AGENTS.md`
- `docs/steps/05-record-sorting-and-component-testing.md`
- この`docs/steps/06-react-component-testing.md`
- `src/types/record.ts`
- `src/App.tsx`
- `src/components/VinylRecordTable.tsx`
- `src/components/VinylRecordTable.test.tsx`

Step 6完了時点では、純粋関数テストとコンポーネントテストの責務が分かれている。新しいUI機能を追加するときは、純粋なロジックを可能な範囲でReactから分離し、そのロジックをVitestで確認する。コンポーネントテストでは、表示、ユーザー操作、propsとの接続を確認する。

モーダルのテストを追加する場合も、内部stateを直接調べず、レコードをクリックするとdialogが表示され、閉じる操作で画面から消えるという利用者視点の振る舞いを確認する。
