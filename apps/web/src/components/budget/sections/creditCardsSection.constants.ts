import type { TableColumn } from '@/components/budget/shared';
import type { CreditCardGridFilter } from '@/utils/creditCardTransactionFilters';

export const CREDIT_CARD_TABLE_COLUMNS: TableColumn[] = [
  {
    key: 'date',
    label: 'Data',
    width: 'w-[15%]',
    align: 'left',
    filterable: true,
  },
  {
    key: 'description',
    label: 'Descrição',
    width: 'w-[40%]',
    align: 'left',
    filterable: true,
  },
  {
    key: 'category',
    label: 'Categoria',
    width: 'w-[25%]',
    align: 'center',
    filterable: true,
  },
  {
    key: 'value',
    label: 'Valor',
    width: 'w-[20%]',
    align: 'right',
    filterable: true,
    filterValueSortMode: 'numeric',
  },
];

export const CREDIT_CARD_KPI_LABELS: Record<CreditCardGridFilter, string> = {
  all: 'Fatura',
  installment: 'Parcelado',
  cash: 'Crédito à vista',
  finishing: 'Finalizando',
};
