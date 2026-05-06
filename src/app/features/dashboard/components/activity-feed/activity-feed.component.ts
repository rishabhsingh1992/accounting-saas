import { Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { documentTextOutline, cardOutline, receiptOutline } from 'ionicons/icons';
import { ActivityItem, ActivityStatus, ActivityType } from '../../models/dashboard.models';

@Component({
  selector: 'app-activity-feed',
  templateUrl: './activity-feed.component.html',
  styleUrls: ['./activity-feed.component.scss'],
  imports: [IonIcon],
})
export class ActivityFeedComponent {
  items = input.required<ActivityItem[]>();

  constructor() {
    addIcons({ documentTextOutline, cardOutline, receiptOutline });
  }

  typeIcon(type: ActivityType): string {
    return type === 'invoice' ? 'document-text-outline'
         : type === 'payment' ? 'card-outline'
         : 'receipt-outline';
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  formatAmount(amount: number): string {
    const abs = Math.abs(amount).toLocaleString('en-US');
    return amount < 0 ? `-$${abs}` : `+$${abs}`;
  }

  statusLabel(status: ActivityStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }
}
