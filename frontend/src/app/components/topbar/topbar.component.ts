import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserService } from '../../services/user.service';
import { AsyncPipe } from '@angular/common';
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



  navigateHome() {
    this.router.navigate(['/']);
  }
}
