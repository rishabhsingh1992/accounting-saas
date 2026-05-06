import { Component, computed, inject, signal } from '@angular/core';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
  IonCheckbox, IonPopover, IonItem, IonLabel, IonModal, IonBadge,
  ActionSheetController, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  filterOutline, optionsOutline, trashOutline, downloadOutline,
  swapVerticalOutline, arrowUp, arrowDown, checkmarkCircleOutline,
  timeOutline, documentOutline, closeCircleOutline,
} from 'ionicons/icons';
import { TransactionService } from './services/transaction.service';
import { FilterStateService } from './services/filter-state.service';
import {
  ColumnDef, FilterState, SortState, Transaction,
} from './models/transaction.models';
import { FilterPanelComponent } from './components/filter-panel/filter-panel.component';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.page.html',
  styleUrls: ['./transactions.page.scss'],
  imports: [
    IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
    IonCheckbox, IonPopover, IonItem, IonLabel, IonModal, IonBadge,
    FilterPanelComponent,
  ],
})
export class TransactionsPage {
  private txnSvc    = inject(TransactionService);
  private filterSvc = inject(FilterStateService);
  private actionSheetCtrl = inject(ActionSheetController);
  private toastCtrl       = inject(ToastController);

  columns    = signal<ColumnDef[]>(this.filterSvc.loadColumns());
  filters    = signal<FilterState>(this.filterSvc.loadFilters());
  sortState  = signal<SortState>({ col: 'date', dir: 'desc' });
  selectedIds = signal<Set<string>>(new Set());
  filterOpen  = signal(false);

  visibleColumns = computed(() => this.columns().filter(c => c.visible));

  activeFilterCount = computed(() => {
    const f = this.filters();
    let count = 0;
    if (f.search)           count++;
    if (f.status.length)    count++;
    if (f.type)             count++;
    if (f.category)         count++;
    if (f.amountMin != null || f.amountMax != null) count++;
    if (f.dateFrom || f.dateTo) count++;
    return count;
  });

  filteredSorted = computed<Transaction[]>(() => {
    const f = this.filters();
    const { col, dir } = this.sortState();
    const search = f.search.toLowerCase();

    let rows = this.txnSvc.transactions().filter(t => {
      if (search && !t.description.toLowerCase().includes(search) &&
                   !t.counterparty.toLowerCase().includes(search)) return false;
      if (f.status.length && !f.status.includes(t.status))         return false;
      if (f.type && t.type !== f.type)                              return false;
      if (f.category && t.category !== f.category)                  return false;
      if (f.amountMin != null && t.amount < f.amountMin)            return false;
      if (f.amountMax != null && t.amount > f.amountMax)            return false;
      if (f.dateFrom && t.date < new Date(f.dateFrom))              return false;
      if (f.dateTo   && t.date > new Date(f.dateTo + 'T23:59:59')) return false;
      return true;
    });

    if (col) {
      rows = [...rows].sort((a, b) => {
        const av = a[col], bv = b[col];
        const cmp = av instanceof Date ? av.getTime() - (bv as Date).getTime()
                  : typeof av === 'number' ? (av as number) - (bv as number)
                  : String(av).localeCompare(String(bv));
        return dir === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  });

  totalCount = computed(() => this.txnSvc.transactions().length);

  allSelected = computed(() => {
    const rows = this.filteredSorted();
    return rows.length > 0 && rows.every(r => this.selectedIds().has(r.id));
  });

  someSelected = computed(() => this.selectedIds().size > 0 && !this.allSelected());
  selectionCount = computed(() => this.selectedIds().size);

  constructor() {
    addIcons({
      filterOutline, optionsOutline, trashOutline, downloadOutline,
      swapVerticalOutline, arrowUp, arrowDown, checkmarkCircleOutline,
      timeOutline, documentOutline, closeCircleOutline,
    });
  }

  // --- Sorting ---
  sort(col: keyof Transaction): void {
    this.sortState.update(s => {
      if (s.col !== col) return { col, dir: 'asc' };
      if (s.dir === 'asc') return { col, dir: 'desc' };
      return { col: null, dir: 'asc' };
    });
    this.selectedIds.set(new Set());
  }

  sortIcon(col: keyof Transaction): string {
    const s = this.sortState();
    if (s.col !== col) return 'swap-vertical-outline';
    return s.dir === 'asc' ? 'arrow-up' : 'arrow-down';
  }

  isSortActive(col: keyof Transaction): boolean {
    return this.sortState().col === col;
  }

  // --- Selection ---
  toggleAll(checked: boolean): void {
    this.selectedIds.set(checked ? new Set(this.filteredSorted().map(r => r.id)) : new Set());
  }

  toggleRow(id: string): void {
    this.selectedIds.update(s => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  isSelected(id: string): boolean {
    return this.selectedIds().has(id);
  }

  clearSelection(): void {
    this.selectedIds.set(new Set());
  }

  // --- Bulk Actions ---
  bulkDelete(): void {
    this.txnSvc.bulkDelete(this.selectedIds());
    this.clearSelection();
    this.showToast(`Deleted ${this.selectionCount()} transaction(s)`, 'danger');
  }

  bulkExport(): void {
    this.showToast(`Exported ${this.selectionCount()} transaction(s) to CSV`, 'success');
    this.clearSelection();
  }

  async bulkStatusChange(): Promise<void> {
    const count = this.selectionCount();
    const sheet = await this.actionSheetCtrl.create({
      header: `Change status for ${count} item(s)`,
      buttons: [
        { text: 'Mark as Paid',    icon: 'checkmark-circle-outline', handler: () => this.applyBulkStatus('paid')    },
        { text: 'Mark as Pending', icon: 'time-outline',             handler: () => this.applyBulkStatus('pending') },
        { text: 'Mark as Draft',   icon: 'document-outline',         handler: () => this.applyBulkStatus('draft')   },
        { text: 'Cancel', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  private applyBulkStatus(status: Transaction['status']): void {
    this.txnSvc.bulkSetStatus(this.selectedIds(), status);
    this.showToast(`Status updated to "${status}"`, 'success');
    this.clearSelection();
  }

  // --- Filters ---
  applyFilters(state: FilterState): void {
    this.filters.set(state);
    this.filterSvc.saveFilters(state);
    this.selectedIds.set(new Set());
  }

  // --- Column Visibility ---
  toggleColumn(key: keyof Transaction): void {
    const visible = this.columns().filter(c => c.visible);
    const toggling = this.columns().find(c => c.key === key);
    if (visible.length === 1 && toggling?.visible) return; // keep at least one column
    this.columns.update(cols => cols.map(c => c.key === key ? { ...c, visible: !c.visible } : c));
    this.filterSvc.saveColumns(this.columns());
  }

  // --- Cell Formatting ---
  formatDate(d: Date): string {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  formatAmount(amount: number, type: Transaction['type']): string {
    const abs = amount.toLocaleString('en-US', { minimumFractionDigits: 2 });
    return type === 'income' ? `+$${abs}` : `-$${abs}`;
  }

  // --- Toast ---
  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toastCtrl.create({ message, duration: 2500, position: 'bottom', color });
    await toast.present();
  }
}
