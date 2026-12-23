import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./routes/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
   // 404
    path: '**',
    loadComponent: () => import('./routes/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
