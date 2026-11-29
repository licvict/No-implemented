import React, { useState } from 'react';
import { Landmark, Plus, ArrowRight } from 'lucide-react';
import {
  toCents,
  formatUSD,
  formatVES,
  formatRate,
  convertCents,
} from '../utils/mathEngine';

export default function CashFlowView({
  accounts,
  activeRate,
  totalBanksUsdCents,
  onAddAccount,
  onNavigate,
}) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [currency, setCurrency] = useState('VES');
  const [initialBalance, setInitialBalance] = useState('');

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const balanceCents = toCents(initialBalance);
    onAddAccount({
      name: name.trim(),
      code: (code.trim() || (currency === 'USD' ? 'USD' : 'BANCO')).toUpperCase(),
      currency,
      balanceCents,
    });
    setName('');
    setCode('');
    setInitialBalance('');
  };

  const totalBanksVesCents = convertCents(totalBanksUsdCents, 'USD', 'VES', activeRate);

  return (
    <div className="space-y-4 pb-6">
      {/* Resumen consolidado de liquidez */}
      <div className="rounded-2xl bg-slate-900 text-white p-4 border border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400">
              Liquidez Consolidada
            </span>
            <h2 className="text-xl font-bold text-emerald-300 mt-0.5">
              {formatUSD(totalBanksUsdCents)}
            </h2>
            <p className="text-xs text-slate-300">{formatVES(totalBanksVesCents)}</p>
          </div>
          <div className="text-right text-xs text-slate-400">
            <span>Tasa Activa</span>
            <strong className="block text-white">Bs. {formatRate(activeRate)}</strong>
          </div>
        </div>
      </div>

      {/* Tarjetas por banco o monedero */}
      <div className="space-y-2.5">
        {accounts.map((acc) => {
          const nativeFormatted =
            acc.currency === 'USD'
              ? formatUSD(acc.balanceCents)
              : formatVES(acc.balanceCents);
          const convertedCents =
            acc.currency === 'USD'
              ? convertCents(acc.balanceCents, 'USD', 'VES', activeRate)
              : convertCents(acc.balanceCents, 'VES', 'USD', activeRate);
          const convertedFormatted =
            acc.currency === 'USD'
              ? formatVES(convertedCents)
              : formatUSD(convertedCents);

          return (
            <div
              key={acc.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center border border-slate-200">
                  {acc.code}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{acc.name}</p>
                  <p className="text-xs text-slate-500">Moneda nativa: {acc.currency}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">{nativeFormatted}</p>
                <p className="text-xs text-emerald-700 font-medium">≈ {convertedFormatted}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Agregar nuevo banco o monedero */}
      <form
        onSubmit={handleAddAccount}
        className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Landmark className="w-4 h-4 text-slate-700" />
          <h3 className="text-sm font-bold text-slate-900">Agregar Banco / Monedero</h3>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Nombre (ej. Mercantil)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="col-span-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            placeholder="Cód. (0105)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900"
          >
            <option value="VES">Bolívares (Bs.)</option>
            <option value="USD">Dólares ($ USD)</option>
          </select>

          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Saldo inicial"
            value={initialBalance}
            onChange={(e) => setInitialBalance(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Crear Cuenta</span>
        </button>
      </form>

      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
      >
        <span>Ver Dashboard Ejecutivo</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
