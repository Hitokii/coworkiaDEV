import { Component } from '@angular/core';
import { FiltersComponent } from '../../components/filters/filters.component';
import { Zone, ZoneService } from '../../services/zone.service';
import { CommonModule } from '@angular/common';
import { ZoneCardComponent } from '../../components/zone-card/zone-card.component';

@Component({
  selector: 'app-dashboard',
  imports: [FiltersComponent, CommonModule, ZoneCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {

  filters: any = [
    {label: 'Nom', type: 'text', value: ''},
    {label: 'Site', type: 'select', value: '', options: []}
  ];
  addFilters: any = [
    {label: 'Nom', type: 'text', value: ''}
  ];

  filteredZones: Zone[] = [];
  zones: Zone[] = [];
  
  onFiltersApplied(filters: any) {
    console.log('Filters applied:', filters.map((f: any) => f.value).join(', '));
    this.filteredZones = this.zones.filter(zone => {
      return filters.every((f: any) => {
        if (f.type === 'text') {
          return zone.name.toLowerCase().includes(f.value.toLowerCase());
        }
        if (f.type === 'select' && f.value) {
          return zone.site === f.value;
        }
        return true;
      });
    });
  }



  constructor(private zoneService: ZoneService) {}

  ngOnInit() {
    this.zoneService.getZones().subscribe((data) => {
      this.zones = data;
      this.filteredZones = data;
      const siteFilter = this.filters.find((filter: any) => filter.type === 'select');
      if (siteFilter) {
        siteFilter.options = [...new Set(
          data.map(zone => zone.site).filter((site): site is string => Boolean(site))
        )].sort((a, b) => a.localeCompare(b, 'fr'));
      }
    });
  }

}
