import { Component, inject } from '@angular/core';
import { Reservation, ReservationService } from '../../services/reservation.service';
import { User, UserService } from '../../services/user.service';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { combineLatest } from 'rxjs';

type DisplayReservation = Reservation & { estimatedTotal: number | null };

@Component({
  selector: 'app-myreservations',
  imports: [CommonModule],
  templateUrl: './myreservations.component.html',
  styleUrl: './myreservations.component.css'
})
export class MyreservationsComponent {
  
  private users = inject(UserService);

  reservations: DisplayReservation[] = []
  currentUser: User | null = null;

  constructor(private reservationService: ReservationService) {
    combineLatest([
      this.users.currentUser,
      this.reservationService.getReservations()
    ]).pipe(takeUntilDestroyed()).subscribe(([user, reservations]) => {
      this.currentUser = user;
      this.reservations = reservations
        .filter(reservation => reservation.user.id === user?.id)
        .map(reservation => ({
          ...reservation,
          estimatedTotal: this.estimateTotal(reservation)
        }));
    });
  }

  private estimateTotal(reservation: Reservation): number | null {
    const price = reservation.zone.prix;
    const start = new Date(reservation.dateStart);
    const end = new Date(reservation.dateEnd);

    if (price === null || !Number.isFinite(price) || price < 0 ||
        !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end < start) {
      return null;
    }

    if (reservation.zone.prixParHeure) {
      return price * (end.getTime() - start.getTime()) / 3600000;
    }

    const startDay = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const endDay = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
    return price * ((endDay - startDay) / 86400000 + 1);
  }

}
