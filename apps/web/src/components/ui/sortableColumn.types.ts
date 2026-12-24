export type SortDirection = 'asc' | 'desc' | null;

export interface SortConfig<T extends string = string> {
  field: T;
  direction: SortDirection;
}
