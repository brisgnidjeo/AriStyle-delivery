import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DeliveryService } from '../deliveries/services/delivery.service';
import { AssignDriverDialogComponent } from '../deliveries/components/assign-driver-dialog/assign-driver-dialog.component';
import { DeliveryDetailDialogComponent } from '../deliveries/components/delivery-detail-dialog/delivery-detail-dialog.component';

@Component({
    selector: 'app-orders',
    standalone: true,
    imports: [CommonModule, MatDialogModule],
    templateUrl: './orders.component.html',
    styleUrls: ['./orders.component.scss']
})
export class OrdersComponent implements OnInit {
    stats = {
        total: 0,
        pending: 0,
        processing: 0, // Maps to 'picked_up'
        completed: 0
    };

    orders: any[] = [];
    loading = true;

    constructor(
        private deliveryService: DeliveryService,
        private dialog: MatDialog,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.loadOrders();
    }

    loadOrders() {
        this.loading = true;
        this.deliveryService.getDeliveries().subscribe({
            next: (data) => {
                this.orders = data;
                this.calculateStats();
                this.loading = false;
                this.cd.detectChanges();
            },
            error: (err) => {
                console.error('Error loading orders', err);
                this.loading = false;
                this.cd.detectChanges();
            }
        });
    }

    calculateStats() {
        this.stats.total = this.orders.length;
        this.stats.pending = this.orders.filter(o => o.status === 'pending' || o.status === 'assigned').length;
        this.stats.processing = this.orders.filter(o => o.status === 'picked_up').length;
        this.stats.completed = this.orders.filter(o => o.status === 'delivered').length;
    }

    openAssignDialog(order: any) {
        const dialogRef = this.dialog.open(AssignDriverDialogComponent, {
            width: '550px',
            data: { delivery: order },
            panelClass: 'custom-dialog-container'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.loadOrders();
            }
        });
    }

    openViewDialog(order: any) {
        this.dialog.open(DeliveryDetailDialogComponent, {
            width: '600px',
            data: { delivery: order },
            panelClass: 'custom-dialog-container'
        });
    }

    getStatusLabel(status: string): string {
        const labels: Record<string, string> = {
            'pending': 'En attente',
            'assigned': 'Assignée',
            'picked_up': 'En cours',
            'delivered': 'Terminée',
            'cancelled': 'Annulée'
        };
        return labels[status] || status;
    }
}
