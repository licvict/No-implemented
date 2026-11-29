import React from 'react';
import { Home, PieChart, PlusCircle, Landmark, BarChart3 } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'budget', label: 'Presupuesto', icon: PieChart },
  { id: 'register', label: 'Registro', icon: PlusCircle },
  { id: 'cashflow', label: 'Bancos', icon: Landmark },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
];

export default function BottomNav({ currentView, onNavigate }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur border-t border-slate-800 text-slate-300">
      <div className="max-w-md mx-auto grid grid-cols-5 px-1 py-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = currentView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-medium transition ${
                active
                  ? 'text-emerald-400 bg-slate-800/90'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${active ? 'text-emerald-400' : ''}`} />
              <span className="truncate max-w-full">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
