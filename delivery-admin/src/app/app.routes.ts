import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { MainLayoutComponent } from './core/layout/main-layout/main-layout.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: '',
        component: MainLayoutComponent,
        children: [
            { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
            { path: 'drivers', loadChildren: () => import('./features/drivers/drivers.routes').then(m => m.DRIVERS_ROUTES) },
            { path: 'drivers/:id', loadComponent: () => import('./features/drivers/pages/driver-detail/driver-detail.component').then(m => m.DriverDetailComponent) },
            { path: 'deliveries', loadChildren: () => import('./features/deliveries/deliveries.routes').then(m => m.DELIVERIES_ROUTES) },
            { path: 'orders', loadComponent: () => import('./features/orders/orders.component').then(m => m.OrdersComponent) },
            { path: 'tracking', loadComponent: () => import('./features/tracking/tracking.component').then(m => m.TrackingComponent) },
            { path: 'settings', loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    // We can add a catch-all redirect to login or dashboard
    { path: '**', redirectTo: 'login' }
];

// NOTE: To make 'login' the actual landing page before auth is implemented:
// We might want to switch the order or guards.
// For this demo, let's allow access to /dashboard directly to show the work.
