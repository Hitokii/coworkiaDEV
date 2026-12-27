import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, ViewChild } from '@angular/core';
import { Zone, ZoneService } from '../../services/zone.service';
import "cally";
import { Reservation, ReservationRequest, ReservationService } from '../../services/reservation.service';
import { CalendarComponent } from '../../components/calendar/calendar.component';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-payement',
  imports: [CalendarComponent],
  templateUrl: './payement.component.html',
  styleUrls: ['./payement.component.css'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA]  

})
export class PayementComponent implements OnInit {
  @ViewChild(CalendarComponent) calendar?: CalendarComponent;
  zoneId: number | null = null;
  zone!: Zone;
  reservations: Reservation[] = [];
  isSubmitting = false;
  reservationError = '';
  reservationMessage = '';

  constructor(private zoneService: ZoneService, private reservationService: ReservationService, private router: Router) {  
    const urlParams = new URLSearchParams(window.location.search);
    this.zoneId = Number(urlParams.get('zoneId'));
  }

  ngOnInit() {
    if (this.zoneId) {
      this.zoneService.getZoneById(this.zoneId).subscribe(zone => {
        if (zone) this.zone = zone;
        else this.router.navigate(['/404']);
        
        if (!this.zone) {
          console.error('Zone not found');
          window.location.href = '/';
        }


        // Fetch reservations for the zone

        this.reservationService.getReservationByZone(zone).subscribe(reservations => {
          this.reservations = reservations;
          console.log(reservations);
        });

      });
    }
  }


  createReservation(reservation: ReservationRequest): void {
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    this.reservationError = '';
    this.reservationMessage = '';

    this.reservationService.createReservation(reservation)
      .pipe(finalize(() => this.isSubmitting = false))
      .subscribe({
        next: (response) => {
          this.reservations = [...this.reservations, response];
          if (this.calendar) this.calendar.fakeStripeOpen = false;
          this.reservationMessage = 'Réservation enregistrée (paiement simulé).';
        },
        error: (error) => {
          console.error('Erreur lors de la réservation', error);
          this.reservationError = error.status === 409
            ? 'Ce créneau est déjà réservé. Actualisez les disponibilités.'
            : 'Impossible d’enregistrer la réservation. Veuillez réessayer.';
        }
      });
  }



}
