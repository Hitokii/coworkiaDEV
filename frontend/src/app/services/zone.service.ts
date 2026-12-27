import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Zone {
  id: number;
  name: string;
  description: string;
  prix: number | null;
  prixParHeure: boolean;
  state: 'disponible' | 'complet';
  site?: string;
  thumbnailURL: string;
  capacity: number | null;
  surface: number | null;
  equipment: string;
}

@Injectable({
  providedIn: 'root'
})
export class ZoneService {

  private apiUrl = 'http://localhost:8080/api/zones';

  constructor(private http: HttpClient) {}

  getZones(): Observable<Zone[]> {
    return this.http.get<Zone[]>(this.apiUrl);
  }

  getZoneById(id: number): Observable<Zone> {
    return this.http.get<Zone>(`${this.apiUrl}/${id}`);
  }

  getZoneByState(statut: 'disponible' | 'complet'): Observable<Zone[]> {
    return this.http.get<Zone[]>(`${this.apiUrl}/state/${statut}`);
  }

  getZoneByDate(date: string): Observable<Zone[]> {
    return this.http.get<Zone[]>(`${this.apiUrl}/date/${date}`);
  }

  createZone(zone: Omit<Zone, 'id'>): Observable<Zone> {
    const token = sessionStorage.getItem('token');
    const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;
    return this.http.post<Zone>(this.apiUrl, zone, { headers });
  }
}