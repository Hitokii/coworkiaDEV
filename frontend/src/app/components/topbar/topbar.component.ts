import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-topbar',
  imports: [],
  standalone: true,
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.css'
})
export class TopbarComponent {
  username: string = 'User';

  constructor(private router: Router) {}

  navigateHome() {
    this.router.navigate(['/']);
  }
}
