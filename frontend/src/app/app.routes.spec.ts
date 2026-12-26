import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { PayementComponent } from './routes/payement/payement.component';

describe('payment route', () => {
  it('opens the payment page with a zone query parameter', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]
    });

    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/payment?zoneId=1', PayementComponent);
    expect(component).toBeInstanceOf(PayementComponent);
  });
});
