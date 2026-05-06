import { Component, computed, input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cashOutline, receiptOutline, trendingUpOutline, timeOutline,
  trendingUp, trendingDown, removeOutline,
} from 'ionicons/icons';
import { KpiData } from '../../models/dashboard.models';

@Component({
  selector: 'app-kpi-card',
  templateUrl: './kpi-card.component.html',
  styleUrls: ['./kpi-card.component.scss'],
  imports: [IonIcon],
})
export class KpiCardComponent {
  kpi = input.required<KpiData>();

  isPositive = computed(() => this.kpi().change > 0);
  isNegative = computed(() => this.kpi().change < 0);
  absChange = computed(() => Math.abs(this.kpi().change).toFixed(1));
  trendIcon = computed(() => {
    const c = this.kpi().change;
    if (c > 0) return 'trending-up';
    if (c < 0) return 'trending-down';
    return 'remove-outline';
  });
  formattedValue = computed(() => {
    const v = this.kpi().value;
    return this.kpi().prefix + v.toLocaleString('en-US');
  });

  constructor() {
    addIcons({ cashOutline, receiptOutline, trendingUpOutline, timeOutline, trendingUp, trendingDown, removeOutline });
  }
}
