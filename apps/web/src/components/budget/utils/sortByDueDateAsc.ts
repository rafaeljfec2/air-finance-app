export function sortByDueDateAsc<T extends { dueDate: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}
