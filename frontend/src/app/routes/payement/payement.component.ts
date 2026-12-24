import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { Zone, ZoneService } from '../../services/zone.service';
import "cally";
import { Reservation, ReservationService } from '../../services/reservation.service';
import { CalendarComponent } from '../../components/calendar/calendar.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-payement',
  imports: [CalendarComponent],
  templateUrl: './payement.component.html',
  styleUrls: ['./payement.component.css'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA]  

})
export class PayementComponent implements OnInit {
  zoneId: number | null = null;
  zone!: Zone;
  reservations: Reservation[] = [];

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




}
