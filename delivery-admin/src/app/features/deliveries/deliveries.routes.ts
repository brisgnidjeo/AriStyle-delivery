import { Routes } from '@angular/router';

export const DELIVERIES_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages/delivery-list/delivery-list.component').then(m => m.DeliveryListComponent)
    }
];
