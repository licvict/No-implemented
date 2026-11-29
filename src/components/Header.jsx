import React from 'react';
import { Calendar, TrendingUp, Lock } from 'lucide-react';
import { MONTHS } from '../types/finance';
import { formatRate } from '../utils/mathEngine';

export default function Header({
  currentView,
  selectedYear,
  selectedMonth,
  availableYears,
  activeRate,
  isYearClosed,
  onSelectYear,
  onSelectMonth,
  onNavigate,
}) {
  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800">
      <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-left group"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 font-bold text-sm">
            VE
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight">Finanzas 4 Bloques</span>
              {isYearClosed && (
                <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Lock className="w-2.5 h-2.5" /> Cerrado
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 capitalize">
              {currentView === 'home' ? 'Inicio' : currentView}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <select
              aria-label="Seleccionar año"
              value={selectedYear}
              onChange={(e) => onSelectYear(Number(e.target.value))}
              className="bg-transparent text-xs font-semibold text-white focus:outline-none"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr} className="bg-slate-900 text-white">
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('rates')}
            className="flex items-center gap-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 rounded-lg px-2.5 py-1 text-xs font-semibold transition"
            title="Gestionar Tasas BCV"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Bs. {formatRate(activeRate)}</span>
          </button>
        </div>
      </div>

      {/* Cinta de meses Enero - Diciembre */}
      <div className="px-3 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {MONTHS.map((label, index) => {
          const active = index === selectedMonth;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectMonth(index)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition ${
                active
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
