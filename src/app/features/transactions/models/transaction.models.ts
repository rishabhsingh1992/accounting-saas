export type TransactionStatus = 'paid' | 'pending' | 'overdue' | 'draft';
export type TransactionType = 'income' | 'expense';
export type SortDir = 'asc' | 'desc';

export interface Transaction {
  id: string;
  date: Date;
  description: string;
  category: string;
  counterparty: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
}

export interface SortState {
  col: keyof Transaction | null;
  dir: SortDir;
}

export interface ColumnDef {
  key: keyof Transaction;
  label: string;
  visible: boolean;
  sortable: boolean;
}

export interface FilterState {
  search: string;
  status: TransactionStatus[];
  type: TransactionType | '';
  category: string;
  amountMin: number | null;
  amountMax: number | null;
  dateFrom: string;
  dateTo: string;
}

export const DEFAULT_FILTERS: FilterState = {
  search: '',
  status: [],
  type: '',
  category: '',
  amountMin: null,
  amountMax: null,
  dateFrom: '',
  dateTo: '',
};

export const TRANSACTION_CATEGORIES = [
  'Revenue', 'Services', 'Salaries', 'Marketing',
  'Software', 'Rent', 'Travel', 'Equipment', 'Utilities', 'Other',
];

export const ALL_COLUMNS: ColumnDef[] = [
  { key: 'date',        label: 'Date',        visible: true,  sortable: true  },
  { key: 'description', label: 'Description', visible: true,  sortable: true  },
  { key: 'category',    label: 'Category',    visible: true,  sortable: true  },
  { key: 'counterparty',label: 'Counterparty',visible: true,  sortable: true  },
  { key: 'type',        label: 'Type',        visible: false, sortable: true  },
  { key: 'amount',      label: 'Amount',      visible: true,  sortable: true  },
  { key: 'status',      label: 'Status',      visible: true,  sortable: true  },
];
