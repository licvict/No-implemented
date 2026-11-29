import React, { useState } from 'react';
import {
  PieChart,
  PlusCircle,
  Landmark,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Archive,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import { MONTHS } from '../types/finance';
import {
  formatUSD,
  formatVES,
  formatRate,
  usdCentsToVesCents,
} from '../utils/mathEngine';

export default function HomeView({
  selectedYear,
  selectedMonth,
  activeRate,
  metrics,
  yearData,
  totalBanksUsdCents,
  onNavigate,
  onCloseYear,
}) {
  const [copyBudgetOnClose, setCopyBudgetOnClose] = useState(true);
  const [confirmClose, setConfirmClose] = useState(false);

  const monthName = MONTHS[selectedMonth] || '';
  const incomeVesCents = usdCentsToVesCents(metrics.totalIncomeUsdCents, activeRate);
  const budgetVesCents = usdCentsToVesCents(metrics.totalBudgetUsdCents, activeRate);

  const handleCloseConfirm = () => {
    onCloseYear(selectedYear, copyBudgetOnClose);
    setConfirmClose(false);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Tarjeta principal de período y tasa */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-4 border border-slate-700/70 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
              Período Activo • {monthName} {selectedYear}
            </p>
            <h1 className="text-xl font-bold mt-0.5">
              Ingreso: {formatUSD(metrics.totalIncomeUsdCents)}
            </h1>
            <p className="text-xs text-slate-300">
              Equivalente: {formatVES(incomeVesCents)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('rates')}
            className="text-right bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl px-3 py-2 transition"
          >
            <span className="block text-[10px] uppercase text-slate-300">Tasa BCV</span>
            <span className="text-sm font-bold text-emerald-300">
              Bs. {formatRate(activeRate)}
            </span>
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-slate-400 block">Presupuesto Total</span>
            <span className="font-semibold text-white">
              {formatUSD(metrics.totalBudgetUsdCents)} ({formatVES(budgetVesCents)})
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Saldos en Bancos</span>
            <span className="font-semibold text-emerald-300">
              {formatUSD(totalBanksUsdCents)}
            </span>
          </div>
        </div>
      </div>

      {/* Alerta cuando el presupuesto excede el ingreso */}
      {metrics.budgetExceedsIncome && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-rose-900">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-rose-800">
              El presupuesto supera el ingreso del período
            </p>
            <p className="mt-0.5">
              Tienes presupuestado {formatUSD(metrics.totalBudgetUsdCents)} frente a un
              ingreso de {formatUSD(metrics.totalIncomeUsdCents)}. Revisa tus bloques o
              plazos en Presupuesto para mantener el equilibrio.
            </p>
          </div>
        </div>
      )}

      {/* Accesos rápidos a secciones principales */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('budget')}
          className="rounded-2xl bg-white border border-slate-200 p-4 text-left hover:border-sky-300 transition shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-2.5">
            <PieChart className="w-5 h-5" />
          </div>
          <p className="font-bold text-sm text-slate-900">Presupuesto</p>
          <p className="text-xs text-slate-500 mt-0.5">
            4 bloques, % automático y prorrateo
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('register')}
          className="rounded-2xl bg-white border border-slate-200 p-4 text-left hover:border-emerald-300 transition shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2.5">
            <PlusCircle className="w-5 h-5" />
          </div>
          <p className="font-bold text-sm text-slate-900">Registro</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Ingresos, gastos y comisiones VE
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('cashflow')}
          className="rounded-2xl bg-white border border-slate-200 p-4 text-left hover:border-indigo-300 transition shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-2.5">
            <Landmark className="w-5 h-5" />
          </div>
          <p className="font-bold text-sm text-slate-900">Flujo de Caja</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Bancos en Bs. y $ con equivalencia
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="rounded-2xl bg-white border border-slate-200 p-4 text-left hover:border-amber-300 transition shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-2.5">
            <BarChart3 className="w-5 h-5" />
          </div>
          <p className="font-bold text-sm text-slate-900">Dashboard</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Disponible, deudas y ahorro acumulado
          </p>
        </button>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('rates')}
        className="w-full rounded-2xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Registro Histórico Tasas BCV</p>
            <p className="text-xs text-slate-500">
              Agregar tasas por fecha o activar tasa vigente
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-emerald-700">
          Bs. {formatRate(activeRate)}
        </span>
      </button>

      {/* Cierre Anual y Resumen Histórico */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Archive className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900">Cierre Anual {selectedYear}</h2>
          </div>
          {yearData?.closed && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Consolidado
            </span>
          )}
        </div>

        {yearData?.closed && yearData.summary ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1.5">
            <p className="font-bold text-slate-800">
              Resumen Histórico Consolidado ({selectedYear})
            </p>
            <p className="text-slate-600">
              Ingresos totales del año:{' '}
              <strong className="text-slate-900">
                {formatUSD(yearData.summary.totalIncomeUsdCents)}
              </strong>
            </p>
            <p className="text-slate-600">
              Ejecutado total del año:{' '}
              <strong className="text-slate-900">
                {formatUSD(yearData.summary.totalExecutedUsdCents)}
              </strong>
            </p>
            <p className="text-[11px] text-slate-500">
              Cerrado el {new Date(yearData.closedAt).toLocaleDateString('es-VE')}. Los
              saldos reales en bancos se conservaron para el nuevo año.
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-600 leading-relaxed">
              Al cerrar el año se guarda un resumen histórico en modo consulta y se abre el
              año {selectedYear + 1} desde cero conservando los saldos bancarios reales.
            </p>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={copyBudgetOnClose}
                onChange={(e) => setCopyBudgetOnClose(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copiar estructura presupuestaria al año {selectedYear + 1}</span>
            </label>

            {!confirmClose ? (
              <button
                type="button"
                onClick={() => setConfirmClose(true)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                Cerrar Año {selectedYear} e Iniciar {selectedYear + 1}
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCloseConfirm}
                  className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                >
                  Confirmar Cierre
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClose(false)}
                  className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancelar
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
