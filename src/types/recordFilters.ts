import type { Genre } from './record';

export type GenreFilter = Genre | 'ALL';

export const PURCHASE_FILTERS = ['UNPURCHASED', 'PURCHASED', 'ALL'] as const;
export type PurchaseFilter = (typeof PURCHASE_FILTERS)[number];
export const PURCHASE_FILTER_LABELS: Record<PurchaseFilter, string> = {
  UNPURCHASED: '未',
  PURCHASED: '済',
  ALL: '全',
};
