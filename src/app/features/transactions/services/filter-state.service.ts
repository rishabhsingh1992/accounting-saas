import { Injectable } from '@angular/core';
import { ALL_COLUMNS, ColumnDef, DEFAULT_FILTERS, FilterState } from '../models/transaction.models';

const FILTER_KEY = 'txn_filters_v1';
const COLUMN_KEY = 'txn_columns_v1';

@Injectable({ providedIn: 'root' })
export class FilterStateService {
  loadFilters(): FilterState {
    try {
      const raw = localStorage.getItem(FILTER_KEY);
      return raw ? { ...DEFAULT_FILTERS, ...JSON.parse(raw) } : { ...DEFAULT_FILTERS };
    } catch {
      return { ...DEFAULT_FILTERS };
    }
  }

  saveFilters(state: FilterState): void {
    localStorage.setItem(FILTER_KEY, JSON.stringify(state));
  }

  loadColumns(): ColumnDef[] {
    try {
      const raw = localStorage.getItem(COLUMN_KEY);
      if (!raw) return [...ALL_COLUMNS];
      const prefs: Record<string, boolean> = JSON.parse(raw);
      return ALL_COLUMNS.map(c => ({ ...c, visible: prefs[c.key] ?? c.visible }));
    } catch {
      return [...ALL_COLUMNS];
    }
  }

  saveColumns(cols: ColumnDef[]): void {
    const prefs: Record<string, boolean> = {};
    cols.forEach(c => (prefs[c.key] = c.visible));
    localStorage.setItem(COLUMN_KEY, JSON.stringify(prefs));
  }

  clearFilters(): void {
    localStorage.removeItem(FILTER_KEY);
  }
}
