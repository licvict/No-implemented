import React, { useState } from 'react';
import { TrendingUp, CheckCircle2, Plus } from 'lucide-react';
import { formatRate } from '../utils/mathEngine';

export default function RatesView({
  rates,
  activeRateId,
  onAddRate,
  onActivateRate,
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [rateValue, setRateValue] = useState('');
  const [source, setSource] = useState('BCV');

  const handleAddRate = (e) => {
    e.preventDefault();
    const parsed = parseFloat(String(rateValue).replace(',', '.'));
    if (!date || !Number.isFinite(parsed) || parsed <= 0) return;

    onAddRate({
      date,
      rate: parsed,
      source: source.trim() || 'BCV',
    });

    setRateValue('');
  };

  const sortedRates = [...rates].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4 pb-6">
      <form
        onSubmit={handleAddRate}
        className="rounded-2xl bg-slate-900 text-white p-4 space-y-3 border border-slate-800"
      >
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-bold text-emerald-300">Nueva Tasa BCV</h2>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Los movimientos ya registrados conservan su tasa de fecha y no cambian
          retroactivamente al agregar o activar una nueva tasa.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">Fecha</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 mb-1">Tasa (Bs. por $)</label>
            <input
              type="number"
              step="0.0001"
              min="0.0001"
              placeholder="Ej. 54.25"
              value={rateValue}
              onChange={(e) => setRateValue(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <input
          type="text"
          placeholder="Fuente o nota (ej. BCV Oficial)"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
        />

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Guardar y Activar Tasa</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
          Histórico por Fecha ({sortedRates.length})
        </h3>

        {sortedRates.map((item) => {
          const isActive = item.id === activeRateId;
          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-3.5 flex items-center justify-between ${
                isActive
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    Bs. {formatRate(item.rate)}
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Activa
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fecha: {item.date} • {item.source}
                </p>
              </div>

              {!isActive && (
                <button
                  type="button"
                  onClick={() => onActivateRate(item.id)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
                >
                  Activar
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
