import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email = '';
  password = '';
  registration = { username: '', email: '', password: '' };
  error = '';
  pending = false;

  constructor(private users: UserService, private router: Router) {}

  login(): void {
    this.error = '';
    this.pending = true;
    this.users.login(this.email, this.password).subscribe({
      next: () => { this.pending = false; void this.router.navigate(['/']); },
      error: (error: HttpErrorResponse) => {
        this.pending = false;
        this.error = error.status === 401 ? 'Email ou mot de passe incorrect.' : 'Connexion impossible. Réessayez.';
      }
    });
  }

  register(): void {
    this.error = '';
    this.pending = true;
    this.users.register(this.registration).pipe(
      switchMap(() => this.users.login(this.registration.email, this.registration.password))
    ).subscribe({
      next: () => { this.pending = false; void this.router.navigate(['/']); },
      error: (error: HttpErrorResponse) => {
        this.pending = false;
        this.error = error.status === 409
          ? 'Cet email ou ce nom d’utilisateur est déjà utilisé.'
          : error.status === 400
            ? 'Vérifiez les informations saisies et le mot de passe.'
            : 'Création du compte ou connexion impossible. Réessayez de vous connecter.';
      }
    });
  }
}
