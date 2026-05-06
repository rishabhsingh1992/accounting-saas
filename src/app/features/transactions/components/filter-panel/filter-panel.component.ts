import { Component, effect, inject, input, output, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
  IonItem, IonLabel, IonInput, IonSelect, IonSelectOption,
  IonCheckbox, IonRadioGroup, IonRadio, IonIcon, IonFooter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, refreshOutline } from 'ionicons/icons';
import {
  DEFAULT_FILTERS, FilterState, TRANSACTION_CATEGORIES, TransactionStatus,
} from '../../models/transaction.models';
import { FilterStateService } from '../../services/filter-state.service';

const STATUSES: TransactionStatus[] = ['paid', 'pending', 'overdue', 'draft'];

@Component({
  selector: 'app-filter-panel',
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss'],
  imports: [
    TitleCasePipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
    IonItem, IonLabel, IonInput, IonSelect, IonSelectOption,
    IonCheckbox, IonRadioGroup, IonRadio, IonIcon, IonFooter,
  ],
})
export class FilterPanelComponent {
  filters = input.required<FilterState>();
  applied = output<FilterState>();
  closed = output<void>();

  private filterSvc = inject(FilterStateService);

  readonly statuses = STATUSES;
  readonly categories = TRANSACTION_CATEGORIES;

  draft = signal<FilterState>({ ...DEFAULT_FILTERS });

  constructor() {
    addIcons({ closeOutline, refreshOutline });
    effect(() => { this.draft.set({ ...this.filters() }); }, { allowSignalWrites: true });
  }

  isStatusChecked(s: TransactionStatus): boolean {
    return this.draft().status.includes(s);
  }

  toggleStatus(s: TransactionStatus): void {
    this.draft.update(f => {
      const status = f.status.includes(s)
        ? f.status.filter(x => x !== s)
        : [...f.status, s];
      return { ...f, status };
    });
  }

  setField<K extends keyof FilterState>(key: K, value: FilterState[K]): void {
    this.draft.update(f => ({ ...f, [key]: value }));
  }

  apply(): void {
    this.filterSvc.saveFilters(this.draft());
    this.applied.emit(this.draft());
    this.closed.emit();
  }

  reset(): void {
    const clean = { ...DEFAULT_FILTERS };
    this.draft.set(clean);
    this.filterSvc.clearFilters();
    this.applied.emit(clean);
    this.closed.emit();
  }
}
