import { Component } from '@angular/core';
import { Zone } from '../../services/zone.service';

@Component({
  selector: 'app-zone-card',
  imports: [],
  templateUrl: './zone-card.component.html',
  styleUrls: ['./zone-card.component.css'],
  inputs: ['zone']
})
export class ZoneCardComponent {
  zone: Zone | undefined;


  reserveZone(zone: Zone | undefined) {
    if (zone) {
      // route vers payement
      console.log(`Redirection vers le paiement pour la zone : ${zone.name}`);
      window.location.href = `/payment?zoneId=${zone.id}`;
    }
  }
}
