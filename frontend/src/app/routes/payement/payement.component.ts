import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { Zone, ZoneService } from '../../services/zone.service';
import "cally";

@Component({
  selector: 'app-payement',
  imports: [],
  templateUrl: './payement.component.html',
  styleUrls: ['./payement.component.css'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA]  

})
export class PayementComponent implements OnInit {
  zoneId: number | null = null;
  zone: Zone | null = null;

  constructor(private zoneService: ZoneService) {  
    const urlParams = new URLSearchParams(window.location.search);
    this.zoneId = Number(urlParams.get('zoneId'));
  }

  ngOnInit() {
    if (this.zoneId) {
      console.log('Fetching zone with ID:', this.zoneId);
      this.zoneService.getZoneById(this.zoneId).subscribe(zone => {
        console.log(zone);
        if (zone) this.zone = zone;
        else this.zone = null;
        
        if (!this.zone) {
          console.error('Zone not found');
          window.location.href = '/';
        }
      });
    }
  }
}
