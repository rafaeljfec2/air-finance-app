# Feature: Excel-style column filters — Credit Cards modal grid

Add **multi-select column filters** (search, select all, clear, checkboxes) to the budget **Cartões de Crédito** expanded modal table (`CreditCardsSection` / `BudgetExpandedModal`), matching the existing transactions grid UX. Extract the current `FilterMenu` into shared UI components and migrate the transactions grid to use them.

**Context:** The credit card modal table (`SectionTable`) only supports KPI filters (Fatura, Parcelado, Crédito à vista, Finalizando). Users need per-column filtering on **Data**, **Descrição**, **Categoria**, and **Valor**, as already available on `/transactions`.

**Assumed prerequisites:**

- Existing `FilterMenu` + `SortableHeader` in `apps/web/src/components/transactions/`.
- `CreditCardsSection` uses `SectionTable` with `TABLE_COLUMNS` and KPI filter state.
- `formatDate`, `formatCurrency` for display parity between cells and filter values.
- Modal overlay uses `z-50` (`components/ui/Modal.tsx`).

---

## Product decisions (v1) — closed

| Theme | Decision |
| --- | --- |
| Scope | Frontend only (`apps/web`); no REST changes |
| Columns | Data, Descrição, Categoria, Valor — all filterable |
| KPI interaction | Column filters AND-combine with each other; applied on the debit transaction set after KPI selection (or full debit set when KPI is off) |
| Grouping | Column filters apply **before** splitting into "Parcelas Finalizando" / "Outras Compras"; group counts and totals reflect filtered rows |
| Sort | No column sort on credit card table (filter only) |
| Transactions grid | Migrate to shared filter menu; preserve sort + filter behavior |
| Reset | Clear column filters when switching active credit card (same as KPI reset) |
| Dependencies | None new |

---

## User Stories

- **US-1 — Filter by description**
  As a budget user, I want to filter credit card rows by one or more descriptions so I can focus on specific merchants.

- **US-2 — Filter with KPI active**
  As a user, I want column filters to refine the list after I click a KPI card (e.g. Crédito à vista) without breaking that KPI scope.

- **US-3 — Shared component**
  As a developer, I want one column filter menu component used by transactions and budget credit cards to avoid duplicated filter UI.

---

## Acceptance criteria

1. Given the expanded Cartões de Crédito modal with transactions, each column header shows a funnel control that opens a dropdown with Buscar…, Selecionar todos, Limpar, and unique values with checkboxes.
2. Selecting values filters visible rows; multiple columns combine with AND; empty selection on a column removes that column’s filter.
3. Filter display values match cell display: formatted date, raw description, category label, formatted currency for value.
4. With KPI filter active, column filters apply only within KPI-filtered rows; group header count/total update accordingly.
5. Without KPI filter, column filters apply before grouping; if both groups would be empty, show message **"Nenhuma transação para este filtro."** (same as KPI-empty case).
6. Switching credit card clears column filters.
7. Toggling KPI (including turning KPI off) **does not** clear column filters; if the combined KPI + column filter yields zero rows, show **"Nenhuma transação para este filtro."**
8. Transactions grid (`TransactionTable` / `SortableHeader`) uses the shared menu; existing filter behavior for description/account/etc. remains functionally equivalent.
9. `FilterMenu.tsx` under `components/transactions/` is removed after migration.
10. `yarn typecheck`, `yarn lint`, and targeted Vitest suites pass.

---

## Data pipeline (credit card rows)

Processing order for visible rows:

1. Start from `activeBill.transactions` → `debitTransactions` (`isDebitTransaction`).
2. If KPI active → `filterCreditCardTransactions(debitTransactions, activeFilter)`.
3. Apply column filters (AND across columns) using **display strings** from helpers:
   - `date` → `formatDate(transaction.date)`
   - `description` → `transaction.description`
   - `category` → `transaction.category`
   - `value` → `formatCurrency(transaction.value)`
4. If KPI active → render single `SectionTable` with filtered rows; `GroupHeader` count/total from filtered set.
5. If KPI inactive → split filtered rows into `finishingTransactions` / `otherTransactions`, then render grouped tables; each group header count/total from its filtered subset.
6. On `activeCardTab` change → clear column filter state (same effect as KPI reset).

Column filter unique values for menus are computed from the dataset at step 2 output (post-KPI, pre-column-filter) so options match the current KPI scope.

---

## Affected modules

| Path | Change |
| --- | --- |
| `components/ui/ColumnFilterMenu.tsx` | New shared dropdown |
| `components/ui/columnFilterHeader.tsx` or filter-only header wrapper | New (optional thin wrapper; `SortableHeader` may import menu directly) |
| `components/transactions/SortableHeader.tsx` | Use `ColumnFilterMenu` |
| `components/transactions/FilterMenu.tsx` | Delete |
| `components/budget/shared/SectionTable.tsx` | Optional column filter props + header |
| `components/budget/sections/CreditCardsSection.tsx` | Column filter state + wiring |
| `utils/creditCardTransactionFilters.ts` | Column filter helpers + field value extraction |
| Tests: `ColumnFilterMenu.test.tsx`, `creditCardTransactionFilters.test.ts`, `CreditCardsSection.test.tsx` | New/extended |

**Blast radius consumers:** `TransactionTable`, `TransactionGrid`, pages using `TransactionGrid` (transactions, statement, import-ofx). No API changes.

---

## Out of scope (v1)

- Column sort on credit card table.
- Mobile transaction list column filters.
- Other budget modals (cash flow, payables, receivables).
- Product OS / backend changes.

---

## Evidence

| Field | Content |
| --- | --- |
| **Claim** | Credit card modal columns Data, Descrição, Categoria, and Valor expose Excel-style filters that restrict rows; the transactions grid keeps equivalent column filtering via the same shared component. |
| **Success type** | `test` |
| **Evidence path** | Vitest: `ColumnFilterMenu.test.tsx`, extended `creditCardTransactionFilters.test.ts`, extended `CreditCardsSection.test.tsx`; plus `yarn typecheck` and `yarn lint`. Manual smoke: `/budget` expanded cartões and `/transactions` desktop grid. |
| **Budget** | Menu interactions (search, select all, clear, checkbox, escape); AND multi-column filter; KPI + column filter; reset on card switch; transaction header regression via existing grid tests or focused test if added. |
| **Affordance?** | N/A |

---

## Quality gates (required before done)

- `yarn typecheck` must pass
- `yarn lint` must pass
- Vitest suites listed in Evidence must pass
- Manual: filter menu must render above modal overlay (`z-index` > modal `z-50`)