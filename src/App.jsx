import React, { useEffect, useMemo, useState } from 'react';
import {
  createInitialState,
  createYearData,
} from './types/finance';
import {
  getActiveRate,
  computePeriodMetrics,
  computeYearProgress,
  convertCents,
} from './utils/mathEngine';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import HomeView from './components/HomeView';
import BudgetView from './components/BudgetView';
import RegisterView from './components/RegisterView';
import CashFlowView from './components/CashFlowView';
import DashboardView from './components/DashboardView';
import RatesView from './components/RatesView';

const STORAGE_KEY = 'finanzas_ve_4bloques_state_v1';

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed?.years || !parsed?.accounts) return createInitialState();
    return parsed;
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState(loadPersistedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar errores de cuota de almacenamiento local
    }
  }, [state]);

  const activeRate = useMemo(
    () => getActiveRate(state.rates, state.activeRateId),
    [state.rates, state.activeRateId]
  );

  const availableYears = useMemo(() => {
    const keys = Object.keys(state.years || {})
      .map(Number)
      .filter(Number.isFinite);
    if (!keys.includes(state.selectedYear)) {
      keys.push(state.selectedYear);
    }
    return keys.sort((a, b) => a - b);
  }, [state.years, state.selectedYear]);

  const yearData = useMemo(() => {
    return (
      state.years[state.selectedYear] ||
      createYearData(state.selectedYear, 'monthly')
    );
  }, [state.years, state.selectedYear]);

  const monthData = useMemo(() => {
    return yearData.months?.[state.selectedMonth] || {
      frequency: 'monthly',
      budgetItems: { fixed: [], variable: [], debts: [], savings: [] },
      transactions: [],
    };
  }, [yearData, state.selectedMonth]);

  const metrics = useMemo(
    () => computePeriodMetrics(monthData, activeRate),
    [monthData, activeRate]
  );

  const yearProgress = useMemo(
    () => computeYearProgress(yearData, activeRate),
    [yearData, activeRate]
  );

  const totalBanksUsdCents = useMemo(() => {
    return state.accounts.reduce((acc, account) => {
      const asUsd = convertCents(
        account.balanceCents,
        account.currency,
        'USD',
        activeRate
      );
      return acc + asUsd;
    }, 0);
  }, [state.accounts, activeRate]);

  const mutateCurrentMonth = (updater) => {
    setState((prev) => {
      const yr = prev.selectedYear;
      const mo = prev.selectedMonth;
      const existingYear = prev.years[yr] || createYearData(yr, 'monthly');
      if (existingYear.closed) return prev;

      const existingMonth = existingYear.months[mo];
      const nextMonth = updater(existingMonth, prev);

      return {
        ...prev,
        years: {
          ...prev.years,
          [yr]: {
            ...existingYear,
            months: {
              ...existingYear.months,
              [mo]: nextMonth,
            },
          },
        },
      };
    });
  };

  const handleNavigate = (view) => {
    setState((prev) => ({ ...prev, currentView: view }));
  };

  const handleSelectYear = (year) => {
    setState((prev) => ({
      ...prev,
      selectedYear: year,
      years: prev.years[year]
        ? prev.years
        : { ...prev.years, [year]: createYearData(year, 'monthly') },
    }));
  };

  const handleSelectMonth = (monthIndex) => {
    setState((prev) => ({ ...prev, selectedMonth: monthIndex }));
  };

  const handleAddRate = ({ date, rate, source }) => {
    const id = `rate-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      activeRateId: id,
      rates: [{ id, date, rate, source }, ...prev.rates],
    }));
  };

  const handleActivateRate = (rateId) => {
    setState((prev) => ({ ...prev, activeRateId: rateId }));
  };

  const handleChangeFrequency = (frequency) => {
    mutateCurrentMonth((m) => ({ ...m, frequency }));
  };

  const handleAddBudgetItem = (blockId, item) => {
    const newItem = { ...item, id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` };
    mutateCurrentMonth((m) => ({
      ...m,
      budgetItems: {
        ...m.budgetItems,
        [blockId]: [newItem, ...(m.budgetItems[blockId] || [])],
      },
    }));
  };

  const handleUpdateBudgetItem = (blockId, itemId, patch) => {
    mutateCurrentMonth((m) => ({
      ...m,
      budgetItems: {
        ...m.budgetItems,
        [blockId]: (m.budgetItems[blockId] || []).map((item) =>
          item.id === itemId ? { ...item, ...patch } : item
        ),
      },
    }));
  };

  const handleDeleteBudgetItem = (blockId, itemId) => {
    mutateCurrentMonth((m) => ({
      ...m,
      budgetItems: {
        ...m.budgetItems,
        [blockId]: (m.budgetItems[blockId] || []).filter((item) => item.id !== itemId),
      },
    }));
  };

  /**
   * Calcula el impacto neto en la moneda nativa de la cuenta asociada.
   * Ingreso: suma amountCents en moneda de la transacción.
   * Gasto: resta (amountCents + commissionCents) en moneda de la transacción.
   */
  const getAccountDeltaInNativeCents = (tx, accountCurrency) => {
    const txRate = Number(tx.rateAtTx) > 0 ? Number(tx.rateAtTx) : activeRate;
    const grossCents =
      tx.type === 'expense'
        ? (tx.amountCents || 0) + (tx.commissionCents || 0)
        : tx.amountCents || 0;
    const nativeDelta = convertCents(grossCents, tx.currency, accountCurrency, txRate);
    return tx.type === 'income' ? nativeDelta : -nativeDelta;
  };

  const handleAddTransaction = (txData) => {
    const newTx = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };

    setState((prev) => {
      const yr = prev.selectedYear;
      const mo = prev.selectedMonth;
      const existingYear = prev.years[yr] || createYearData(yr, 'monthly');
      if (existingYear.closed) return prev;

      const existingMonth = existingYear.months[mo];
      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id !== newTx.accountId) return acc;
        const delta = getAccountDeltaInNativeCents(newTx, acc.currency);
        return { ...acc, balanceCents: acc.balanceCents + delta };
      });

      return {
        ...prev,
        accounts: updatedAccounts,
        years: {
          ...prev.years,
          [yr]: {
            ...existingYear,
            months: {
              ...existingYear.months,
              [mo]: {
                ...existingMonth,
                transactions: [newTx, ...(existingMonth.transactions || [])],
              },
            },
          },
        },
      };
    });
  };

  const handleUpdateTransaction = (txId, patch) => {
    setState((prev) => {
      const yr = prev.selectedYear;
      const mo = prev.selectedMonth;
      const existingYear = prev.years[yr];
      if (!existingYear || existingYear.closed) return prev;

      const existingMonth = existingYear.months[mo];
      const oldTx = (existingMonth.transactions || []).find((t) => t.id === txId);
      if (!oldTx) return prev;

      const nextTx = { ...oldTx, ...patch };

      const updatedAccounts = prev.accounts.map((acc) => {
        let nextBalance = acc.balanceCents;
        if (acc.id === oldTx.accountId) {
          nextBalance -= getAccountDeltaInNativeCents(oldTx, acc.currency);
        }
        if (acc.id === nextTx.accountId) {
          nextBalance += getAccountDeltaInNativeCents(nextTx, acc.currency);
        }
        return { ...acc, balanceCents: nextBalance };
      });

      return {
        ...prev,
        accounts: updatedAccounts,
        years: {
          ...prev.years,
          [yr]: {
            ...existingYear,
            months: {
              ...existingYear.months,
              [mo]: {
                ...existingMonth,
                transactions: (existingMonth.transactions || []).map((t) =>
                  t.id === txId ? nextTx : t
                ),
              },
            },
          },
        },
      };
    });
  };

  const handleDeleteTransaction = (txId) => {
    setState((prev) => {
      const yr = prev.selectedYear;
      const mo = prev.selectedMonth;
      const existingYear = prev.years[yr];
      if (!existingYear || existingYear.closed) return prev;

      const existingMonth = existingYear.months[mo];
      const targetTx = (existingMonth.transactions || []).find((t) => t.id === txId);
      if (!targetTx) return prev;

      const updatedAccounts = prev.accounts.map((acc) => {
        if (acc.id !== targetTx.accountId) return acc;
        const delta = getAccountDeltaInNativeCents(targetTx, acc.currency);
        return { ...acc, balanceCents: acc.balanceCents - delta };
      });

      return {
        ...prev,
        accounts: updatedAccounts,
        years: {
          ...prev.years,
          [yr]: {
            ...existingYear,
            months: {
              ...existingYear.months,
              [mo]: {
                ...existingMonth,
                transactions: (existingMonth.transactions || []).filter((t) => t.id !== txId),
              },
            },
          },
        },
      };
    });
  };

  const handleAddAccount = (account) => {
    const newAcc = {
      ...account,
      id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      accounts: [...prev.accounts, newAcc],
    }));
  };

  const handleCloseYear = (yearToClose, copyBudgetToNextYear) => {
    setState((prev) => {
      const targetYearData = prev.years[yearToClose] || createYearData(yearToClose);
      let totalIncomeUsdCents = 0;
      let totalExecutedUsdCents = 0;

      for (let m = 0; m < 12; m++) {
        const mMetrics = computePeriodMetrics(targetYearData.months[m], activeRate);
        totalIncomeUsdCents += mMetrics.totalIncomeUsdCents;
        totalExecutedUsdCents += Object.values(mMetrics.blocks).reduce(
          (sum, b) => sum + b.executedUsdCents,
          0
        );
      }

      const closedYearData = {
        ...targetYearData,
        closed: true,
        closedAt: new Date().toISOString(),
        summary: {
          totalIncomeUsdCents,
          totalExecutedUsdCents,
        },
      };

      const nextYear = yearToClose + 1;
      const baseBudget = copyBudgetToNextYear
        ? targetYearData.months[0]?.budgetItems || null
        : null;
      const nextYearData =
        prev.years[nextYear] ||
        createYearData(nextYear, targetYearData.months[0]?.frequency || 'monthly', baseBudget);

      return {
        ...prev,
        selectedYear: nextYear,
        selectedMonth: 0,
        years: {
          ...prev.years,
          [yearToClose]: closedYearData,
          [nextYear]: nextYearData,
        },
      };
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900">
      <div className="max-w-md mx-auto min-h-screen bg-slate-50 flex flex-col shadow-2xl relative">
        <Header
          currentView={state.currentView}
          selectedYear={state.selectedYear}
          selectedMonth={state.selectedMonth}
          availableYears={availableYears}
          activeRate={activeRate}
          isYearClosed={Boolean(yearData.closed)}
          onSelectYear={handleSelectYear}
          onSelectMonth={handleSelectMonth}
          onNavigate={handleNavigate}
        />

        <main className="flex-1 px-4 pt-4 pb-20">
          {state.currentView === 'home' && (
            <HomeView
              selectedYear={state.selectedYear}
              selectedMonth={state.selectedMonth}
              activeRate={activeRate}
              metrics={metrics}
              yearData={yearData}
              totalBanksUsdCents={totalBanksUsdCents}
              onNavigate={handleNavigate}
              onCloseYear={handleCloseYear}
            />
          )}

          {state.currentView === 'budget' && (
            <BudgetView
              monthData={monthData}
              metrics={metrics}
              activeRate={activeRate}
              isYearClosed={Boolean(yearData.closed)}
              onChangeFrequency={handleChangeFrequency}
              onAddBudgetItem={handleAddBudgetItem}
              onUpdateBudgetItem={handleUpdateBudgetItem}
              onDeleteBudgetItem={handleDeleteBudgetItem}
              onNavigate={handleNavigate}
            />
          )}

          {state.currentView === 'register' && (
            <RegisterView
              monthData={monthData}
              metrics={metrics}
              accounts={state.accounts}
              activeRate={activeRate}
              isYearClosed={Boolean(yearData.closed)}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {state.currentView === 'cashflow' && (
            <CashFlowView
              accounts={state.accounts}
              activeRate={activeRate}
              totalBanksUsdCents={totalBanksUsdCents}
              onAddAccount={handleAddAccount}
              onNavigate={handleNavigate}
            />
          )}

          {state.currentView === 'dashboard' && (
            <DashboardView
              metrics={metrics}
              yearProgress={yearProgress}
              totalBanksUsdCents={totalBanksUsdCents}
              activeRate={activeRate}
              onNavigate={handleNavigate}
            />
          )}

          {state.currentView === 'rates' && (
            <RatesView
              rates={state.rates}
              activeRateId={state.activeRateId}
              onAddRate={handleAddRate}
              onActivateRate={handleActivateRate}
            />
          )}
        </main>

        <BottomNav currentView={state.currentView} onNavigate={handleNavigate} />
      </div>
    </div>
  );
}
