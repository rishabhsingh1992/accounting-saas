import { Injectable } from '@angular/core';
import {
  ActivityItem,
  DateRangePreset,
  ExpenseCategory,
  KpiData,
  MonthlyPL,
} from '../models/dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  getKpis(_preset: DateRangePreset = 'month'): KpiData[] {
    return [
      { title: 'Total Revenue', value: 125400, change: 12.5, icon: 'cash-outline', color: 'primary', prefix: '$' },
      { title: 'Total Expenses', value: 87200, change: 3.2, icon: 'receipt-outline', color: 'warning', prefix: '$' },
      { title: 'Net Profit', value: 38200, change: 28.1, icon: 'trending-up-outline', color: 'success', prefix: '$' },
      { title: 'Outstanding', value: 21500, change: -5.3, icon: 'time-outline', color: 'danger', prefix: '$' },
    ];
  }

  getMonthlyPL(_preset: DateRangePreset = 'month'): MonthlyPL[] {
    return [
      { month: 'Jun', revenue: 98000, expenses: 72000, profit: 26000 },
      { month: 'Jul', revenue: 105000, expenses: 76000, profit: 29000 },
      { month: 'Aug', revenue: 112000, expenses: 78000, profit: 34000 },
      { month: 'Sep', revenue: 108000, expenses: 80000, profit: 28000 },
      { month: 'Oct', revenue: 115000, expenses: 82000, profit: 33000 },
      { month: 'Nov', revenue: 122000, expenses: 85000, profit: 37000 },
      { month: 'Dec', revenue: 140000, expenses: 90000, profit: 50000 },
      { month: 'Jan', revenue: 118000, expenses: 83000, profit: 35000 },
      { month: 'Feb', revenue: 110000, expenses: 79000, profit: 31000 },
      { month: 'Mar', revenue: 119000, expenses: 84000, profit: 35000 },
      { month: 'Apr', revenue: 130000, expenses: 87000, profit: 43000 },
      { month: 'May', revenue: 125400, expenses: 87200, profit: 38200 },
    ];
  }

  getExpenseCategories(_preset: DateRangePreset = 'month'): ExpenseCategory[] {
    return [
      { category: 'Salaries', amount: 39240, color: '#3880ff' },
      { category: 'Rent', amount: 13080, color: '#2dd36f' },
      { category: 'Marketing', amount: 10464, color: '#ffc409' },
      { category: 'Software', amount: 8720, color: '#eb445a' },
      { category: 'Travel', amount: 6976, color: '#5260ff' },
      { category: 'Other', amount: 8720, color: '#92949c' },
    ];
  }

  getRecentActivity(): ActivityItem[] {
    return [
      {
        id: 'INV-001', type: 'invoice', title: 'Invoice #INV-2024-047',
        amount: 15000, date: new Date('2024-05-15'), status: 'paid', counterparty: 'Acme Corp',
      },
      {
        id: 'PAY-001', type: 'payment', title: 'Payment Received',
        amount: 8500, date: new Date('2024-05-14'), status: 'paid', counterparty: 'Tech Solutions Ltd',
      },
      {
        id: 'INV-002', type: 'invoice', title: 'Invoice #INV-2024-048',
        amount: 22000, date: new Date('2024-05-13'), status: 'pending', counterparty: 'Global Enterprises',
      },
      {
        id: 'EXP-001', type: 'expense', title: 'Cloud Infrastructure',
        amount: -1840, date: new Date('2024-05-12'), status: 'paid', counterparty: 'AWS',
      },
      {
        id: 'INV-003', type: 'invoice', title: 'Invoice #INV-2024-039',
        amount: 5600, date: new Date('2024-05-10'), status: 'overdue', counterparty: 'StartupX Inc',
      },
    ];
  }
}
