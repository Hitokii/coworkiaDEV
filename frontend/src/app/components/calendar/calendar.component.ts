
import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, SimpleChanges, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Zone } from './../../services/zone.service';
import { Reservation, ReservationRequest } from '../../services/reservation.service';
import { PopupReservationComponent } from '../popup-reservation/popup-reservation.component';
import { User, UserService } from '../../services/user.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-calendar',
  imports: [CommonModule, FormsModule, PopupReservationComponent],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css'],
})
export class CalendarComponent {
  @Input() Zone!: Zone;
  @Input() reservations: Reservation[] = [];
  @Input() isSubmitting = false;
  @Input() reservationError = '';
  private userService = inject(UserService);
  private user: User | null = null;

  @Output() reservationSubmit = new EventEmitter<ReservationRequest>();

  private weekStart: Date;

  semaine = '';
  reservationsUI: any = {};
  Toastmessage = '';

  isPopupOpen = false;
  popupStartTime = '';
  popupEndTime = '';
  totalPrice = 0;
  isReservationValid = false;

  readonly jours = [
    'lundi',
    'mardi',
    'mercredi',
    'jeudi',
    'vendredi',
    'samedi',
    'dimanche',
  ];

  constructor() {
    this.userService.currentUser.pipe(takeUntilDestroyed()).subscribe((user) => {
      this.user = user;
    });
    this.weekStart = this.getMonday(new Date());
    this.updateWeekLabel();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['reservations'] || changes['Zone']) {
      if (this.Zone) {
        this.reservationsUI = this.getReservationsUI();
      }
    }
  }

  getMonday(date: Date): Date {
    const monday = new Date(date);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return monday;
  }

  updateWeekLabel(): void {
    this.semaine = `${this.weekStart.getDate()}/${this.weekStart.getMonth() + 1}`;
  }

  nextWeek(): void {
    this.weekStart.setDate(this.weekStart.getDate() + 7);
    this.updateWeekLabel();
    this.reservationsUI = this.getReservationsUI();
  }

  previousWeek(): void {
    this.weekStart.setDate(this.weekStart.getDate() - 7);
    this.updateWeekLabel();
    this.reservationsUI = this.getReservationsUI();
  }

  currentWeek(): void {
    this.weekStart = this.getMonday(new Date());
    this.updateWeekLabel();
    this.reservationsUI = this.getReservationsUI();
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  formatDateTime(date: Date): string {
    return `${this.formatDate(date)}T${String(date.getHours()).padStart(2, '0')}:00`;
  }

  getReservationsUI(): any {
    const result: any = {};

    this.jours.forEach((jour, index) => {
      const date = new Date(this.weekStart);
      date.setDate(date.getDate() + index);

      result[jour] = {
        date,
        journee: null,
        heures: {},
      };
    });

    if (!this.reservations || !this.Zone) {
      return result;
    }

    for (const reservation of this.reservations) {
      const start = new Date(reservation.dateStart);
      const end = new Date(reservation.dateEnd);

      const jour = start.toLocaleDateString('fr-FR', {
        weekday: 'long',
      });

      const dayData = result[jour];

      if (!dayData) {
        continue;
      }

      const dateJour = dayData.date;

      if (
        start.getFullYear() !== dateJour.getFullYear() ||
        start.getMonth() !== dateJour.getMonth() ||
        start.getDate() !== dateJour.getDate()
      ) {
        continue;
      }

      if (!this.Zone.prixParHeure) {
        dayData.journee = reservation;
        continue;
      }

      for (let hour = 9; hour < 18; hour++) {
        const slotStart = new Date(dateJour);
        slotStart.setHours(hour, 0, 0, 0);

        const slotEnd = new Date(slotStart);
        slotEnd.setHours(hour + 1, 0, 0, 0);

        if (start < slotEnd && end > slotStart) {
          dayData.heures[`${hour}:00`] = reservation;
        }
      }
    }

    return result;
  }

  isUnavailable(day: string, hour?: number): boolean {
    const date = this.reservationsUI?.[day]?.date;

    if (!date) {
      return true;
    }

    const slotDate = new Date(date);

    if (hour !== undefined) {
      slotDate.setHours(hour, 0, 0, 0);
    }

    return slotDate <= new Date();
  }

  openPopup(day: string, hour: number): void {
    const selectedDate = new Date(this.reservationsUI[day].date);

    selectedDate.setHours(hour, 0, 0, 0);

    if (this.Zone.prixParHeure) {
      this.popupStartTime = this.formatDateTime(selectedDate);

      const end = new Date(selectedDate);
      end.setHours(end.getHours() + 1);

      this.popupEndTime = this.formatDateTime(end);
    } else {
      this.popupStartTime = this.formatDate(selectedDate);
      this.popupEndTime = this.popupStartTime;
    }

    this.updateReservation();
    this.isPopupOpen = true;
  }

  calculateTotalPrice(): number {
    if (!this.popupStartTime || !this.popupEndTime) {
      return 0;
    }

    const start = new Date(
      this.Zone.prixParHeure
        ? this.popupStartTime
        : `${this.popupStartTime}T00:00:00`
    );

    const end = new Date(
      this.Zone.prixParHeure
        ? this.popupEndTime
        : `${this.popupEndTime}T00:00:00`
    );

    const difference = end.getTime() - start.getTime();

    if (difference <= 0) {
      return this?.Zone?.prix ?? 0;
    }

    if (this.Zone.prixParHeure) {
      const hours = difference / 3600000;
      return hours * (this.Zone?.prix ?? 0);
    }

    const days = Math.floor(difference / 86400000) + 1;

    return days * (this.Zone?.prix ?? 0);
  }

  checkAvailability(): boolean {
    if (!this.popupStartTime || !this.popupEndTime || !this.Zone) {
      return false;
    }

    const hourly = this.Zone.prixParHeure;

    const start = new Date(
      hourly
        ? this.popupStartTime
        : `${this.popupStartTime}T00:00:00`
    );

    const end = new Date(
      hourly
        ? this.popupEndTime
        : `${this.popupEndTime}T00:00:00`
    );

    if (
      isNaN(start.getTime()) ||
      isNaN(end.getTime()) ||
      end < start
    ) {
      return false;
    }

    if (start < new Date()) {
      return false;
    }

    if (hourly) {
      if (
        start.getHours() < 9 ||
        end.getHours() > 18 ||
        start.getMinutes() !== 0 ||
        end.getMinutes() !== 0 ||
        start.toDateString() !== end.toDateString()
      ) {
        return false;
      }
    }

    for (const reservation of this.reservations || []) {
      const existingStart = new Date(reservation.dateStart);
      const existingEnd = new Date(reservation.dateEnd);

      if (hourly) {
        if (start < existingEnd && end > existingStart) {
          return false;
        }
      } else {
        const existingDayStart = new Date(existingStart);
        existingDayStart.setHours(0, 0, 0, 0);

        const existingDayEnd = new Date(existingEnd);
        existingDayEnd.setHours(23, 59, 59, 999);

        const requestedEnd = new Date(end);
        requestedEnd.setMilliseconds(-1);

        if (
          start <= existingDayEnd &&
          requestedEnd >= existingDayStart
        ) {
          return false;
        }
      }
    }

    return true;
  }

  updateReservation(): void {
    this.totalPrice = this.calculateTotalPrice();
    this.isReservationValid = this.checkAvailability();
  }

  handleCreateReservation(): void {
    if (this.isSubmitting) {
      return;
    }
    this.updateReservation();

    if (!this.user) {
      this.showToast('Connectez-vous pour réserver');
      return;
    }

    if (!this.isReservationValid) {
      this.showToast('Les dates sélectionnées sont invalides ou indisponibles');
      return;
    }

    const reservation: ReservationRequest = {
      dateStart: this.Zone.prixParHeure ? this.popupStartTime : `${this.popupStartTime}T00:00:00`,
      dateEnd: this.Zone.prixParHeure ? this.popupEndTime : `${this.popupEndTime}T23:59:59.999`,
      zoneId: this.Zone.id,
    };

    this.reservationSubmit.emit(reservation);
  }

  showToast(message: string): void {
    this.Toastmessage = message;

    setTimeout(() => {
      this.Toastmessage = '';
    }, 3000);
  }


  fakeStripeOpen: boolean = false;
}
