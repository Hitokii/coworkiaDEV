import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./routes/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'payment',
    loadComponent: () => import('./routes/payement/payement.component').then(m => m.PayementComponent)
  },
  {
   // 404
    path: '**',
    loadComponent: () => import('./routes/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
