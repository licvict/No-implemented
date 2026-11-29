import { BLOCKS, FREQUENCIES, PAYMENT_METHODS } from '../types/finance';

export function toCents(value) {
  const parsed = typeof value === 'string' ? parseFloat(value.replace(',', '.')) : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.round(parsed * 100);
}

export function fromCents(cents) {
  return (Number(cents) || 0) / 100;
}

export function formatUSD(cents) {
  const amount = fromCents(cents);
  return `$${amount.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatVES(cents) {
  const amount = fromCents(cents);
  return `Bs. ${amount.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatRate(rate) {
  return Number(rate || 1).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

export function usdCentsToVesCents(usdCents, rate) {
  const safeRate = Number(rate) > 0 ? Number(rate) : 1;
  return Math.round((Number(usdCents) || 0) * safeRate);
}

export function vesCentsToUsdCents(vesCents, rate) {
  const safeRate = Number(rate) > 0 ? Number(rate) : 1;
  return Math.round((Number(vesCents) || 0) / safeRate);
}

export function convertCents(amountCents, fromCurrency, toCurrency, rate) {
  if (fromCurrency === toCurrency) return Number(amountCents) || 0;
  if (fromCurrency === 'USD' && toCurrency === 'VES') {
    return usdCentsToVesCents(amountCents, rate);
  }
  return vesCentsToUsdCents(amountCents, rate);
}

export function getActiveRate(rates, activeRateId) {
  if (!Array.isArray(rates) || rates.length === 0) return 1;
  const found = rates.find((r) => r.id === activeRateId);
  return found ? Number(found.rate) : Number(rates[0].rate) || 1;
}

export function getRateForDate(rates, dateStr, fallbackRate) {
  if (!Array.isArray(rates) || rates.length === 0) return fallbackRate || 1;
  const exact = rates.find((r) => r.date === dateStr);
  if (exact) return Number(exact.rate);

  const sorted = [...rates].sort((a, b) => b.date.localeCompare(a.date));
  const priorOrEqual = sorted.find((r) => r.date <= dateStr);
  if (priorOrEqual) return Number(priorOrEqual.rate);

  return fallbackRate || Number(sorted[sorted.length - 1].rate) || 1;
}

export function getFrequencyConfig(frequencyId) {
  return FREQUENCIES.find((f) => f.id === frequencyId) || FREQUENCIES[2];
}

/**
 * Calcula el aporte periódico en USD céntimos de un ítem presupuestario.
 * Para Deudas y Metas de Ahorro prorratea el monto total según plazo/cuotas y frecuencia.
 */
export function getPeriodicBudgetUsdCents(item, frequencyId, rate) {
  const nativeCents = Number(item.amountCents) || 0;
  const usdTotalCents =
    item.currency === 'VES' ? vesCentsToUsdCents(nativeCents, rate) : nativeCents;

  if (item.blockId === 'debts' || item.blockId === 'savings') {
    const periods = Math.max(1, parseInt(item.periods, 10) || 1);
    return Math.round(usdTotalCents / periods);
  }

  return usdTotalCents;
}

export function getCommissionRate(paymentMethodId) {
  const method = PAYMENT_METHODS.find((m) => m.id === paymentMethodId);
  return method ? Number(method.commissionRate) : 0;
}

export function calculateCommissionCents(amountCents, paymentMethodId) {
  const rate = getCommissionRate(paymentMethodId);
  if (!rate || amountCents <= 0) return 0;
  return Math.round(amountCents * rate);
}

/**
 * Calcula la estructura de los 4 bloques:
 * - Presupuesto periódico por bloque y total
 * - Ponderación porcentual automática (% sobre total presupuestado)
 * - Tope asignado proyectado sobre el ingreso real del período
 * - Ejecutado real (monto + comisión) en USD céntimos
 */
export function computePeriodMetrics(monthData, rate) {
  const frequency = monthData?.frequency || 'monthly';
  const budgetItems = monthData?.budgetItems || {};
  const transactions = monthData?.transactions || [];

  let totalIncomeUsdCents = 0;
  const executedByBlockUsdCents = {
    fixed: 0,
    variable: 0,
    debts: 0,
    savings: 0,
  };

  for (const tx of transactions) {
    const txRate = Number(tx.rateAtTx) > 0 ? Number(tx.rateAtTx) : rate;
    const amountUsd =
      tx.currency === 'VES' ? vesCentsToUsdCents(tx.amountCents, txRate) : tx.amountCents;
    const commUsd =
      tx.currency === 'VES'
        ? vesCentsToUsdCents(tx.commissionCents || 0, txRate)
        : tx.commissionCents || 0;

    if (tx.type === 'income') {
      totalIncomeUsdCents += amountUsd;
    } else if (tx.type === 'expense' && executedByBlockUsdCents[tx.blockId] !== undefined) {
      executedByBlockUsdCents[tx.blockId] += amountUsd + commUsd;
    }
  }

  const rawBudgetByBlockUsdCents = {};
  let totalBudgetUsdCents = 0;

  for (const block of BLOCKS) {
    const items = budgetItems[block.id] || [];
    const blockSum = items.reduce(
      (acc, item) =>
        acc + getPeriodicBudgetUsdCents({ ...item, blockId: block.id }, frequency, rate),
      0
    );
    rawBudgetByBlockUsdCents[block.id] = blockSum;
    totalBudgetUsdCents += blockSum;
  }

  const blocks = {};
  for (const block of BLOCKS) {
    const budgetUsdCents = rawBudgetByBlockUsdCents[block.id];
    const weightRatio = totalBudgetUsdCents > 0 ? budgetUsdCents / totalBudgetUsdCents : 0;
    const weightPercent = weightRatio * 100;
    const allocatedCapUsdCents = Math.round(totalIncomeUsdCents * weightRatio);
    const executedUsdCents = executedByBlockUsdCents[block.id];
    const remainingCapUsdCents = allocatedCapUsdCents - executedUsdCents;
    const isOverCap = allocatedCapUsdCents > 0 && executedUsdCents > allocatedCapUsdCents;

    blocks[block.id] = {
      ...block,
      budgetUsdCents,
      weightRatio,
      weightPercent,
      allocatedCapUsdCents,
      executedUsdCents,
      remainingCapUsdCents,
      isOverCap,
    };
  }

  const budgetExceedsIncome = totalBudgetUsdCents > totalIncomeUsdCents && totalIncomeUsdCents > 0;

  return {
    frequency,
    totalBudgetUsdCents,
    totalIncomeUsdCents,
    budgetExceedsIncome,
    blocks,
  };
}

/**
 * Calcula totales acumulados anuales de deudas y metas de ahorro.
 */
export function computeYearProgress(yearData, rate) {
  let debtTargetUsdCents = 0;
  let debtPaidUsdCents = 0;
  let savingsTargetUsdCents = 0;
  let savingsSavedUsdCents = 0;

  if (!yearData?.months) {
    return {
      debtTargetUsdCents,
      debtPaidUsdCents,
      savingsTargetUsdCents,
      savingsSavedUsdCents,
    };
  }

  for (let m = 0; m < 12; m++) {
    const mData = yearData.months[m];
    if (!mData) continue;

    for (const item of mData.budgetItems?.debts || []) {
      const val =
        item.currency === 'VES'
          ? vesCentsToUsdCents(item.amountCents, rate)
          : item.amountCents;
      debtTargetUsdCents += val;
    }

    for (const item of mData.budgetItems?.savings || []) {
      const val =
        item.currency === 'VES'
          ? vesCentsToUsdCents(item.amountCents, rate)
          : item.amountCents;
      savingsTargetUsdCents += val;
    }

    for (const tx of mData.transactions || []) {
      if (tx.type !== 'expense') continue;
      const txRate = Number(tx.rateAtTx) > 0 ? Number(tx.rateAtTx) : rate;
      const amountUsd =
        tx.currency === 'VES' ? vesCentsToUsdCents(tx.amountCents, txRate) : tx.amountCents;
      const commUsd =
        tx.currency === 'VES'
          ? vesCentsToUsdCents(tx.commissionCents || 0, txRate)
          : tx.commissionCents || 0;

      if (tx.blockId === 'debts') {
        debtPaidUsdCents += amountUsd + commUsd;
      } else if (tx.blockId === 'savings') {
        savingsSavedUsdCents += amountUsd + commUsd;
      }
    }
  }

  return {
    debtTargetUsdCents,
    debtPaidUsdCents,
    savingsTargetUsdCents,
    savingsSavedUsdCents,
  };
}
