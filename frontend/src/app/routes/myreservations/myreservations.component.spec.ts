import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';

import { MyreservationsComponent } from './myreservations.component';
import { Reservation, ReservationService } from '../../services/reservation.service';
import { User, UserService } from '../../services/user.service';

describe('MyreservationsComponent', () => {
  let component: MyreservationsComponent;
  let fixture: ComponentFixture<MyreservationsComponent>;
  beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [MyreservationsComponent]
      })
      .compileComponents();
  
      fixture = TestBed.createComponent(MyreservationsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  });