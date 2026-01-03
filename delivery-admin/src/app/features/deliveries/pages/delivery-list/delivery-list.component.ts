import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeliveryService } from '../../services/delivery.service';
import { Delivery } from '../../models/delivery.model';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AssignDriverDialogComponent } from '../../components/assign-driver-dialog/assign-driver-dialog.component';
import { AddDeliveryDialogComponent } from '../../components/add-delivery-dialog/add-delivery-dialog.component';

@Component({
    selector: 'app-delivery-list',
    standalone: true,
    imports: [CommonModule, MatDialogModule],
    templateUrl: './delivery-list.component.html',
    styleUrls: ['./delivery-list.component.scss']
})
export class DeliveryListComponent implements OnInit {
    deliveries: Delivery[] = [];
    filteredDeliveries: Delivery[] = [];
    selectedStatus: string = 'all';
    searchTerm: string = '';
    loading: boolean = false;

    statusFilters = [
        { label: 'Toutes', value: 'all' },
        { label: 'En attente', value: 'pending' },
        { label: 'Assignées', value: 'assigned' },
        { label: 'En cours', value: 'picked_up' },
        { label: 'Livrées', value: 'delivered' }
    ];

    constructor(
        private deliveryService: DeliveryService,
        private dialog: MatDialog,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loadDeliveries();
    }

    loadDeliveries(): void {
        console.log('DeliveryList: Loading deliveries...');
        this.loading = true;
        this.deliveryService.getDeliveries().subscribe({
            next: (data) => {
                console.log('DeliveryList: Deliveries loaded', data);
                this.deliveries = data;
                this.applyFilters();
                this.loading = false;
                this.cd.detectChanges();
            },
            error: (error) => {
                console.error('DeliveryList: Error loading deliveries', error);
                this.loading = false;
                this.cd.detectChanges();
            }
        });
    }

    applyFilters(): void {
        this.filteredDeliveries = this.deliveries.filter(delivery => {
            const matchesStatus = this.selectedStatus === 'all' || delivery.status === this.selectedStatus;

            const term = this.searchTerm.toLowerCase();
            let matchesSearch = !this.searchTerm ||
                delivery.customer_name.toLowerCase().includes(term) ||
                delivery.address.toLowerCase().includes(term);

            // Also search by driver name if assigned
            if (!matchesSearch && delivery.driver) {
                matchesSearch = delivery.driver.first_name.toLowerCase().includes(term) ||
                    delivery.driver.last_name.toLowerCase().includes(term);
            }

            return matchesStatus && matchesSearch;
        });
    }

    onStatusFilterChange(status: string): void {
        this.selectedStatus = status;
        this.applyFilters();
    }

    onSearchChange(event: Event): void {
        const target = event.target as HTMLInputElement;
        this.searchTerm = target.value;
        this.applyFilters();
    }

    getStatusLabel(status: string): string {
        const statusMap: Record<string, string> = {
            'pending': 'En attente',
            'assigned': 'Assignée',
            'picked_up': 'En cours',
            'delivered': 'Livrée',
            'cancelled': 'Annulée'
        };
        return statusMap[status] || status;
    }

    getStatusClass(status: string): string {
        return `status-${status}`;
    }

    openAddDeliveryDialog(): void {
        const dialogRef = this.dialog.open(AddDeliveryDialogComponent, {
            width: '600px',
            panelClass: 'custom-dialog-container'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.loadDeliveries();
            }
        });
    }

    openAssignDialog(delivery: Delivery): void {
        const dialogRef = this.dialog.open(AssignDriverDialogComponent, {
            width: '550px',
            data: { delivery },
            panelClass: 'custom-dialog-container'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.loadDeliveries();
            }
        });
    }
}
