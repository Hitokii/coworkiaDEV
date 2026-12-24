import { CommonModule } from '@angular/common';
import { Zone, ZoneService } from './../../services/zone.service';
import { Component, Input, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Reservation } from '../../services/reservation.service';

@Component({
  selector: 'app-calendar',
  imports: [CommonModule,FormsModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent {
  @Input() Zone!: Zone;
  @Input() reservations!: Reservation[];
  private weekStart: Date;
  semaine: string;
  reservationsUI: any;

  constructor() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    today.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    this.weekStart = today;
    this.semaine = `${today.getDate()}/${today.getMonth() + 1}`;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['reservations']) this.reservationsUI = this.getReservationsUI();
    
  }


  nextWeek() {
    this.weekStart = new Date(this.weekStart.getFullYear(), this.weekStart.getMonth(), this.weekStart.getDate() + 7);
    this.semaine = `${this.weekStart.getDate()}/${this.weekStart.getMonth() + 1}`;
  }

  previousWeek() {
    this.weekStart = new Date(this.weekStart.getFullYear(), this.weekStart.getMonth(), this.weekStart.getDate() - 7);
    this.semaine = `${this.weekStart.getDate()}/${this.weekStart.getMonth() + 1}`;
  }

  getReservationsUI(): any {
  const res: any = {};

  // Initialisation des 7 jours
  for (let day of ["lundi","mardi","mercredi","jeudi","vendredi"]) {
    res[day] = {};
  }

  for (const reservation of this.reservations) {
    const date = new Date(reservation.dateStart);
    const day = date.toLocaleDateString('fr-FR', { weekday: 'long' });
    
    if (!res[day]) continue;

    // Mode demi-journée
    if (!this.Zone.prixParHeure) {
      if (date.getHours() < 12) {
        res[day].matin = reservation;
      } else {
        res[day].apresMidi = reservation;
      }
    }

    // Mode horaire
    else {
      const heure = `${String(date.getHours()).padStart(2, '0')}:00`;

      if (!res[day].heures) {
        res[day].heures = {};
      }

      res[day].heures[heure] = reservation;
    }
  }
  console.log(res);
  return res;
}
}
