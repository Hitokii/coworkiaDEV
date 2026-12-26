import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Observable, forkJoin } from 'rxjs';
import { Reservation } from '../../services/reservation.service';
import { User } from '../../services/user.service';
import { Zone } from '../../services/zone.service';

interface AdminZone extends Zone {
  thumbnailURL: string | null;
  surface: number | null;
}

interface ZoneForm {
  name: string;
  description: string;
  prix: number | null;
  prixParHeure: boolean;
  state: 'disponible' | 'complet';
  thumbnailURL: string;
  capacity: number | null;
  surface: number | null;
  equipment: string;
}

interface AdminReservation extends Omit<Reservation, 'user' | 'zone'> {
  user: User | null;
  zone: Zone | null;
}

@Component({
  selector: 'app-admin-panel',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-panel.component.html',
  styleUrl: './admin-panel.component.css'
})
export class AdminPanelComponent {
  private apiUrl = 'http://localhost:8080/api/admin';
  users: User[] = [];
  reservations: AdminReservation[] = [];
  zones: AdminZone[] = [];
  loading = false;
  loaded = false;
  saving = false;
  message = '';
  error = '';
  editingZoneId: number | null = null;
  zoneForm: ZoneForm = this.emptyZone();

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  private get headers(): HttpHeaders {
    const token = sessionStorage.getItem('token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    const headers = this.headers;
    forkJoin({
      users: this.http.get<User[]>(`${this.apiUrl}/users`, { headers }),
      reservations: this.http.get<AdminReservation[]>(`${this.apiUrl}/reservations`, { headers }),
      zones: this.http.get<AdminZone[]>(`${this.apiUrl}/zones`, { headers })
    }).subscribe({
      next: data => {
        this.users = data.users;
        this.reservations = data.reservations;
        this.zones = data.zones;
        this.loaded = true;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.error = this.errorMessage(error);
      }
    });
  }

  setAdmin(user: User): void {
    const action = user.isAdmin ? 'retirer le rôle admin de' : 'donner le rôle admin à';
    if (confirm(`Voulez-vous ${action} ${user.username} ?`)) {
      this.send(this.http.patch(`${this.apiUrl}/users/${user.id}/admin`,
        { isAdmin: !user.isAdmin }, { headers: this.headers }), 'Rôle modifié.');
    }
  }

  deleteUser(user: User): void {
    if (confirm(`Supprimer l’utilisateur ${user.username} ?`)) {
      this.send(this.http.delete(`${this.apiUrl}/users/${user.id}`, { headers: this.headers }), 'Utilisateur supprimé.');
    }
  }

  setStatus(reservation: AdminReservation): void {
    this.send(this.http.patch(`${this.apiUrl}/reservations/${reservation.id}/status`,
      { statut: !reservation.statut }, { headers: this.headers }), 'Statut modifié.');
  }

  deleteReservation(reservation: AdminReservation): void {
    if (confirm(`Supprimer la réservation n°${reservation.id} ?`)) {
      this.send(this.http.delete(`${this.apiUrl}/reservations/${reservation.id}`, { headers: this.headers }),
        'Réservation supprimée.');
    }
  }

  editZone(zone: AdminZone): void {
    this.editingZoneId = zone.id;
    this.zoneForm = {
      name: zone.name,
      description: zone.description ?? '',
      prix: zone.prix,
      prixParHeure: zone.prixParHeure,
      state: zone.state,
      thumbnailURL: zone.thumbnailURL ?? '',
      capacity: zone.capacity ?? null,
      surface: zone.surface ?? null,
      equipment: (zone.equipment ?? []).join(', ')
    };
  }

  resetZone(): void {
    this.editingZoneId = null;
    this.zoneForm = this.emptyZone();
  }

  saveZone(): void {
    const zone = {
      ...this.zoneForm,
      equipment: this.zoneForm.equipment.split(',').map(item => item.trim()).filter(Boolean)
    };
    const request = this.editingZoneId === null
      ? this.http.post(`${this.apiUrl}/zones`, zone, { headers: this.headers })
      : this.http.put(`${this.apiUrl}/zones/${this.editingZoneId}`, zone, { headers: this.headers });
    this.send(request, 'Zone enregistrée.', () => this.resetZone());
  }

  deleteZone(zone: AdminZone): void {
    if (confirm(`Supprimer la zone ${zone.name} ?`)) {
      this.send(this.http.delete(`${this.apiUrl}/zones/${zone.id}`, { headers: this.headers }),
        'Zone supprimée.', () => {
          if (this.editingZoneId === zone.id) this.resetZone();
        });
    }
  }

  private send(request: Observable<unknown>, message: string, done?: () => void): void {
    this.saving = true;
    this.error = '';
    this.message = '';
    request.subscribe({
      next: () => {
        this.saving = false;
        this.message = message;
        done?.();
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.error = this.errorMessage(error);
      }
    });
  }

  private errorMessage(error: HttpErrorResponse): string {
    if (error.status === 401) return 'Session expirée. Reconnectez-vous.';
    if (error.status === 403) return 'Accès réservé aux administrateurs.';
    if (error.status === 409) return 'Action impossible : compte personnel ou données liées.';
    if (error.status === 400) return 'Vérifiez les données saisies.';
    return 'Une erreur est survenue. Réessayez.';
  }

  private emptyZone(): ZoneForm {
    return {
      name: '', description: '', prix: null, prixParHeure: true,
      state: 'disponible', thumbnailURL: '', capacity: null, surface: null, equipment: ''
    };
  }
}
