// app.routes.ts

import { Routes } from '@angular/router';
import { ShellLayoutComponent } from './shared/shell-layout/shell-layout.component';

export const routes: Routes = [

  // Redirección raíz
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'siniestros'
  },

  // ── Shell Layout: topbar siempre visible ──────────────────────────────────
  // Todas las rutas hijas comparten el mismo topbar sin re-renderizarlo
  {
    path: '',
    component: ShellLayoutComponent,
    children: [

      // Bandeja de Siniestros  →  /siniestros
      {
        path: 'siniestros',
        loadChildren: () =>
          import('./siniestro/siniestros.route').then(r => r.default),
      },

      // Agente IA Antifraude  →  /agente-ia
      {
        path: 'agente-ia',
        loadChildren: () =>
          import('./agente_ia/agenteia.routes').then(r => r.default),
      },

      {
          path        : 'analisis-riesgo',
          loadChildren: () => import('./analisis_riesgo/analisis-riesgo.route'),
      },

      // Dashboard (placeholder hasta que lo implementes)
      {
        path: 'dashboard',
        redirectTo: 'siniestros',
        pathMatch: 'full',
      },

    ],
  },

  // Catch-all
  {
    path: '**',
    redirectTo: 'siniestros'
  },

];