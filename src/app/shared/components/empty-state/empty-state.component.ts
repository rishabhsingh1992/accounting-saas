import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonIcon, IonButton, IonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { folderOpenOutline } from 'ionicons/icons';

@Component({
  selector: 'app-empty-state',
  templateUrl: 'empty-state.component.html',
  styleUrls: ['empty-state.component.scss'],
  imports: [IonIcon, IonButton, IonText],
})
export class EmptyStateComponent {
  /** Ionicon name to display. */
  @Input() icon = 'folder-open-outline';
  /** Heading text. */
  @Input() title = 'Nothing here yet';
  /** Supporting message. */
  @Input() message = '';
  /** Label for the optional CTA button. Omit to hide the button. */
  @Input() actionLabel = '';

  @Output() actionClick = new EventEmitter<void>();

  constructor() {
    addIcons({ folderOpenOutline });
  }
}
