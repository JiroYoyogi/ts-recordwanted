export const SORT_ORDERS = [
  'date-desc',
  'date-asc',
  'artist-asc',
  'artist-desc',
] as const;
export type SortOrders = (typeof SORT_ORDERS)[number];

export const SORT_ORDERS_LABELS: Record<SortOrders, string> = {
  'artist-asc': 'アーティスト名：　A → Z',
  'artist-desc': 'アーティスト名：　Z → A',
  'date-asc': '登録日：　古 → 新',
  'date-desc': '登録日：　新 → 古',
};

export function isSortOrder(value: string): value is SortOrders {
  return SORT_ORDERS.includes(value as SortOrders);
}
