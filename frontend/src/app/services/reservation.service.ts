import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Zone } from './zone.service';
import { User } from './user.service';

export interface Reservation {
  id: number;
  zone: Zone;
  dateStart: string;
  dateEnd: string;
  user: User;
  statut: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  private apiUrl = 'http://localhost:8080/api/reservations';

  constructor(private http: HttpClient) {}

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl);
  }

  getReservationById(id: number): Observable<Reservation> {
    let res = this.http.get<Reservation>(`${this.apiUrl}/${id}`);
    console.log(`${this.apiUrl}/${id}`)
    res.subscribe(reservation => console.log('Fetched reservation:', reservation));
    return res;
  }

  getReservationByState(statut: 'disponible' | 'complet'): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/state/${statut}`);
  }

  getReservationByDate(date: string): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/date/${date}`);
  }

  getReservationByZone(zone: Zone): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.apiUrl}/zone/${zone.id}`);
  }

  createReservation(reservation: Omit<Reservation, 'id'>): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, reservation);
  }
}