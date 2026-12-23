import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Zone {
  id: number;
  name: string;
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

  createZone(zone: Omit<Zone, 'id'>): Observable<Zone> {
    return this.http.post<Zone>(this.apiUrl, zone);
  }
}