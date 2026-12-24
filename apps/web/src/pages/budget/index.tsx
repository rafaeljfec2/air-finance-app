import { motion } from 'framer-motion';
import { Settings, Wallet } from 'lucide-react';
import { useState } from 'react';

import { CashFlowCard, CreditCardsCard, PayablesCard, ReceivablesCard } from '@/components/budget';
import { BudgetExpandedModal } from '@/components/budget/BudgetExpandedModal';
import { BudgetSettingsModal } from '@/components/budget/BudgetSettingsModal';
import { CashFlowYearlyModal } from '@/components/budget/CashFlowYearlyModal';
import { MonthNavigator } from '@/components/budget/MonthNavigator';
import { BudgetSkeleton } from '@/components/skeletons';
import { useBudgetPageController } from '@/hooks/useBudgetPageController';
import { ViewDefault } from '@/layouts/ViewDefault';

export function BudgetPage() {
  const {
    filter,
    setFilter,
    isLoading,
    cashFlow,
    receivables,
    payables,
    cards,
    activeCardTab,
    setActiveCardTab,
    receivablesPage,
    setReceivablesPage,
    payablesPage,
    setPayablesPage,
    cardPage,
    setCardPage,
    LEDGER_ITEMS_PER_PAGE,
    CARD_ITEMS_PER_PAGE,
    expandedCard,
    setExpandedCard,
    activeBill,
    activeCardLimit,
    activeCardBillTotal,
    activeCardRealBalance,
    refetch,
  } = useBudgetPageController();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isYearlyOpen, setIsYearlyOpen] = useState(false);

  if (isLoading) {
    return (
      <ViewDefault>
        <div className="container mx-auto px-2 sm:px-6 pt-0 pb-6">
          <BudgetSkeleton />
        </div>
      </ViewDefault>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <ViewDefault>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="container mx-auto px-2 sm:px-6 pt-0 pb-6"
      >
        <motion.div variants={item} className="mb-4 relative z-10">
          <div className="absolute top-[-20px] left-[-20px] right-[-20px] bottom-[-20px] bg-gradient-to-r from-primary-500/5 to-transparent rounded-3xl -z-10 blur-xl dark:from-primary-500/10" />
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/50 p-2 shadow-sm ring-1 ring-primary-500/10">
                <Wallet className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-text dark:text-text-dark tracking-tight">
                Meu Orçamento
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title="Configurações do orçamento"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Configurações</span>
            </button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 ml-11 max-w-2xl">
            Visão geral do seu orçamento. Essa tela utiliza o fluxo de caixa, recebíveis, pagáveis e
            cartões de crédito para fornecer uma visão geral do seu orçamento.
          </p>
        </motion.div>

        {/* Filtro centralizado */}
        <motion.div variants={item} className="flex justify-center mb-6">
          <MonthNavigator
            month={filter.month}
            year={filter.year}
            onChange={(month, year) => setFilter({ month, year })}
          />
        </motion.div>

        {/* Hero Section - Fluxo de Caixa em destaque */}
        <motion.div variants={item} className="mb-4 lg:mb-6">
          <CashFlowCard
            cashFlow={cashFlow}
            isLoading={isLoading}
            onExpand={() => setExpandedCard('cashFlow')}
            onOpenYearly={() => setIsYearlyOpen(true)}
          />
        </motion.div>

        {/* Cards secundarios - 3 colunas em telas grandes */}
        <motion.div
          variants={container}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 items-stretch"
        >
          <motion.div variants={item} className="h-full">
            <ReceivablesCard
              receivables={receivables}
              isLoading={isLoading}
              currentPage={receivablesPage}
              itemsPerPage={LEDGER_ITEMS_PER_PAGE}
              onPageChange={setReceivablesPage}
              onExpand={() => setExpandedCard('receivables')}
            />
          </motion.div>

          <motion.div variants={item} className="h-full">
            <PayablesCard
              payables={payables}
              isLoading={isLoading}
              currentPage={payablesPage}
              itemsPerPage={LEDGER_ITEMS_PER_PAGE}
              onPageChange={setPayablesPage}
              onExpand={() => setExpandedCard('payables')}
            />
          </motion.div>

          <motion.div variants={item} className="h-full md:col-span-2 xl:col-span-1">
            <CreditCardsCard
              cards={cards}
              isLoading={isLoading}
              activeCardId={activeCardTab}
              activeCardBalance={activeCardRealBalance}
              activeBill={activeBill}
              currentPage={cardPage}
              itemsPerPage={CARD_ITEMS_PER_PAGE}
              onPageChange={setCardPage}
              onChangeActiveCard={setActiveCardTab}
              onExpand={() => setExpandedCard('creditCards')}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      <BudgetExpandedModal
        expandedCard={expandedCard}
        isLoading={isLoading}
        cashFlow={cashFlow}
        receivables={receivables}
        payables={payables}
        cards={cards}
        activeBill={activeBill}
        activeCardLimit={activeCardLimit}
        activeCardBillTotal={activeCardBillTotal}
        activeCardTab={activeCardTab}
        onActiveCardChange={setActiveCardTab}
        onClose={() => setExpandedCard(null)}
      />

      <BudgetSettingsModal
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={() => refetch()}
      />

      <CashFlowYearlyModal
        open={isYearlyOpen}
        onClose={() => setIsYearlyOpen(false)}
        year={filter.year}
      />
    </ViewDefault>
  );
}
