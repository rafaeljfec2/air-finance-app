import type { CreditCard, CreditCardBill } from '@/types/budget';
import type {
  CreditCardColumnFilterKey,
  CreditCardGridFilter,
} from '@/utils/creditCardTransactionFilters';
import { isFinishingInstallment } from '@/utils/installment.utils';

export type CreditCardBillTransaction = CreditCardBill['transactions'][number];

export function sortCreditCardTransactionsByDateDesc(
  a: CreditCardBillTransaction,
  b: CreditCardBillTransaction,
): number {
  return new Date(b.date).getTime() - new Date(a.date).getTime();
}

export function getCreditCardButtonClass(card: CreditCard, isActive: boolean): string {
  if (!isActive) {
    return 'bg-background dark:bg-background-dark text-text dark:text-text-dark border-border dark:border-border-dark hover:border-primary-500';
  }

  const brandColors: Record<string, string> = {
    nubank: 'bg-[#8A05BE] text-white border-[#8A05BE]',
    itau: 'bg-[#FF6900] text-white border-[#FF6900]',
  };

  return brandColors[card.brand] ?? 'bg-primary-600 text-white dark:bg-primary-500';
}

export function getCreditCardKpiGroupColor(
  filter: CreditCardGridFilter,
): 'emerald' | 'gray' | 'violet' | 'amber' {
  if (filter === 'finishing') {
    return 'emerald';
  }

  if (filter === 'all') {
    return 'violet';
  }

  if (filter === 'installment') {
    return 'amber';
  }

  return 'gray';
}

export function splitCreditCardTransactions(transactions: readonly CreditCardBillTransaction[]): {
  readonly finishingTransactions: CreditCardBillTransaction[];
  readonly otherTransactions: CreditCardBillTransaction[];
} {
  const finishing: CreditCardBillTransaction[] = [];
  const other: CreditCardBillTransaction[] = [];

  transactions.forEach((transaction) => {
    if (isFinishingInstallment(transaction.description)) {
      finishing.push(transaction);
    } else {
      other.push(transaction);
    }
  });

  finishing.sort(sortCreditCardTransactionsByDateDesc);
  other.sort(sortCreditCardTransactionsByDateDesc);

  return { finishingTransactions: finishing, otherTransactions: other };
}

export function isCreditCardColumnKey(key: string): key is CreditCardColumnFilterKey {
  return key === 'date' || key === 'description' || key === 'category' || key === 'value';
}
