import { Component, computed, inject, signal } from '@angular/core';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonChip, IonLabel,
  IonItem, IonInput,
} from '@ionic/angular/standalone';
import { DashboardService } from './services/dashboard.service';
import { DateRangePreset } from './models/dashboard.models';
import { KpiCardComponent } from './components/kpi-card/kpi-card.component';
import { PlChartComponent } from './components/pl-chart/pl-chart.component';
import { ExpenseDonutComponent } from './components/expense-donut/expense-donut.component';
import { ActivityFeedComponent } from './components/activity-feed/activity-feed.component';

interface Preset { label: string; value: DateRangePreset; }

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  imports: [
    IonContent, IonHeader, IonToolbar, IonTitle, IonChip, IonLabel,
    IonItem, IonInput,
    KpiCardComponent, PlChartComponent, ExpenseDonutComponent, ActivityFeedComponent,
  ],
})
export class DashboardPage {
  private svc = inject(DashboardService);

  readonly presets: Preset[] = [
    { label: 'Today',     value: 'today'   },
    { label: 'This Week', value: 'week'    },
    { label: 'This Month',value: 'month'   },
    { label: 'Quarter',   value: 'quarter' },
    { label: 'This Year', value: 'year'    },
    { label: 'Custom',    value: 'custom'  },
  ];

  selected = signal<DateRangePreset>('month');
  customStart = signal<string>('');
  customEnd = signal<string>('');

  kpis         = computed(() => this.svc.getKpis(this.selected()));
  monthlyPL    = computed(() => this.svc.getMonthlyPL(this.selected()));
  expenseCategories = computed(() => this.svc.getExpenseCategories(this.selected()));
  recentActivity = this.svc.getRecentActivity();

  setPreset(preset: DateRangePreset) {
    this.selected.set(preset);
  }
}
