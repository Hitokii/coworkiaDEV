import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, catchError, switchMap, tap, throwError } from 'rxjs';

export interface User {
  id: number;
  username: string;
  email: string;
  isAdmin: boolean;
}

export interface Registration {
  username: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = 'http://localhost:8080/api/users';
  private authUrl = 'http://localhost:8080/api/auth';
  private userSubject = new BehaviorSubject<User | null>(null);
  currentUser = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    if (sessionStorage.getItem('token')) {
      this.getCurrentUser().subscribe({
        next: user => this.userSubject.next(user),
        error: error => console.error('Unable to load current user:', error)
      });
    }
  }

  getCurrentUser(): Observable<User> {
    const token = sessionStorage.getItem('token');
    const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;
    return this.http.get<User>(`${this.apiUrl}/current`, { headers }).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.logout();
        }
        return throwError(() => error);
      })
    );
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<{ token: string }>(`${this.authUrl}/login`, { email, password }).pipe(
      switchMap(({ token }) => {
        sessionStorage.setItem('token', token);
        return this.getCurrentUser().pipe(
          tap(user => this.userSubject.next(user)),
          catchError(error => {
            this.logout();
            return throwError(() => error);
          })
        );
      })
    );
  }

  register(user: Registration): Observable<User> {
    return this.http.post<User>(`${this.authUrl}/register`, user);
  }

  logout(): void {
    sessionStorage.removeItem('token');
    this.userSubject.next(null);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  getUserById(id: number): Observable<User> {
    let res = this.http.get<User>(`${this.apiUrl}/${id}`);
    console.log(`${this.apiUrl}/${id}`)
    res.subscribe(user => console.log('Fetched user:', user));
    return res;
  }

  getUserByState(statut: 'disponible' | 'complet'): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/state/${statut}`);
  }

  getUserByDate(date: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/date/${date}`);
  }

}