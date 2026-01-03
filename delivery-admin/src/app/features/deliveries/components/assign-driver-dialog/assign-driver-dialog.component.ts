import { Component, Inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { DriverService } from '../../../drivers/services/driver.service';
import { DeliveryService } from '../../services/delivery.service';
import { Driver } from '../../../drivers/models/driver.model';
import { Delivery } from '../../models/delivery.model';

@Component({
  selector: 'app-assign-driver-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, FormsModule],
  template: `
    <div class="dialog-container">
      <h2 class="dialog-title">Assigner un livreur</h2>
      
      <div class="dialog-content">
        <div class="delivery-info">
          <h3>Livraison #{{ data.delivery.id }}</h3>
          <p>{{ data.delivery.customer_name }}</p>
          <p class="address">{{ data.delivery.address }}</p>
        </div>

        <div class="driver-selection">
          <label>Sélectionner un livreur</label>
          
          <div *ngIf="isLoadingDrivers" class="loading-state">
            <div class="spinner"></div>
            <p>Chargement des livreurs...</p>
          </div>
          
          <select *ngIf="!isLoadingDrivers" [(ngModel)]="selectedDriverId" class="driver-select">
            <option [value]="null">-- Choisir un livreur --</option>
            <option *ngFor="let driver of availableDrivers" [value]="driver.id">
              {{ driver.first_name }} {{ driver.last_name }} ({{ driver.status }})
            </option>
          </select>
        </div>

        <div *ngIf="error" class="error-message">
          {{ error }}
        </div>
      </div>

      <div class="dialog-actions">
        <button class="btn btn-cancel" (click)="onCancel()">Annuler</button>
        <button class="btn btn-primary" (click)="onAssign()" [disabled]="!selectedDriverId || isLoading || isLoadingDrivers">
          {{ isLoading ? 'Assignation...' : 'Assigner' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* FORCE HIGH CONTRAST DARK MODE STYLES */
    .dialog-container {
      background-color: #1a1a1d !important;
      color: #ffffff !important;
      padding: 30px !important;
      min-width: 450px !important;
      border: 1px solid #333 !important;
      border-radius: 12px !important;
      box-shadow: 0 10px 40px rgba(0,0,0,0.5) !important;
    }
    .dialog-title {
      font-size: 24px;
      font-weight: bold;
      margin: 0 0 20px 0;
      color: #7367f0 !important;
    }
    .delivery-info {
      background: #282828;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .driver-select {
      width: 100%;
      padding: 12px;
      margin-top: 10px;
      background: #000;
      color: #fff;
      border: 1px solid #555;
      border-radius: 6px;
      font-size: 16px;
    }
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 15px;
      margin-top: 30px;
    }
    .btn {
      padding: 12px 24px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      font-weight: bold;
      font-size: 14px;
    }
    .btn-cancel {
      background: #444;
      color: #fff;
    }
    .btn-primary {
      background: #7367f0;
      color: #fff;
    }
    .btn-primary:disabled {
      opacity: 0.5;
    }
    .error-message {
      color: #ea5455;
      margin-top: 10px;
      background: rgba(234,84,85,0.1);
      padding: 10px;
      border-radius: 4px;
    }
  `]
})
export class AssignDriverDialogComponent {
  availableDrivers: Driver[] = [];
  selectedDriverId: number | null = null;
  isLoading = false;
  isLoadingDrivers = true;
  error = '';

  constructor(
    public dialogRef: MatDialogRef<AssignDriverDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { delivery: Delivery },
    private driverService: DriverService,
    private deliveryService: DeliveryService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadDrivers();
  }

  loadDrivers(): void {
    this.isLoadingDrivers = true;
    this.error = '';

    this.driverService.getDrivers().subscribe({
      next: (drivers) => {
        // Filtre 'loose' pour la sécurité (suppression logicielle ou pas)
        this.availableDrivers = drivers.filter(d => !d.deleted_at);
        this.isLoadingDrivers = false;

        if (this.availableDrivers.length === 0) {
          this.error = 'Aucun livreur disponible.';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.error = 'Erreur chargement livreurs (Backend HS?)';
        this.isLoadingDrivers = false;
        this.cdr.detectChanges();
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onAssign(): void {
    if (!this.selectedDriverId) return;
    this.isLoading = true;

    this.deliveryService.assignDriver(this.data.delivery.id, this.selectedDriverId).subscribe({
      next: () => {
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.error = 'Erreur assignation';
        this.isLoading = false;
      }
    });
  }
}
