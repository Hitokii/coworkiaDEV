import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPanelComponent } from './admin-panel.component';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

describe('AdminPanelComponent', () => {
  let component: AdminPanelComponent;
  let fixture: ComponentFixture<AdminPanelComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPanelComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPanelComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    sessionStorage.setItem('token', 'test-token');
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    sessionStorage.removeItem('token');
  });

  function flushLists(): void {
    const users = http.expectOne('http://localhost:8080/api/admin/users');
    expect(users.request.headers.get('Authorization')).toBe('Bearer test-token');
    users.flush([{ id: 2, username: 'Alice', email: 'alice@example.com', isAdmin: false }]);
    http.expectOne('http://localhost:8080/api/admin/reservations').flush([]);
    http.expectOne('http://localhost:8080/api/admin/zones').flush([]);
  }

  it('loads the three lists with the admin token', () => {
    flushLists();
    expect(component.users[0].username).toBe('Alice');
    expect(component.loading).toBeFalse();
  });

  it('changes an admin role and refreshes the lists', () => {
    flushLists();
    spyOn(window, 'confirm').and.returnValue(true);
    component.setAdmin(component.users[0]);
    const request = http.expectOne('http://localhost:8080/api/admin/users/2/admin');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ isAdmin: true });
    request.flush({});
    flushLists();
    expect(component.message).toBe('Rôle modifié.');
  });

  it('preserves zone fields when editing and reports conflicts', () => {
    flushLists();
    component.editZone({
      id: 4, name: 'Bureau', prix: 5, prixParHeure: true, state: 'disponible',
      thumbnailURL: 'https://example.com/image.png', surface: 12, capacity: 4,
      equipment: ['Wifi', 'Écran'], description: 'Calme'
    });
    component.zoneForm.name = 'Bureau modifié';
    component.saveZone();
    const request = http.expectOne('http://localhost:8080/api/admin/zones/4');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.equipment).toEqual(['Wifi', 'Écran']);
    expect(request.request.body.thumbnailURL).toBe('https://example.com/image.png');
    request.flush({}, { status: 409, statusText: 'Conflict' });
    expect(component.error).toContain('Action impossible');
    expect(component.editingZoneId).toBe(4);
  });
});
