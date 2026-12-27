import { Routes } from '@angular/router';
import { adminGuard } from './routes/admin-panel/admin.guard';
import { payementGuard } from './routes/payement/payement.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./routes/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'payment',
    canActivate: [payementGuard],
    loadComponent: () => import('./routes/payement/payement.component').then(m => m.PayementComponent)
  },
  {
    path: 'reservations',
    loadComponent: () => import('./routes/myreservations/myreservations.component').then(m => m.MyreservationsComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./routes/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./routes/admin-panel/admin-panel.component').then(m => m.AdminPanelComponent)
  },
  {
   // 404
    path: '**',
    loadComponent: () => import('./routes/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
