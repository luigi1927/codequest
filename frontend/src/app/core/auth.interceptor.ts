import { HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService, TOKEN_KEY } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  // Se lee el token de localStorage (y no del servicio) para evitar una
  // dependencia circular cuando AuthService hace su primera petición.
  const injector = inject(Injector);
  const token = localStorage.getItem(TOKEN_KEY);

  const authorized = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(authorized).pipe(
    catchError((error) => {
      if (error.status === 401 && token) injector.get(AuthService).expireSession();
      return throwError(() => error);
    }),
  );
};
