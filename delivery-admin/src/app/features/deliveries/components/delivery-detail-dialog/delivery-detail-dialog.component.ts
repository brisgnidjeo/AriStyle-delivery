import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { Delivery } from '../../models/delivery.model';

@Component({
    selector: 'app-delivery-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule],
    template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <h2 class="dialog-title">Détails de la commande #{{ data.delivery.id }}</h2>
        <span class="status-badge" [ngClass]="'status-' + data.delivery.status">
            {{ getStatusLabel(data.delivery.status) }}
        </span>
      </div>
      
      <div class="dialog-content">
        <div class="info-group">
          <label>Client</label>
          <p>{{ data.delivery.customer_name }}</p>
        </div>

        <div class="info-group">
          <label>Adresse de livraison</label>
          <p class="address">{{ data.delivery.address }}</p>
        </div>

        <div class="grid-2">
            <div class="info-group">
                <label>Montant</label>
                <p class="amount">2 500 FCFA</p>
            </div>
            <div class="info-group">
                <label>Date de création</label>
                <p>{{ data.delivery.created_at | date:'dd/MM/yyyy HH:mm' }}</p>
            </div>
        </div>

        <div class="driver-section" *ngIf="data.delivery.driver">
            <label>Livreur assigné</label>
            <div class="driver-card">
                <div class="driver-avatar">{{ data.delivery.driver.first_name.charAt(0) }}</div>
                <div class="driver-info">
                    <p class="driver-name">{{ data.delivery.driver.first_name }} {{ data.delivery.driver.last_name }}</p>
                    <p class="driver-phone">{{ data.delivery.driver.phone }}</p>
                </div>
            </div>
        </div>

        <div class="no-driver" *ngIf="!data.delivery.driver">
            <p>Aucun livreur assigné pour le moment.</p>
        </div>
      </div>

      <div class="dialog-actions">
        <button class="btn btn-primary" (click)="onClose()">Fermer</button>
      </div>
    </div>
  `,
    styles: [`
    .dialog-container {
      background-color: #1a1a1d !important;
      color: #ffffff !important;
      padding: 30px !important;
      min-width: 500px !important;
      border: 1px solid #333 !important;
      border-radius: 12px !important;
      box-shadow: 0 10px 40px rgba(0,0,0,0.5) !important;
    }
    .dialog-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 25px;
        border-bottom: 1px solid #333;
        padding-bottom: 15px;
    }
    .dialog-title {
      font-size: 22px;
      font-weight: bold;
      margin: 0;
      color: #7367f0 !important;
    }
    .status-badge {
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: bold;
        text-transform: uppercase;
    }
    .status-pending { background: rgba(255, 159, 67, 0.2); color: #ff9f43; }
    .status-assigned { background: rgba(0, 207, 232, 0.2); color: #00cfe8; }
    .status-picked_up { background: rgba(115, 103, 240, 0.2); color: #7367f0; }
    .status-delivered { background: rgba(40, 199, 111, 0.2); color: #28c76f; }
    .status-cancelled { background: rgba(234, 84, 85, 0.2); color: #ea5455; }

    .info-group { margin-bottom: 20px; }
    .info-group label { display: block; color: #b6b6b6; font-size: 13px; margin-bottom: 5px; font-weight: 600; text-transform: uppercase; }
    .info-group p { margin: 0; font-size: 16px; color: #e1e1e1; }
    .address { color: #fff !important; font-style: italic; }
    .amount { color: #28c76f !important; font-weight: bold; font-size: 18px !important; }

    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

    .driver-section { margin-top: 20px; padding-top: 20px; border-top: 1px solid #333; }
    .driver-card { display: flex; align-items: center; gap: 15px; background: #282828; padding: 15px; border-radius: 8px; margin-top: 8px; }
    .driver-avatar { width: 40px; height: 40px; background: #7367f0; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 18px; }
    .driver-name { font-weight: bold; margin-bottom: 2px !important; }
    .driver-phone { font-size: 13px !important; color: #b6b6b6 !important; }
    
    .no-driver { margin-top: 20px; padding: 15px; background: rgba(234, 84, 85, 0.1); color: #ea5455; border-radius: 8px; text-align: center; }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 30px;
    }
    .btn-primary {
      background: #7367f0;
      color: #fff;
      padding: 10px 24px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      font-weight: bold;
    }
  `]
})
export class DeliveryDetailDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<DeliveryDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { delivery: Delivery }
    ) { }

    onClose(): void {
        this.dialogRef.close();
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
