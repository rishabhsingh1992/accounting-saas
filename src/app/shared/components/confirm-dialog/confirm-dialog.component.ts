import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { IonAlert } from '@ionic/angular/standalone';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: 'confirm-dialog.component.html',
  styleUrls: ['confirm-dialog.component.scss'],
  imports: [IonAlert],
})
export class ConfirmDialogComponent implements OnChanges {
  /** Controls visibility of the alert. */
  @Input() isOpen = false;
  /** Alert header / title. */
  @Input() header = 'Confirm';
  /** Optional sub-header. */
  @Input() subHeader = '';
  /** Body message. */
  @Input() message = 'Are you sure you want to continue?';
  /** Label for the confirm button. */
  @Input() confirmText = 'Confirm';
  /** Label for the cancel button. */
  @Input() cancelText = 'Cancel';
  /** Color applied to the confirm button ('danger', 'primary', etc.). */
  @Input() confirmColor: 'danger' | 'primary' | 'warning' = 'primary';

  /** Emitted when the user confirms. */
  @Output() confirmed = new EventEmitter<void>();
  /** Emitted when the user cancels or dismisses. */
  @Output() cancelled = new EventEmitter<void>();

  alertButtons: object[] = [];

  constructor() {
    this.buildButtons();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['confirmText'] || changes['cancelText'] || changes['confirmColor']) {
      this.buildButtons();
    }
  }

  private buildButtons(): void {
    this.alertButtons = [
      {
        text: this.cancelText,
        role: 'cancel',
        handler: () => this.cancelled.emit(),
      },
      {
        text: this.confirmText,
        role: 'confirm',
        cssClass: `alert-button-${this.confirmColor}`,
        handler: () => this.confirmed.emit(),
      },
    ];
  }

  onDidDismiss(event: CustomEvent): void {
    if (event.detail.role === 'cancel' || event.detail.role === 'backdrop') {
      this.cancelled.emit();
    }
  }
}
