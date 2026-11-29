export const BLOCKS = [
  {
    id: 'fixed',
    name: 'Gastos Fijos',
    shortName: 'Fijos',
    description: 'Techo fijo mensual o periódico',
    accent: 'text-sky-700',
    bgSoft: 'bg-sky-50',
    borderSoft: 'border-sky-200',
    badgeBg: 'bg-sky-600',
  },
  {
    id: 'variable',
    name: 'Gastos Variables',
    shortName: 'Variables',
    description: 'Gastos cotidianos y control hormiga',
    accent: 'text-amber-700',
    bgSoft: 'bg-amber-50',
    borderSoft: 'border-amber-200',
    badgeBg: 'bg-amber-600',
  },
  {
    id: 'debts',
    name: 'Deudas',
    shortName: 'Deudas',
    description: 'Prorrateo según plazo y cuotas',
    accent: 'text-rose-700',
    bgSoft: 'bg-rose-50',
    borderSoft: 'border-rose-200',
    badgeBg: 'bg-rose-600',
  },
  {
    id: 'savings',
    name: 'Metas de Ahorro',
    shortName: 'Ahorros',
    description: 'Aporte periódico hacia meta total',
    accent: 'text-emerald-700',
    bgSoft: 'bg-emerald-50',
    borderSoft: 'border-emerald-200',
    badgeBg: 'bg-emerald-600',
  },
];

export const FREQUENCIES = [
  { id: 'weekly', label: 'Semanal', periodsPerYear: 52 },
  { id: 'biweekly', label: 'Quincenal', periodsPerYear: 26 },
  { id: 'monthly', label: 'Mensual', periodsPerYear: 12 },
];

export const MONTHS = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

export const PAYMENT_METHODS = [
  { id: 'pago_movil', label: 'Pago Móvil', commissionRate: 0.003 },
  { id: 'transfer_other', label: 'Transferencia Interbancaria', commissionRate: 0.003 },
  { id: 'transfer_same', label: 'Transferencia Mismo Banco', commissionRate: 0 },
  { id: 'pos', label: 'Punto de Venta', commissionRate: 0 },
  { id: 'cash_usd', label: 'Efectivo / Zelle', commissionRate: 0 },
  { id: 'cash_ves', label: 'Efectivo Bs.', commissionRate: 0 },
];

export const INITIAL_ACCOUNTS = [
  {
    id: 'acc-bdv',
    name: 'Banco de Venezuela',
    code: '0102',
    currency: 'VES',
    balanceCents: 1850000, // Bs. 18.500,00
  },
  {
    id: 'acc-banesco',
    name: 'Banesco',
    code: '0134',
    currency: 'VES',
    balanceCents: 1240000, // Bs. 12.400,00
  },
  {
    id: 'acc-zelle',
    name: 'Zelle / Efectivo USD',
    code: 'USD',
    currency: 'USD',
    balanceCents: 45000, // $450,00
  },
];

export function createEmptyMonthData(frequency = 'monthly') {
  return {
    frequency,
    budgetItems: {
      fixed: [
        { id: 'b-fix-1', concept: 'Alquiler / Condominio', amountCents: 20000, currency: 'USD', periods: 1 },
      ],
      variable: [
        { id: 'b-var-1', concept: 'Mercado y gastos diarios', amountCents: 5000, currency: 'USD', periods: 1 },
      ],
      debts: [
        { id: 'b-deb-1', concept: 'Crédito personal / Cuotas', amountCents: 120000, currency: 'USD', periods: 12 },
      ],
      savings: [
        { id: 'b-sav-1', concept: 'Fondo de emergencia', amountCents: 60000, currency: 'USD', periods: 12 },
      ],
    },
    transactions: [],
  };
}

export function createYearData(year, frequency = 'monthly', baseBudgetItems = null) {
  const months = {};
  for (let m = 0; m < 12; m++) {
    const empty = createEmptyMonthData(frequency);
    if (baseBudgetItems) {
      empty.budgetItems = JSON.parse(JSON.stringify(baseBudgetItems));
    }
    months[m] = empty;
  }
  return {
    year,
    closed: false,
    closedAt: null,
    summary: null,
    months,
  };
}

export function createInitialState() {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const isoDate = today.toISOString().slice(0, 10);

  return {
    currentView: 'home',
    selectedYear: currentYear,
    selectedMonth: currentMonth,
    activeRateId: 'rate-initial',
    rates: [
      {
        id: 'rate-initial',
        date: isoDate,
        rate: 52.5,
        source: 'BCV Referencial',
      },
    ],
    accounts: INITIAL_ACCOUNTS,
    years: {
      [currentYear]: createYearData(currentYear, 'monthly'),
    },
  };
}
