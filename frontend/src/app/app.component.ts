import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { User,  UserService } from './services/user.service';
import { RouterOutlet } from '@angular/router';
import { Zone, ZoneService } from './services/zone.service';
import { TopbarComponent } from './components/topbar/topbar.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,CommonModule, TopbarComponent],
  providers: [UserService],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor(private readonly userService: UserService) {
    this.currentUser = this.userService.getCurrentUser();
  }

  currentUser: Observable<User>;
}
