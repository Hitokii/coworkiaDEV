import { Component } from '@angular/core';

@Component({
  selector: 'app-topbar',
  imports: [],
  standalone: true,
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.css'
})
export class TopbarComponent {
  username: string = 'User';
}
