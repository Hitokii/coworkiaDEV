import { Component } from '@angular/core';
import { FiltersComponent } from '../../components/filters/filters.component';
import { Zone, ZoneService } from '../../services/zone.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  imports: [FiltersComponent, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {

  filters: any = [
    {label: 'Nom', type: 'text', value: ''}
  ];
  addFilters: any = [
    {label: 'Nom', type: 'text', value: ''}
  ];

  onFiltersApplied(filters: any) {
    // console.log('Filters applied:', filters.map((f: any) => f.value).join(', '));
    // TODO: Filter logic
  }

  onZoneCreated(filters: any) {
  const name = filters.find((f: any) => f.label === 'Nom')?.value;

  if (!name) return;

  this.zoneService.createZone({ name }).subscribe((zone) => {
    this.zones.push(zone);
  });
}

  zones: Zone[] = [];

  constructor(private zoneService: ZoneService) {}

  ngOnInit() {
    this.zoneService.getZones().subscribe((data) => {
      this.zones = data;
    });
  }

}
