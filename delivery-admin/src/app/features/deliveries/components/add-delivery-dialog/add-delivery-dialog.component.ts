import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DeliveryService } from '../../services/delivery.service';

@Component({
    selector: 'app-add-delivery-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, FormsModule, ReactiveFormsModule],
    template: `
    <div class="dialog-container">
      <h2 class="dialog-title">Nouvelle Livraison</h2>
      
      <form [formGroup]="deliveryForm" (ngSubmit)="onSubmit()">
        <div class="dialog-content">
          <div class="form-group">
            <label for="customer_name">Nom du Client</label>
            <input type="text" id="customer_name" formControlName="customer_name" class="form-control" placeholder="Ex: Jean Dupont">
            <div *ngIf="deliveryForm.get('customer_name')?.touched && deliveryForm.get('customer_name')?.invalid" class="error-text">
              Le nom est requis.
            </div>
          </div>

          <div class="form-group">
            <label for="address">Adresse de Livraison</label>
            <input type="text" id="address" formControlName="address" class="form-control" placeholder="Ex: Bastos, Yaoundé">
            <div *ngIf="deliveryForm.get('address')?.touched && deliveryForm.get('address')?.invalid" class="error-text">
              L'adresse est requise.
            </div>
          </div>

          <div class="form-row">
            <div class="form-group half">
              <label for="lat">Latitude (Optionnel)</label>
              <input type="number" id="lat" formControlName="lat" class="form-control" placeholder="3.8480">
            </div>
            <div class="form-group half">
              <label for="lng">Longitude (Optionnel)</label>
              <input type="number" id="lng" formControlName="lng" class="form-control" placeholder="11.5021">
            </div>
          </div>

          <div *ngIf="error" class="error-message">
            {{ error }}
          </div>
        </div>

        <div class="dialog-actions">
          <button type="button" class="btn btn-cancel" (click)="onCancel()">Annuler</button>
          <button type="submit" class="btn btn-primary" [disabled]="deliveryForm.invalid || isLoading">
            {{ isLoading ? 'Création...' : 'Créer la livraison' }}
          </button>
        </div>
      </form>
    </div>
  `,
    styles: [`
    .dialog-container {
      padding: 24px;
      min-width: 500px;
      background: #1a1a1d;
      color: #e5e7eb;
    }

    .dialog-title {
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 24px 0;
      color: #e5e7eb;
    }

    .dialog-content {
      margin-bottom: 24px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-row {
      display: flex;
      gap: 16px;
    }

    .half {
      flex: 1;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #9ca3af;
      font-size: 14px;
    }

    .form-control {
      width: 100%;
      padding: 12px;
      border: 2px solid #3b3b3f;
      border-radius: 8px;
      background: #0a0a0b;
      color: #e5e7eb;
      font-size: 14px;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #7367f0;
    }

    .error-text {
      color: #ef4444;
      font-size: 12px;
      margin-top: 4px;
    }

    .error-message {
      margin-top: 16px;
      padding: 12px;
      background: rgba(239, 68, 68, 0.2);
      border: 2px solid rgba(239, 68, 68, 0.4);
      border-radius: 8px;
      color: #f87171;
    }

    .dialog-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .btn {
      padding: 10px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      border: none;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-cancel {
      background: transparent;
      border: 2px solid #3b3b3f;
      color: #e5e7eb;
    }

    .btn-cancel:hover {
      border-color: #7367f0;
    }

    .btn-primary {
      background: #7367f0;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #5e50ee;
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class AddDeliveryDialogComponent {
    deliveryForm: FormGroup;
    isLoading = false;
    error = '';

    constructor(
        private fb: FormBuilder,
        private deliveryService: DeliveryService,
        private dialogRef: MatDialogRef<AddDeliveryDialogComponent>
    ) {
        this.deliveryForm = this.fb.group({
            customer_name: ['', Validators.required],
            address: ['', Validators.required],
            lat: [null],
            lng: [null]
        });
    }

    onCancel(): void {
        this.dialogRef.close(false);
    }

    onSubmit(): void {
        if (this.deliveryForm.invalid) return;

        this.isLoading = true;
        this.error = '';

        const deliveryData = this.deliveryForm.value;

        this.deliveryService.createDelivery(deliveryData).subscribe({
            next: (res) => {
                this.isLoading = false;
                this.dialogRef.close(true);
            },
            error: (err) => {
                this.isLoading = false;
                this.error = 'Erreur lors de la création de la livraison.';
                console.error(err);
            }
        });
    }
}
