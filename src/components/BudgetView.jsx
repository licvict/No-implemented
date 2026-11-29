import React, { useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from 'lucide-react';
import { BLOCKS, FREQUENCIES } from '../types/finance';
import {
  toCents,
  formatUSD,
  formatVES,
  usdCentsToVesCents,
  getPeriodicBudgetUsdCents,
} from '../utils/mathEngine';

export default function BudgetView({
  monthData,
  metrics,
  activeRate,
  isYearClosed,
  onChangeFrequency,
  onAddBudgetItem,
  onUpdateBudgetItem,
  onDeleteBudgetItem,
  onNavigate,
}) {
  const [selectedBlockId, setSelectedBlockId] = useState('fixed');
  const [expandedBlockId, setExpandedBlockId] = useState('fixed');
  const [concept, setConcept] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [periodsInput, setPeriodsInput] = useState('12');

  const showsPeriods = selectedBlockId === 'debts' || selectedBlockId === 'savings';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isYearClosed) return;
    const cents = toCents(amountInput);
    if (!concept.trim() || cents <= 0) return;

    onAddBudgetItem(selectedBlockId, {
      concept: concept.trim(),
      amountCents: cents,
      currency,
      periods: showsPeriods ? Math.max(1, parseInt(periodsInput, 10) || 1) : 1,
    });

    setConcept('');
    setAmountInput('');
    setExpandedBlockId(selectedBlockId);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Selector de periodicidad */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-700">Periodicidad del Presupuesto</span>
          <span className="text-[11px] text-slate-500">
            Total: {formatUSD(metrics.totalBudgetUsdCents)}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
          {FREQUENCIES.map((freq) => {
            const active = monthData.frequency === freq.id;
            return (
              <button
                key={freq.id}
                type="button"
                disabled={isYearClosed}
                onClick={() => onChangeFrequency(freq.id)}
                className={`py-1.5 rounded-lg text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {freq.label} ({freq.periodsPerYear}x)
              </button>
            );
          })}
        </div>
      </div>

      {/* Alerta de presupuesto excediendo al ingreso */}
      {metrics.budgetExceedsIncome && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5 text-rose-900">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <p className="text-xs leading-snug">
            <strong>Alerta de presupuesto:</strong> Tu presupuesto ({formatUSD(metrics.totalBudgetUsdCents)})
            excede el ingreso registrado ({formatUSD(metrics.totalIncomeUsdCents)}).
          </p>
        </div>
      )}

      {/* Bandeja de carga con llenado en cascada */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-slate-900 text-white p-4 space-y-3 border border-slate-800"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Cargar Ítem Presupuestario</h2>
          <select
            value={selectedBlockId}
            onChange={(e) => {
              const nextBlock = e.target.value;
              setSelectedBlockId(nextBlock);
              setExpandedBlockId(nextBlock);
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold text-emerald-300 focus:outline-none"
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
          placeholder={
            showsPeriods
              ? 'Ej. Préstamo vehículo o Meta viaje'
              : 'Ej. Electricidad, Internet o Comida'
          }
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
          className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
        />

        <div className={`grid ${showsPeriods ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder={showsPeriods ? 'Monto total' : 'Monto'}
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
          />

          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-xl bg-slate-800 border border-slate-700 px-2.5 py-2 text-sm font-semibold text-white focus:outline-none"
          >
            <option value="USD">$ USD</option>
            <option value="VES">Bs.</option>
          </select>

          {showsPeriods && (
            <input
              type="number"
              min="1"
              max="240"
              placeholder="Períodos"
              value={periodsInput}
              onChange={(e) => setPeriodsInput(e.target.value)}
              className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={isYearClosed}
          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar al Bloque</span>
        </button>
      </form>

      {/* 4 Bloques con ponderación porcentual automática y edición directa */}
      <div className="space-y-3">
        {BLOCKS.map((block) => {
          const bMetric = metrics.blocks[block.id];
          const items = monthData.budgetItems[block.id] || [];
          const isOpen = expandedBlockId === block.id;
          const isProrated = block.id === 'debts' || block.id === 'savings';

          return (
            <div
              key={block.id}
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setExpandedBlockId(isOpen ? null : block.id)}
                className="w-full p-3.5 flex items-center justify-between text-left hover:bg-slate-50/70 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${block.accent}`}>{block.name}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                      {bMetric.weightPercent.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Período: <strong>{formatUSD(bMetric.budgetUsdCents)}</strong> (
                    {formatVES(usdCentsToVesCents(bMetric.budgetUsdCents, activeRate))})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400 uppercase">Tope Ingreso</span>
                    <span className="text-xs font-bold text-slate-800">
                      {formatUSD(bMetric.allocatedCapUsdCents)}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 space-y-2.5">
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-400 py-2 text-center">
                      Sin ítems registrados en este bloque.
                    </p>
                  ) : (
                    items.map((item) => {
                      const periodicUsdCents = getPeriodicBudgetUsdCents(
                        { ...item, blockId: block.id },
                        monthData.frequency,
                        activeRate
                      );

                      return (
                        <div
                          key={item.id}
                          className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={item.concept}
                              disabled={isYearClosed}
                              onChange={(e) =>
                                onUpdateBudgetItem(block.id, item.id, {
                                  concept: e.target.value,
                                })
                              }
                              className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800"
                            />
                            <button
                              type="button"
                              disabled={isYearClosed}
                              onClick={() => onDeleteBudgetItem(block.id, item.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              aria-label="Eliminar ítem"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className={`grid ${isProrated ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
                            <div>
                              <label className="text-[10px] text-slate-500 block">
                                {isProrated ? 'Monto Total' : 'Monto'}
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                disabled={isYearClosed}
                                value={(item.amountCents / 100).toString()}
                                onChange={(e) => {
                                  const nextCents = toCents(e.target.value);
                                  if (nextCents > 0) {
                                    onUpdateBudgetItem(block.id, item.id, {
                                      amountCents: nextCents,
                                    });
                                  }
                                }}
                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-800"
                              />
                            </div>

                            <div>
                              <label className="text-[10px] text-slate-500 block">Moneda</label>
                              <select
                                disabled={isYearClosed}
                                value={item.currency}
                                onChange={(e) =>
                                  onUpdateBudgetItem(block.id, item.id, {
                                    currency: e.target.value,
                                  })
                                }
                                className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-800"
                              >
                                <option value="USD">$ USD</option>
                                <option value="VES">Bs.</option>
                              </select>
                            </div>

                            {isProrated && (
                              <div>
                                <label className="text-[10px] text-slate-500 block">
                                  Plazo/Cuotas
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  max="240"
                                  disabled={isYearClosed}
                                  value={item.periods || 1}
                                  onChange={(e) =>
                                    onUpdateBudgetItem(block.id, item.id, {
                                      periods: Math.max(1, parseInt(e.target.value, 10) || 1),
                                    })
                                  }
                                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-800"
                                />
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-600 pt-0.5">
                            <span>
                              Aporte del período:{' '}
                              <strong className="text-slate-900">
                                {formatUSD(periodicUsdCents)}
                              </strong>
                            </span>
                            <span>
                              {formatVES(usdCentsToVesCents(periodicUsdCents, activeRate))}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Navegación rápida */}
      <button
        type="button"
        onClick={() => onNavigate('register')}
        className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
      >
        <span>Ir a Registro de Movimientos</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
