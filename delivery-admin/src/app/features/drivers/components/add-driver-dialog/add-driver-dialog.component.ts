import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DriverService } from '../../services/driver.service';
import { Driver } from '../../models/driver.model';

@Component({
  selector: 'app-add-driver-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="dialog-container">
      <h2 class="dialog-title">{{ isEdit ? 'Modifier le livreur' : 'Ajouter un nouveau livreur' }}</h2>
      
      <form [formGroup]="driverForm" (ngSubmit)="onSubmit()" class="dialog-content">
        <div class="form-grid">
          <div class="form-group">
            <label>Prénom</label>
            <input type="text" formControlName="first_name" placeholder="Ex: Jean">
            <span class="error" *ngIf="driverForm.get('first_name')?.touched && driverForm.get('first_name')?.invalid">requis</span>
          </div>

          <div class="form-group">
            <label>Nom</label>
            <input type="text" formControlName="last_name" placeholder="Ex: Dupont">
          </div>

          <div class="form-group full-width">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="jean.dupont@example.com">
          </div>

          <div class="form-group full-width">
            <label>Téléphone</label>
            <input type="text" formControlName="phone" placeholder="+237 600 000 000">
          </div>
          
          <div class="form-group full-width" *ngIf="isEdit">
            <label>Statut</label>
            <select formControlName="status" class="status-select">
              <option value="active">Actif</option>
              <option value="busy">Occupé</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
        </div>

        <div *ngIf="errorMessage" class="error-box">
          {{ errorMessage }}
        </div>

        <div class="dialog-actions">
          <button type="button" class="btn btn-cancel" (click)="onCancel()" [disabled]="isLoading">Annuler</button>
          <button type="submit" class="btn btn-primary" [disabled]="driverForm.invalid || isLoading">
            {{ isLoading ? (isEdit ? 'Mise à jour...' : 'Création...') : (isEdit ? 'Mettre à jour' : 'Créer le livreur') }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .dialog-container { padding: 24px; background: var(--bg-card); color: var(--text-main); min-width: 450px; }
    .dialog-title { font-size: 22px; font-weight: 700; margin-bottom: 24px; color: var(--primary-color); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; &.full-width { grid-column: span 2; }
      label { font-size: 14px; font-weight: 600; color: var(--text-muted); }
      input, select { background: var(--bg-body); border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; color: var(--text-main); font-size: 14px; }
      input:focus, select:focus { outline: none; border-color: var(--primary-color); }
      .error { color: var(--danger); font-size: 11px; }
      .status-select { cursor: pointer; }
    }
    .error-box { background: rgba(234, 84, 85, 0.1); border: 1px solid var(--danger); color: var(--danger); padding: 12px; border-radius: 8px; margin-bottom: 20px; font-size: 13px; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 12px; border-top: 1px solid var(--border-color); padding-top: 20px; }
    .btn { padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; }
    .btn-cancel { background: transparent; border: 1px solid var(--border-color); color: var(--text-muted); }
    .btn-primary { background: var(--primary-color); color: white; &:disabled { opacity: 0.5; } }
  `]
})
export class AddDriverDialogComponent implements OnInit {
  driverForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    private driverService: DriverService,
    private dialogRef: MatDialogRef<AddDriverDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Driver | null
  ) {
    this.isEdit = !!data;
    this.driverForm = this.fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      status: ['active']
    });
  }

  ngOnInit(): void {
    if (this.isEdit && this.data) {
      this.driverForm.patchValue({
        first_name: this.data.first_name,
        last_name: this.data.last_name,
        email: this.data.email,
        phone: this.data.phone,
        status: this.data.status
      });
    }
  }

  onSubmit(): void {
    if (this.driverForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const obs = this.isEdit && this.data
        ? this.driverService.updateDriver(this.data.id, this.driverForm.value)
        : this.driverService.createDriver(this.driverForm.value);

      obs.subscribe({
        next: () => { this.isLoading = false; this.dialogRef.close(true); },
        error: (err: any) => {
          this.isLoading = false;
          this.errorMessage = this.isEdit
            ? 'Erreur lors de la mise à jour du livreur.'
            : 'Erreur lors de la création du livreur. L\'email est peut-être déjà utilisé.';
          console.error(err);
        }
      });
    }
  }

  onCancel(): void { this.dialogRef.close(false); }
}
