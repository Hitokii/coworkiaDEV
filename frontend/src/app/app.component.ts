import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Zone, ZoneService } from './services/zone.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'frontend';

  zones: Zone[] = []

  constructor(private zoneService: ZoneService) {}

  ngOnInit() {
    this.zoneService.getZones().subscribe((data) => {
      this.zones = data;
    });
  }

}
