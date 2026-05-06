import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { IonToast } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-error-banner',
  templateUrl: 'error-banner.component.html',
  styleUrls: ['error-banner.component.scss'],
  imports: [IonToast],
})
export class ErrorBannerComponent implements OnChanges {
  /** Error message to display. Setting this to a non-empty string shows the toast. */
  @Input() message = '';
  /** Duration in ms before auto-dismiss. 0 = stays until dismissed. */
  @Input() duration = 4000;
  /** Emitted when the toast is dismissed. */
  @Output() dismissed = new EventEmitter<void>();

  isOpen = false;

  constructor() {
    addIcons({ closeCircleOutline });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['message'] && this.message) {
      this.isOpen = true;
    }
  }

  onDidDismiss(): void {
    this.isOpen = false;
    this.dismissed.emit();
  }
}
