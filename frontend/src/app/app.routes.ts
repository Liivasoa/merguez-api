import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'groups/new',
    loadComponent: () => import('./groups/create-group.page').then((m) => m.CreateGroupPage),
  },
  {
    path: 'groups/:groupId/sessions',
    loadComponent: () => import('./sessions/sessions.page').then((m) => m.SessionsPage),
  },
  {
    path: 'groups/:groupId/sessions/new',
    loadComponent: () => import('./sessions/create-session.page').then((m) => m.CreateSessionPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
