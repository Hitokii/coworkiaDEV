import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-popup-reservation',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './popup-reservation.component.html',
  styleUrl: './popup-reservation.component.css'
})
export class PopupReservationComponent {
  @Input()
  isOpen: boolean = false;
  @Input()
  title: string = '';
  @Input()
  popupStartTime: Date | null = null;
  @Input()
  popupEndTime: Date | null = null;

  @Input()
  submitLabel: string = '';
  @Input()
  canSubmit: boolean = false;
  
  @Output()
  close = new EventEmitter<void>();

  @Output()
  submit = new EventEmitter<{ startDate: Date; endDate: Date }>();

  closePopup() {
    this.close.emit();
  }


}
