import { Component, inject } from '@angular/core';
import { Zone } from '../../services/zone.service';
import { User, UserService } from '../../services/user.service';
import { AsyncPipe, CommonModule } from '@angular/common';

@Component({
  selector: 'app-zone-card',
  imports: [AsyncPipe, CommonModule],
  templateUrl: './zone-card.component.html',
  styleUrls: ['./zone-card.component.css'],
  inputs: ['zone']
})
export class ZoneCardComponent {
  
  zone: Zone | undefined;
  private userService = inject(UserService);

  currentUser = this.userService.currentUser;


  reserveZone(zone: Zone | undefined) {
    if (zone) {
      // route vers payement
      console.log(`Redirection vers le paiement pour la zone : ${zone.name}`);
      window.location.href = `/payment?zoneId=${zone.id}`;
    }
  }
}
