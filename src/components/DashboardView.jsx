import React from 'react';
import { Wallet, ShieldCheck, PiggyBank, CreditCard, ArrowRight } from 'lucide-react';
import { BLOCKS } from '../types/finance';
import {
  formatUSD,
  formatVES,
  usdCentsToVesCents,
} from '../utils/mathEngine';

export default function DashboardView({
  metrics,
  yearProgress,
  totalBanksUsdCents,
  activeRate,
  onNavigate,
}) {
  const fixedRemaining = Math.max(0, metrics.blocks.fixed.remainingCapUsdCents);
  const debtsRemaining = Math.max(0, metrics.blocks.debts.remainingCapUsdCents);
  const availableToSpendUsdCents = Math.max(
    0,
    totalBanksUsdCents - fixedRemaining - debtsRemaining
  );

  const debtPct =
    yearProgress.debtTargetUsdCents > 0
      ? Math.min(
          100,
          Math.round((yearProgress.debtPaidUsdCents / yearProgress.debtTargetUsdCents) * 100)
        )
      : 0;

  const savingsPct =
    yearProgress.savingsTargetUsdCents > 0
      ? Math.min(
          100,
          Math.round(
            (yearProgress.savingsSavedUsdCents / yearProgress.savingsTargetUsdCents) * 100
          )
        )
      : 0;

  return (
    <div className="space-y-4 pb-6">
      {/* Dinero disponible real para gastar */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 border border-slate-700">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
          <Wallet className="w-4 h-4" />
          <span>Disponible Real para Gastar</span>
        </div>
        <p className="text-2xl font-bold mt-1">{formatUSD(availableToSpendUsdCents)}</p>
        <p className="text-xs text-slate-300 mt-0.5">
          Equivalente: {formatVES(usdCentsToVesCents(availableToSpendUsdCents, activeRate))}
        </p>
        <p className="text-[11px] text-slate-400 mt-2">
          Saldos bancarios ({formatUSD(totalBanksUsdCents)}) menos compromisos fijos y
          deudas pendientes del período.
        </p>
      </div>

      {/* Semáforo de estructura por bloque */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-slate-700" />
          <h2 className="text-sm font-bold text-slate-900">
            Estructura: Tope Asignado vs. Ejecutado
          </h2>
        </div>

        <div className="space-y-3">
          {BLOCKS.map((block) => {
            const b = metrics.blocks[block.id];
            const ratio =
              b.allocatedCapUsdCents > 0
                ? Math.min(100, Math.round((b.executedUsdCents / b.allocatedCapUsdCents) * 100))
                : 0;

            return (
              <div key={block.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    {block.name} ({b.weightPercent.toFixed(1)}%)
                  </span>
                  <span
                    className={`font-semibold ${
                      b.isOverCap ? 'text-rose-600' : 'text-slate-600'
                    }`}
                  >
                    {formatUSD(b.executedUsdCents)} / {formatUSD(b.allocatedCapUsdCents)}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      b.isOverCap ? 'bg-rose-600' : block.badgeBg
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Avance de deudas saldadas y ahorro acumulado */}
      <div className="grid grid-cols-1 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-bold text-slate-900">Avance de Deudas Saldadas</h3>
            </div>
            <span className="text-xs font-bold text-rose-700">{debtPct}%</span>
          </div>
          <p className="text-xs text-slate-600">
            Saldado: <strong>{formatUSD(yearProgress.debtPaidUsdCents)}</strong> de{' '}
            <strong>{formatUSD(yearProgress.debtTargetUsdCents)}</strong>
          </p>
          <div className="w-full h-2.5 rounded-full bg-rose-50 overflow-hidden">
            <div
              className="h-full rounded-full bg-rose-600 transition-all"
              style={{ width: `${debtPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PiggyBank className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Ahorro Acumulado Anual</h3>
            </div>
            <span className="text-xs font-bold text-emerald-700">{savingsPct}%</span>
          </div>
          <p className="text-xs text-slate-600">
            Acumulado: <strong>{formatUSD(yearProgress.savingsSavedUsdCents)}</strong> de{' '}
            <strong>{formatUSD(yearProgress.savingsTargetUsdCents)}</strong>
          </p>
          <div className="w-full h-2.5 rounded-full bg-emerald-50 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${savingsPct}%` }}
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('register')}
        className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
      >
        <span>Registrar Nuevo Movimiento</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
