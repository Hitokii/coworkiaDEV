import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Zone {
  id: number;
  name: string;
  imageUrl?: string;
  description?: string;
  prix?: number;
  prixParHeure?: boolean;
  state: 'disponible' | 'complet';
}

@Injectable({
  providedIn: 'root'
})
export class ZoneService {

  private apiUrl = 'http://192.168.1.18:8080/api/zones';

  constructor(private http: HttpClient) {}

  getZones(): Observable<Zone[]> {
    return this.http.get<Zone[]>(this.apiUrl);
  }

  getZoneById(id: number): Observable<Zone> {
    let res = this.http.get<Zone>(`${this.apiUrl}/${id}`);
    console.log(`${this.apiUrl}/${id}`)
    res.subscribe(zone => console.log('Fetched zone:', zone));
    return res;
  }

  createZone(zone: Omit<Zone, 'id'>): Observable<Zone> {
    return this.http.post<Zone>(this.apiUrl, zone);
  }
}