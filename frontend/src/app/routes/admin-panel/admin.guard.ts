import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { UserService } from '../../services/user.service';

export const adminGuard: CanActivateFn = () => {
  const users = inject(UserService);
  const router = inject(Router);

  return users.getCurrentUser().pipe(
    map(user => user.isAdmin ? true : router.createUrlTree(['/'])),
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        return of(router.createUrlTree(['/login']));
      }
      console.error('Impossible de vérifier les droits administrateur :', error);
      return of(router.createUrlTree(['/']));
    })
  );
};
