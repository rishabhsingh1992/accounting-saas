import { Injectable, signal } from '@angular/core';
import { Transaction, TransactionStatus } from '../models/transaction.models';

const MOCK: Transaction[] = [
  { id: 'T001', date: new Date('2024-05-15'), description: 'Q2 Consulting Invoice',      category: 'Services',   counterparty: 'Acme Corp',          amount: 15000, type: 'income',  status: 'paid'    },
  { id: 'T002', date: new Date('2024-05-14'), description: 'Monthly Cloud Hosting',      category: 'Software',   counterparty: 'AWS',                 amount: 1840,  type: 'expense', status: 'paid'    },
  { id: 'T003', date: new Date('2024-05-13'), description: 'Product License Renewal',    category: 'Software',   counterparty: 'Adobe',               amount: 599,   type: 'expense', status: 'paid'    },
  { id: 'T004', date: new Date('2024-05-12'), description: 'Office Rent — May',          category: 'Rent',       counterparty: 'City Properties Ltd', amount: 4500,  type: 'expense', status: 'paid'    },
  { id: 'T005', date: new Date('2024-05-10'), description: 'Web Development Project',    category: 'Revenue',    counterparty: 'Tech Solutions Ltd',  amount: 22000, type: 'income',  status: 'pending' },
  { id: 'T006', date: new Date('2024-05-08'), description: 'Team Salaries — May',        category: 'Salaries',   counterparty: 'Payroll',             amount: 38500, type: 'expense', status: 'paid'    },
  { id: 'T007', date: new Date('2024-05-07'), description: 'Digital Marketing Campaign', category: 'Marketing',  counterparty: 'Ad Agency Pro',       amount: 3200,  type: 'expense', status: 'pending' },
  { id: 'T008', date: new Date('2024-05-06'), description: 'Equipment Maintenance',      category: 'Equipment',  counterparty: 'TechFix Inc',         amount: 750,   type: 'expense', status: 'paid'    },
  { id: 'T009', date: new Date('2024-05-05'), description: 'Annual CRM License',         category: 'Software',   counterparty: 'Salesforce',          amount: 4800,  type: 'expense', status: 'overdue' },
  { id: 'T010', date: new Date('2024-05-03'), description: 'Design Services Invoice',    category: 'Services',   counterparty: 'Global Enterprises',  amount: 8500,  type: 'income',  status: 'paid'    },
  { id: 'T011', date: new Date('2024-05-01'), description: 'Business Travel — NYC',      category: 'Travel',     counterparty: 'Delta Airlines',      amount: 1250,  type: 'expense', status: 'paid'    },
  { id: 'T012', date: new Date('2024-04-30'), description: 'Q1 Audit Services',          category: 'Services',   counterparty: 'StartupX Inc',        amount: 5600,  type: 'income',  status: 'overdue' },
  { id: 'T013', date: new Date('2024-04-28'), description: 'Office Supplies',            category: 'Other',      counterparty: 'Office Depot',        amount: 430,   type: 'expense', status: 'paid'    },
  { id: 'T014', date: new Date('2024-04-25'), description: 'API Integration Project',    category: 'Revenue',    counterparty: 'FinTech Partners',    amount: 18000, type: 'income',  status: 'paid'    },
  { id: 'T015', date: new Date('2024-04-22'), description: 'Internet & Utilities',       category: 'Utilities',  counterparty: 'Comcast Business',    amount: 320,   type: 'expense', status: 'paid'    },
  { id: 'T016', date: new Date('2024-04-20'), description: 'Social Media Ads',           category: 'Marketing',  counterparty: 'Meta Ads',            amount: 1800,  type: 'expense', status: 'paid'    },
  { id: 'T017', date: new Date('2024-04-18'), description: 'Hardware Purchase',          category: 'Equipment',  counterparty: 'Dell Technologies',   amount: 6400,  type: 'expense', status: 'draft'   },
  { id: 'T018', date: new Date('2024-04-15'), description: 'Monthly Retainer — Apr',     category: 'Revenue',    counterparty: 'Retail Chain Co',     amount: 12000, type: 'income',  status: 'paid'    },
  { id: 'T019', date: new Date('2024-04-12'), description: 'Team Salaries — Apr',        category: 'Salaries',   counterparty: 'Payroll',             amount: 38500, type: 'expense', status: 'paid'    },
  { id: 'T020', date: new Date('2024-04-10'), description: 'Office Rent — Apr',          category: 'Rent',       counterparty: 'City Properties Ltd', amount: 4500,  type: 'expense', status: 'paid'    },
  { id: 'T021', date: new Date('2024-04-08'), description: 'Conference Sponsorship',     category: 'Marketing',  counterparty: 'DevConf 2024',        amount: 2500,  type: 'expense', status: 'paid'    },
  { id: 'T022', date: new Date('2024-04-05'), description: 'Data Migration Contract',    category: 'Revenue',    counterparty: 'BankCorp Ltd',        amount: 31000, type: 'income',  status: 'paid'    },
  { id: 'T023', date: new Date('2024-04-03'), description: 'Accounting Software',        category: 'Software',   counterparty: 'QuickBooks',          amount: 290,   type: 'expense', status: 'draft'   },
  { id: 'T024', date: new Date('2024-04-01'), description: 'Client Lunch — Q2 Kickoff', category: 'Travel',     counterparty: 'The Capital Grille',  amount: 380,   type: 'expense', status: 'paid'    },
  { id: 'T025', date: new Date('2024-03-29'), description: 'Mobile App Development',     category: 'Revenue',    counterparty: 'MedTech Inc',         amount: 45000, type: 'income',  status: 'pending' },
];

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private _transactions = signal<Transaction[]>(MOCK);
  readonly transactions = this._transactions.asReadonly();

  bulkDelete(ids: Set<string>): void {
    this._transactions.update(list => list.filter(t => !ids.has(t.id)));
  }

  bulkSetStatus(ids: Set<string>, status: TransactionStatus): void {
    this._transactions.update(list =>
      list.map(t => ids.has(t.id) ? { ...t, status } : t)
    );
  }
}
