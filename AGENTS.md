# Project Overview

This project is a React + TypeScript application for managing records that I want to buy.

The application is called:

**レコード欲しいDAY 2026**

The main purpose of this project is not only to build the application, but also to review and relearn practical TypeScript.

Codex should help me implement the application step by step while explaining TypeScript concepts when they are introduced.

Do not immediately generate the entire application unless I explicitly ask for it.

---

# Main Features

The application should support the following features.

## Record Management

Users can:

- Add a record
- Edit a record
- Delete a record
- Mark a record as purchased or unpurchased

Clicking a record in the list should open a modal.

The modal should allow the user to:

- View the record information
- Edit the record information
- Delete the record
- Change its purchase status

---

# Record Information

Each record should contain at least the following information:

- ID
- Artist
- Title
- YouTube URL
- Genre
- Want level / priority
- Purchase status
- Created date
- Updated date

Example model:

```ts
interface RecordItem {
  id: string;
  artist: string;
  title: string;
  youtubeUrl: string;
  genre: Genre;
  priority: Priority;
  purchased: boolean;
  createdAt: string;
  updatedAt: string;
}
```

The exact implementation may change during development.

---

# Genre

The initial genres are:

- HIP HOP
- R&B
- SOUL
- FUNK
- OTHERS

Prefer using a union type or a type derived from a constant rather than an unrestricted `string`.

Example:

```ts
type Genre = 'HIP HOP' | 'R&B' | 'SOUL' | 'FUNK' | 'OTHERS';
```

---

# Want Level

Records should have a want level / priority.

For example:

```ts
type Priority = 1 | 2 | 3;
```

The UI may display these values as stars.

Example:

```text
1 → ★
2 → ★★
3 → ★★★
```

---

# Filtering

Users should be able to filter the record list.

At minimum:

- Genre
- Purchased
- Unpurchased

Possible filters:

```ts
type PurchaseFilter = 'ALL' | 'PURCHASED' | 'UNPURCHASED';
```

---

# Sorting

Users should be able to sort records by:

- Artist name
- Created date
- Want level / priority

Sorting should support ascending and descending order where appropriate.

Example:

```ts
type SortKey = 'artist' | 'createdAt' | 'priority';

type SortDirection = 'asc' | 'desc';
```

Prefer separating sorting logic from React components so it can be tested independently.

---

# Persistence

Record data should be stored in `localStorage`.

The localStorage implementation should be isolated from the UI where possible.

Prefer creating a repository or storage abstraction rather than calling `localStorage` directly from many React components.

For learning purposes, repository methods may expose asynchronous APIs even though `localStorage` itself is synchronous.

Example:

```ts
interface RecordRepository {
  getAll(): Promise<RecordItem[]>;
  create(input: CreateRecordInput): Promise<RecordItem>;

  update(id: string, changes: Partial<RecordItem>): Promise<RecordItem>;

  delete(id: string): Promise<void>;
}
```

This makes it possible to replace localStorage with an API implementation in the future.

---

# TypeScript Learning Goals

This project is intentionally used to review the following TypeScript features.

Codex should look for practical opportunities to use them.

Do not introduce TypeScript features unnaturally just to satisfy this list.

## Required Topics

- `type`
- `interface`
- union types
- `keyof`
- `typeof`
- `Record`
- `Partial`
- `Pick`
- `Omit`
- Generics
- Generics with two or more type parameters
- Conditional Types
- `infer`
- `ReturnType`
- `Awaited`
- `Promise<T>`
- type guards

---

# Suggested Practical Uses

The following are preferred examples, but they are not strict requirements.

## type / interface

Use `interface` for important object structures such as:

```ts
interface RecordItem {
  // ...
}
```

Use `type` for unions and derived types such as:

```ts
type Genre = ...;
type Priority = ...;
type SortKey = ...;
```

When choosing between `type` and `interface`, explain the reason if it is educationally useful.

---

# union types

Use union types for values with a limited set of possibilities.

Examples:

```ts
type Priority = 1 | 2 | 3;

type SortDirection = 'asc' | 'desc';
```

---

# keyof

Look for practical opportunities to use `keyof`.

A possible example is a reusable object update helper:

```ts
function updateField<T, K extends keyof T>(object: T, key: K, value: T[K]): T {
  return {
    ...object,
    [key]: value,
  };
}
```

This is also a useful example of multiple generic type parameters.

---

# typeof

Prefer deriving types from constants when appropriate.

Example:

```ts
const SORT_KEYS = {
  artist: 'artist',
  createdAt: 'createdAt',
  priority: 'priority',
} as const;

type SortKey = (typeof SORT_KEYS)[keyof typeof SORT_KEYS];
```

Explain when this approach is preferable to manually maintaining both a constant and a union type.

---

# Record

Use `Record` where mapping a fixed set of keys to values is useful.

Possible examples:

```ts
const genreLabels: Record<Genre, string> = {
  // ...
};
```

Another good use case is sorting strategies:

```ts
const sorters: Record<SortKey, (a: RecordItem, b: RecordItem) => number> = {
  // ...
};
```

---

# Partial

Use `Partial` for update operations.

Example:

```ts
function updateRecord(id: string, changes: Partial<RecordItem>) {
  // ...
}
```

---

# Pick / Omit

Use `Omit` to derive input types from the main domain model.

Example:

```ts
type CreateRecordInput = Omit<RecordItem, 'id' | 'createdAt' | 'updatedAt'>;
```

Use `Pick` when a subset of properties is useful.

Example:

```ts
type RecordListItem = Pick<RecordItem, 'id' | 'artist' | 'title' | 'priority'>;
```

---

# Generics

Look for reusable functions where generics are natural.

Possible examples include:

- storage helpers
- object update helpers
- sorting helpers
- reusable collection utilities

Do not create abstractions simply to demonstrate generics.

---

# Multiple Generic Type Parameters

At least one practical example should use two or more generic type parameters.

A preferred example is:

```ts
function updateField<T, K extends keyof T>(object: T, key: K, value: T[K]): T {
  // ...
}
```

Explain the relationship between:

- `T`
- `K`
- `keyof T`
- `T[K]`

when this function is introduced.

---

# Conditional Types and infer

Include at least one practical example involving Conditional Types and `infer`.

A possible example:

```ts
type AsyncResult<T> = T extends (...args: any[]) => Promise<infer R>
  ? R
  : never;
```

Use it with repository functions where appropriate.

Example:

```ts
async function getRecords(): Promise<RecordItem[]> {
  // ...
}

type GetRecordsResult = AsyncResult<typeof getRecords>;
```

Explain clearly that `infer R` extracts the type inside `Promise<R>`.

---

# ReturnType

Use `ReturnType` in a situation where a function should be the source of truth for a type.

Possible example:

```ts
function createInitialForm() {
  return {
    artist: '',
    title: '',
    youtubeUrl: '',
    genre: 'HIP HOP' as Genre,
    priority: 1 as Priority,
  };
}

type RecordFormState = ReturnType<typeof createInitialForm>;
```

Do not use `ReturnType` if explicitly defining a domain type would be clearer.

---

# Awaited

Use `Awaited` with asynchronous repository functions where appropriate.

Example:

```ts
type Records = Awaited<ReturnType<typeof getRecords>>;
```

Explain the difference between:

```ts
ReturnType<typeof getRecords>;
```

and:

```ts
Awaited<ReturnType<typeof getRecords>>;
```

---

# Promise<T>

Repository methods should provide practical examples of `Promise<T>`.

Examples:

```ts
Promise<RecordItem[]>;
Promise<RecordItem>;
Promise<void>;
```

When introducing these, explain what the generic argument represents.

---

# Type Guards

Because data loaded from `localStorage` comes from serialized external data, do not blindly trust it.

Prefer parsing unknown data and validating it with type guards.

Example:

```ts
function isRecordItem(value: unknown): value is RecordItem {
  // ...
}
```

Possible usage:

```ts
const parsed: unknown = JSON.parse(raw);

if (Array.isArray(parsed) && parsed.every(isRecordItem)) {
  // parsed is RecordItem[]
}
```

This should be treated as an important TypeScript learning topic.

---

# Testing

Use Vitest for testing.

Prefer importing test APIs explicitly from `vitest` rather than enabling global
test APIs.

The main objective is to review practical testing alongside TypeScript.

Do not require strict TDD for the entire project.

Preferred workflow:

1. Implement a small feature
2. Write tests for that feature
3. Continue to the next feature

Pure TypeScript logic should generally be tested before React UI behavior.

Good testing targets include:

- Sorting
- Filtering
- Updating records
- Storage / repository behavior
- Data validation
- Type guards

Where appropriate, explain the distinction between:

- TypeScript compile-time guarantees
- Vitest runtime tests

For example, an invalid type assignment should normally be caught by TypeScript rather than tested with Vitest.

---

# React Guidelines

Use React with TypeScript.

Prefer keeping business logic outside React components where practical.

For example:

```text
React Component
       ↓
Application logic
       ↓
Repository
       ↓
localStorage
```

Avoid placing filtering, sorting, persistence, and validation logic directly inside large React components.

Prefer small components and reusable logic.

Possible component structure:

```text
App
├── RecordForm
├── RecordFilters
├── RecordSort
├── RecordTable
│   └── RecordRow
└── RecordModal
```

This structure is only a suggestion and can be changed if a better design becomes clear.

---

# Learning Style

This project is a learning exercise.

When I ask for help:

- Do not automatically write the entire solution.
- Prefer explaining the approach first.
- Give me opportunities to write the code myself.
- If there are multiple reasonable approaches, explain the differences.
- Point out useful TypeScript concepts as they naturally appear.
- Explain why a type feature is being used, not only how to write it.
- Avoid unnecessary abstractions.
- Avoid advanced TypeScript tricks unless they provide clear learning value.

When I specifically ask you to implement something, implementation is allowed.

---

# Development Approach

Prefer building the application incrementally.

A reasonable order is:

1. Define the domain types
2. Prepare sample record data
3. Display the record list
4. Add sorting
5. Add filtering
6. Add record creation
7. Add localStorage persistence
8. Add modal editing
9. Add deletion
10. Add purchase status updates
11. Add type guards for stored data
12. Add and improve Vitest tests
13. Refactor repeated logic using appropriate TypeScript features

The exact order may change as we discuss the implementation.

---

# CSS Naming Policy

The author intentionally uses short CSS class names such as
`.form`, `.filter`, and `.is-active` and understands that imported
CSS files are globally scoped.

Do not recommend component-specific prefixes, BEM, CSS Modules,
or renaming these classes solely to prevent hypothetical naming
collisions.

Only point out CSS class naming when an actual collision or
concrete maintainability problem exists, or when the user
explicitly asks for naming advice.

---

# Important Rule

The primary goal is:

**Learn practical TypeScript by building the application.**

Do not optimize only for finishing the application quickly.

Prefer code that makes TypeScript behavior understandable and useful in realistic application development.
