export type DateRangePreset = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

export interface DateRange {
  start: Date;
  end: Date;
}

export interface KpiData {
  title: string;
  value: number;
  change: number;
  icon: string;
  color: 'primary' | 'success' | 'warning' | 'danger';
  prefix: string;
}

export interface MonthlyPL {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface ExpenseCategory {
  category: string;
  amount: number;
  color: string;
}

export type ActivityStatus = 'paid' | 'pending' | 'overdue' | 'draft';
export type ActivityType = 'invoice' | 'payment' | 'expense';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  amount: number;
  date: Date;
  status: ActivityStatus;
  counterparty: string;
}
