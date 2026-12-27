import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserService } from '../../services/user.service';
import { AsyncPipe } from '@angular/common';
import { map } from 'rxjs';
@Component({
  selector: 'app-topbar',
  imports: [AsyncPipe],
  providers: [],
  standalone: true,
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.css']
})
export class TopbarComponent {
  
  private router = inject(Router);
  private userService = inject(UserService);

  currentUser = this.userService.currentUser;
  currentUserIsAdmin = this.currentUser.pipe(map(user => user?.isAdmin ?? false));



  navigateHome() {
    this.router.navigate(['/']);
  }

  logout() {
    this.userService.logout();
    this.router.navigate(['/login']);
  }

  navigateLogin() {
    this.router.navigate(['/login']);
  }

  navigateAdmin() {
    this.router.navigate(['/admin']);
  }

  navigateReservations() {
    this.router.navigate(['/reservations']);
  }

  navigateFactures() {
    this.router.navigate(['/factures']);
  }
}
