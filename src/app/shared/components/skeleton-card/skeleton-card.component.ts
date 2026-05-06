import { Component, Input } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonSkeletonText,
  IonItem,
  IonLabel,
  IonAvatar,
  IonThumbnail,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-skeleton-card',
  templateUrl: 'skeleton-card.component.html',
  styleUrls: ['skeleton-card.component.scss'],
  imports: [IonCard, IonCardContent, IonSkeletonText, IonItem, IonLabel, IonAvatar, IonThumbnail],
})
export class SkeletonCardComponent {
  /** Number of row lines to render inside each card. */
  @Input() rows = 3;
  /** Number of skeleton cards to render. */
  @Input() count = 3;
  /** Show a thumbnail/avatar placeholder at the start of each row. */
  @Input() showAvatar = false;

  get cards(): number[] {
    return Array.from({ length: this.count }, (_, i) => i);
  }

  get rowLines(): number[] {
    return Array.from({ length: this.rows }, (_, i) => i);
  }
}
