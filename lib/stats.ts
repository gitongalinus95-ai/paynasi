import { isSameDay, startOfMonth, startOfWeek } from './format';
import type { Mode, PaymentMethod, Transaction, Vendor } from './types';

export interface Stats {
  total: number;
  count: number;
  today: number;
  todayCount: number;
  week: number;
  weekCount: number;
  month: number;
  monthCount: number;
  verified: number;
  awaiting: number;
  rejected: number;
  recorded: number;
  byMethod: Record<PaymentMethod, { amount: number; count: number }>;
  last7: { label: string; amount: number; count: number }[];
}

export function txForVendor(transactions: Transaction[], vendor: Vendor, mode: Mode): Transaction[] {
  return transactions.filter((t) => t.vendorId === vendor.id && t.mode === mode);
}

export function computeStats(tx: Transaction[]): Stats {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const monthStart = startOfMonth(now);

  const stats: Stats = {
    total: 0,
    count: tx.length,
    today: 0,
    todayCount: 0,
    week: 0,
    weekCount: 0,
    month: 0,
    monthCount: 0,
    verified: 0,
    awaiting: 0,
    rejected: 0,
    recorded: 0,
    byMethod: {
      till: { amount: 0, count: 0 },
      paybill: { amount: 0, count: 0 },
      pochi: { amount: 0, count: 0 },
    },
    last7: [],
  };

  for (const t of tx) {
    const d = new Date(t.date);
    stats.total += t.amount;
    stats.byMethod[t.method].amount += t.amount;
    stats.byMethod[t.method].count += 1;
    if (t.status === 'verified') stats.verified += t.amount;
    if (t.status === 'awaiting') stats.awaiting += t.amount;
    if (t.status === 'rejected') stats.rejected += t.amount;
    if (t.status === 'recorded') stats.recorded += t.amount;
    if (isSameDay(d, now)) {
      stats.today += t.amount;
      stats.todayCount += 1;
    }
    if (d >= weekStart) {
      stats.week += t.amount;
      stats.weekCount += 1;
    }
    if (d >= monthStart) {
      stats.month += t.amount;
      stats.monthCount += 1;
    }
  }

  for (let i = 6; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const dayTx = tx.filter((t) => isSameDay(new Date(t.date), day));
    stats.last7.push({
      label: day.toLocaleDateString('en-KE', { weekday: 'short' }),
      amount: dayTx.reduce((s, t) => s + t.amount, 0),
      count: dayTx.length,
    });
  }

  return stats;
}

export function statusTotals(tx: Transaction[]) {
  return {
    verified: tx.filter((t) => t.status === 'verified').length,
    awaiting: tx.filter((t) => t.status === 'awaiting').length,
    recorded: tx.filter((t) => t.status === 'recorded').length,
    rejected: tx.filter((t) => t.status === 'rejected').length,
  };
}
