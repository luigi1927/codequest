import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
  {
    path: 'choose-path',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/choose-path/choose-path').then((m) => m.ChoosePathPage),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: 'levels/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/level/level').then((m) => m.LevelPage),
  },
  {
    path: 'avatar-studio',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/avatar-studio/avatar-studio').then((m) => m.AvatarStudioPage),
  },
  {
    path: 'store',
    pathMatch: 'full',
    redirectTo: 'avatar-studio',
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage),
  },
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' },
];
