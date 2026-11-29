import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { BLOCKS, PAYMENT_METHODS } from '../types/finance';
import {
  toCents,
  formatUSD,
  formatVES,
  formatRate,
  calculateCommissionCents,
  convertCents,
} from '../utils/mathEngine';

export default function RegisterView({
  monthData,
  metrics,
  accounts,
  activeRate,
  isYearClosed,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
}) {
  const todayIso = new Date().toISOString().slice(0, 10);

  // Estado bloque superior oscuro: Ingresos
  const [incomeConcept, setIncomeConcept] = useState('');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeCurrency, setIncomeCurrency] = useState('USD');
  const [incomeAccountId, setIncomeAccountId] = useState(accounts[0]?.id || '');

  // Estado bloque de carga de gasto/movimiento por bloque
  const [expenseBlockId, setExpenseBlockId] = useState('variable');
  const [expenseConcept, setExpenseConcept] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCurrency, setExpenseCurrency] = useState('VES');
  const [expenseAccountId, setExpenseAccountId] = useState(
    accounts.find((a) => a.currency === 'VES')?.id || accounts[0]?.id || ''
  );
  const [paymentMethodId, setPaymentMethodId] = useState('pago_movil');

  const [expandedTxId, setExpandedTxId] = useState(null);

  const previewExpenseCents = toCents(expenseAmount);
  const previewCommissionCents = calculateCommissionCents(
    previewExpenseCents,
    paymentMethodId
  );
  const previewTotalDebitCents = previewExpenseCents + previewCommissionCents;

  const handleCreateIncome = (e) => {
    e.preventDefault();
    if (isYearClosed) return;
    const cents = toCents(incomeAmount);
    if (!incomeConcept.trim() || cents <= 0 || !incomeAccountId) return;

    onAddTransaction({
      type: 'income',
      blockId: null,
      concept: incomeConcept.trim(),
      amountCents: cents,
      currency: incomeCurrency,
      accountId: incomeAccountId,
      paymentMethodId: null,
      commissionCents: 0,
      date: todayIso,
      rateAtTx: activeRate,
    });

    setIncomeConcept('');
    setIncomeAmount('');
  };

  const handleCreateExpense = (e) => {
    e.preventDefault();
    if (isYearClosed) return;
    const cents = toCents(expenseAmount);
    if (!expenseConcept.trim() || cents <= 0 || !expenseAccountId) return;

    const commissionCents = calculateCommissionCents(cents, paymentMethodId);

    onAddTransaction({
      type: 'expense',
      blockId: expenseBlockId,
      concept: expenseConcept.trim(),
      amountCents: cents,
      currency: expenseCurrency,
      accountId: expenseAccountId,
      paymentMethodId,
      commissionCents,
      date: todayIso,
      rateAtTx: activeRate,
    });

    setExpenseConcept('');
    setExpenseAmount('');
  };

  const transactions = monthData.transactions || [];

  return (
    <div className="space-y-4 pb-6">
      {/* Bloque superior oscuro para registrar ingresos */}
      <form
        onSubmit={handleCreateIncome}
        className="rounded-2xl bg-slate-900 text-white p-4 space-y-3 border border-emerald-900/60 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-emerald-300">Registrar Ingreso</h2>
          </div>
          <span className="text-xs font-semibold text-slate-300">
            Total: {formatUSD(metrics.totalIncomeUsdCents)}
          </span>
        </div>

        <input
          type="text"
          placeholder="Concepto del ingreso (ej. Nómina, Venta, Freelance)"
          value={incomeConcept}
          onChange={(e) => setIncomeConcept(e.target.value)}
          className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
        />

        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Monto"
            value={incomeAmount}
            onChange={(e) => setIncomeAmount(e.target.value)}
            className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
          />

          <select
            value={incomeCurrency}
            onChange={(e) => setIncomeCurrency(e.target.value)}
            className="rounded-xl bg-slate-800 border border-slate-700 px-2 py-2 text-sm font-semibold text-white"
          >
            <option value="USD">$ USD</option>
            <option value="VES">Bs.</option>
          </select>

          <select
            value={incomeAccountId}
            onChange={(e) => setIncomeAccountId(e.target.value)}
            className="rounded-xl bg-slate-800 border border-slate-700 px-2 py-2 text-xs font-semibold text-white"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isYearClosed}
          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Sumar Ingreso</span>
        </button>
      </form>

      {/* Topes asignados vs ejecutado por bloque */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2.5">
        <p className="text-xs font-bold text-slate-800">Topes Asignados vs. Ejecutado</p>
        <div className="grid grid-cols-2 gap-2">
          {BLOCKS.map((block) => {
            const b = metrics.blocks[block.id];
            const pctUsed =
              b.allocatedCapUsdCents > 0
                ? Math.min(100, Math.round((b.executedUsdCents / b.allocatedCapUsdCents) * 100))
                : 0;

            return (
              <div
                key={block.id}
                className={`rounded-xl border p-2.5 ${
                  b.isOverCap
                    ? 'bg-rose-50 border-rose-200'
                    : 'bg-slate-50 border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className={block.accent}>{block.shortName}</span>
                  <span className={b.isOverCap ? 'text-rose-700' : 'text-slate-700'}>
                    {pctUsed}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  {formatUSD(b.executedUsdCents)} / {formatUSD(b.allocatedCapUsdCents)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Carga de movimiento por bloque con comisión automática */}
      <form
        onSubmit={handleCreateExpense}
        className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowUpRight className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">Registrar Movimiento</h2>
          </div>

          <select
            value={expenseBlockId}
            onChange={(e) => setExpenseBlockId(e.target.value)}
            className="bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800"
          >
            {BLOCKS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          placeholder="Concepto del movimiento"
          value={expenseConcept}
          onChange={(e) => setExpenseConcept(e.target.value)}
          className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Monto"
            value={expenseAmount}
            onChange={(e) => setExpenseAmount(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
          />

          <select
            value={expenseCurrency}
            onChange={(e) => setExpenseCurrency(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-2 text-sm font-semibold text-slate-900"
          >
            <option value="VES">Bs.</option>
            <option value="USD">$ USD</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={expenseAccountId}
            onChange={(e) => setExpenseAccountId(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-900"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({acc.currency})
              </option>
            ))}
          </select>

          <select
            value={paymentMethodId}
            onChange={(e) => setPaymentMethodId(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-900"
          >
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm.id} value={pm.id}>
                {pm.label} ({(pm.commissionRate * 100).toFixed(2)}%)
              </option>
            ))}
          </select>
        </div>

        {/* Vista previa de comisión automática */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs flex items-center justify-between">
          <span className="text-slate-600">
            Comisión:{' '}
            <strong className="text-slate-900">
              {expenseCurrency === 'VES'
                ? formatVES(previewCommissionCents)
                : formatUSD(previewCommissionCents)}
            </strong>
          </span>
          <span className="text-slate-700 font-semibold">
            Total débito:{' '}
            {expenseCurrency === 'VES'
              ? formatVES(previewTotalDebitCents)
              : formatUSD(previewTotalDebitCents)}
          </span>
        </div>

        <button
          type="submit"
          disabled={isYearClosed}
          className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Guardar Movimiento</span>
        </button>
      </form>

      {/* Lista general unificada en cascada (ingresos resaltados en formato oscuro/esmeralda) */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
          Movimientos del Período ({transactions.length})
        </h3>

        {transactions.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-xs text-slate-400">
            Aún no hay movimientos registrados en este mes.
          </div>
        ) : (
          transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const isExpanded = expandedTxId === tx.id;
            const txRate = Number(tx.rateAtTx) > 0 ? Number(tx.rateAtTx) : activeRate;
            const account = accounts.find((a) => a.id === tx.accountId);
            const blockObj = BLOCKS.find((b) => b.id === tx.blockId);
            const methodObj = PAYMENT_METHODS.find((m) => m.id === tx.paymentMethodId);

            const usdDisplayCents =
              tx.currency === 'USD'
                ? tx.amountCents
                : convertCents(tx.amountCents, 'VES', 'USD', txRate);
            const vesDisplayCents =
              tx.currency === 'VES'
                ? tx.amountCents
                : convertCents(tx.amountCents, 'USD', 'VES', txRate);

            return (
              <div
                key={tx.id}
                className={`rounded-2xl border overflow-hidden transition ${
                  isIncome
                    ? 'bg-slate-900 text-white border-emerald-700/70'
                    : 'bg-white text-slate-900 border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedTxId(isExpanded ? null : tx.id)}
                  className="w-full p-3.5 flex items-center justify-between text-left gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isIncome
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isIncome ? 'INGRESO' : blockObj?.shortName || 'BLOQUE'}
                      </span>
                      <span className="text-sm font-bold truncate">{tx.concept}</span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 ${
                        isIncome ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {account?.name || 'Cuenta'} • {tx.date} • Tasa {formatRate(txRate)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span
                        className={`block text-sm font-bold ${
                          isIncome ? 'text-emerald-300' : 'text-slate-900'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {tx.currency === 'USD'
                          ? formatUSD(tx.amountCents)
                          : formatVES(tx.amountCents)}
                      </span>
                      <span
                        className={`block text-[11px] ${
                          isIncome ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {tx.currency === 'USD'
                          ? formatVES(vesDisplayCents)
                          : formatUSD(usdDisplayCents)}
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 opacity-60" />
                    ) : (
                      <ChevronDown className="w-4 h-4 opacity-60" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div
                    className={`px-3.5 pb-3.5 pt-2 border-t space-y-2.5 text-xs ${
                      isIncome
                        ? 'border-slate-800 bg-slate-950/50'
                        : 'border-slate-100 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span>
                        Método: <strong>{methodObj?.label || 'Abono directo'}</strong>
                      </span>
                      <span>
                        Comisión:{' '}
                        <strong>
                          {tx.currency === 'VES'
                            ? formatVES(tx.commissionCents || 0)
                            : formatUSD(tx.commissionCents || 0)}
                        </strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] opacity-75 mb-0.5">Concepto</label>
                        <input
                          type="text"
                          disabled={isYearClosed}
                          value={tx.concept}
                          onChange={(e) =>
                            onUpdateTransaction(tx.id, { concept: e.target.value })
                          }
                          className={`w-full rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                            isIncome
                              ? 'bg-slate-800 border-slate-700 text-white'
                              : 'bg-white border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] opacity-75 mb-0.5">
                          Monto ({tx.currency})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          disabled={isYearClosed}
                          value={(tx.amountCents / 100).toString()}
                          onChange={(e) => {
                            const nextCents = toCents(e.target.value);
                            if (nextCents > 0) {
                              const nextComm =
                                tx.type === 'expense'
                                  ? calculateCommissionCents(nextCents, tx.paymentMethodId)
                                  : 0;
                              onUpdateTransaction(tx.id, {
                                amountCents: nextCents,
                                commissionCents: nextComm,
                              });
                            }
                          }}
                          className={`w-full rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                            isIncome
                              ? 'bg-slate-800 border-slate-700 text-white'
                              : 'bg-white border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isYearClosed}
                      onClick={() => onDeleteTransaction(tx.id)}
                      className="w-full py-1.5 rounded-lg bg-rose-600/15 hover:bg-rose-600/25 text-rose-500 font-bold text-xs flex items-center justify-center gap-1 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar y Conciliar Saldo</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
