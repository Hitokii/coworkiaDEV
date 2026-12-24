import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  username: string;
  email: string;
  isAdmin: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = 'http://localhost:8080/api/users';
  currentUser: Observable<User>;
  

  constructor(private http: HttpClient) {
    this.currentUser = this.getCurrentUser();
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/current`);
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

  createUser(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }
}