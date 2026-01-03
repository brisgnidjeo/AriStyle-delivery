import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DriverService } from '../../services/driver.service';
import { Driver } from '../../models/driver.model';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AddDriverDialogComponent } from '../../components/add-driver-dialog/add-driver-dialog.component';
import { DeliveryService } from '../../../deliveries/services/delivery.service';

@Component({
  selector: 'app-driver-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatDialogModule],
  template: `
    <div class="detail-container">
      <div class="page-header">
        <button class="btn-back" routerLink="/drivers">
          <i class="material-icons">arrow_back</i>
          Retour
        </button>
        <h1 class="page-title">Profil du Livreur</h1>
      </div>

      <div *ngIf="isLoading" class="loading-state">
        <div class="spinner"></div>
        <p>Chargement du profil...</p>
      </div>

      <div *ngIf="!isLoading && driver" class="profile-grid">
        <!-- Left Column: Basic Info -->
        <div class="card-panel profile-card">
          <div class="profile-header">
            <div class="avatar-large">{{ driver.first_name.charAt(0) }}{{ driver.last_name.charAt(0) }}</div>
            <div class="name-info">
              <h2>{{ driver.first_name }} {{ driver.last_name }}</h2>
              <span class="status-badge" [ngClass]="'status-' + driver.status">
                {{ driver.status === 'active' ? 'Disponible' : (driver.status === 'busy' ? 'Occupé' : 'Inactif') }}
              </span>
            </div>
          </div>

          <div class="info-list">
            <div class="info-item">
              <i class="material-icons">email</i>
              <div>
                <label>Email</label>
                <p>{{ driver.email }}</p>
              </div>
            </div>
            <div class="info-item">
              <i class="material-icons">phone</i>
              <div>
                <label>Téléphone</label>
                <p>{{ driver.phone }}</p>
              </div>
            </div>
            <div class="info-item">
              <i class="material-icons">cake</i>
              <div>
                <label>Membre depuis</label>
                <p>{{ driver?.created_at | date:'dd MMM yyyy' }}</p>
              </div>
            </div>
          </div>

          <div class="card-actions">
            <button class="btn btn-outline" (click)="editDriver()">Modifier le profil</button>
            <button class="btn btn-danger" (click)="deleteDriver()">Supprimer</button>
          </div>
        </div>

        <!-- Right Column: Performance Stats -->
        <div class="stats-column">
          <div class="stats-grid">
            <div class="card-panel stat-box">
              <div class="stat-value">{{ driver.deliveries_completed || 0 }}</div>
              <div class="stat-label">Courses terminées</div>
            </div>
            <div class="card-panel stat-box">
              <div class="stat-value">{{ driver.rating || '4.5' }}</div>
              <div class="stat-label">Note moyenne</div>
            </div>
          </div>

          <div class="card-panel activity-card">
            <h3 class="section-title">Activité Récente</h3>
            <div class="activity-list">
               <div *ngFor="let delivery of deliveries" class="activity-item">
                 <div class="activity-icon delivered">
                    <i class="material-icons">local_shipping</i>
                 </div>
                 <div class="activity-details">
                    <span class="activity-time">{{ delivery.updated_at | date:'dd MMM HH:mm' }}</span>
                    <p class="activity-desc">
                        Livraison #{{ delivery.id }} - <span [class]="'status-' + delivery.status">{{ delivery.status }}</span>
                        <br>
                        <small>{{ delivery.address }}</small>
                    </p>
                 </div>
                 <div class="activity-amount">2 500 FCFA</div>
               </div>
               
               <p *ngIf="deliveries.length === 0" class="empty-text">Aucune activité récente.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-container { padding: 24px; max-width: 1200px; margin: 0 auto; background: var(--bg-body); min-height: 100vh; }
    .page-header { display: flex; align-items: center; gap: 20px; margin-bottom: 30px; }
    .btn-back { background: transparent; border: none; color: var(--primary-color); display: flex; align-items: center; gap: 5px; cursor: pointer; font-weight: 600; }
    .page-title { font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0; }
    
    .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 300px; color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 4px solid rgba(115, 103, 240, 0.1); border-top: 4px solid var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 10px; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

    .profile-grid { display: grid; grid-template-columns: 400px 1fr; gap: 25px; }
    
    .profile-card { padding: 30px; }
    .profile-header { display: flex; align-items: center; gap: 20px; margin-bottom: 35px; }
    .avatar-large { width: 80px; height: 80px; border-radius: 50%; background: var(--primary-color); color: white; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 700; }
    .name-info h2 { font-size: 22px; color: var(--text-main); margin-bottom: 5px; }
    
    .status-badge { padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .status-active { background: rgba(40, 199, 111, 0.2); color: var(--success); }
    .status-inactive { background: rgba(234, 84, 85, 0.2); color: var(--danger); }
    .status-busy { background: rgba(255, 159, 67, 0.2); color: var(--warning); }

    .info-list { display: flex; flex-direction: column; gap: 20px; margin-bottom: 35px; }
    .info-item { display: flex; align-items: center; gap: 15px; color: var(--text-main); }
    .info-item i { color: var(--primary-color); font-size: 20px; }
    .info-item label { display: block; font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .info-item p { margin: 2px 0 0 0; font-weight: 500; }

    .card-actions { display: flex; flex-direction: column; gap: 10px; padding-top: 25px; border-top: 1px solid var(--border-color); }
    .btn { padding: 12px; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; }
    .btn-outline { background: transparent; border: 1px solid var(--border-color); color: var(--text-main); }
    .btn-danger { background: rgba(234, 84, 85, 0.1); color: var(--danger); border: 1px solid var(--danger); }

    .stats-column { display: flex; flex-direction: column; gap: 25px; }
    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; }
    .stat-box { padding: 25px; text-align: center; }
    .stat-value { font-size: 32px; font-weight: 800; color: var(--primary-color); margin-bottom: 5px; }
    .stat-label { font-size: 13px; color: var(--text-muted); font-weight: 500; }

    .activity-card { padding: 25px; flex: 1; }
    .section-title { font-size: 18px; color: var(--text-main); margin-bottom: 20px; }
    .empty-text { text-align: center; color: var(--text-muted); padding: 40px 0; font-style: italic; }
    
    .activity-item { display: flex; align-items: flex-start; gap: 15px; padding: 15px 0; border-bottom: 1px solid var(--border-color); }
    .activity-item:last-child { border-bottom: none; }
    .activity-icon { width: 36px; height: 36px; border-radius: 8px; background: rgba(115, 103, 240, 0.1); color: var(--primary-color); display: flex; align-items: center; justify-content: center; }
    .activity-details { flex: 1; }
    .activity-time { font-size: 11px; color: var(--text-muted); display: block; margin-bottom: 2px; }
    .activity-desc { font-size: 13px; color: var(--text-main); margin: 0; line-height: 1.4; }
    .activity-amount { font-weight: 700; color: var(--success); font-size: 13px; }
  `]
})
export class DriverDetailComponent implements OnInit {
  driver: Driver | null = null;
  deliveries: any[] = []; // Store driver's deliveries
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private driverService: DriverService,
    private deliveryService: DeliveryService, // Inject DeliveryService
    private router: Router,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.loadDriver(id);
  }

  loadDriver(id: number): void {
    this.isLoading = true;

    // Load Driver Details
    this.driverService.getDriver(id).subscribe({
      next: (data) => {
        this.driver = data;
        this.loadDriverDeliveries(id); // Load deliveries after driver
      },
      error: (err) => {
        console.error('Error loading driver details', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadDriverDeliveries(driverId: number): void {
    // We'll use the getAll deliveries and filter by driverId 
    // (Ideally backend should have /api/drivers/:id/deliveries, but filtering works for now)
    this.deliveryService.getDeliveries().subscribe({
      next: (allDeliveries) => {
        if (this.driver) {
          // Filter deliveries for this driver and take last 5
          this.deliveries = allDeliveries
            .filter(d => d.driver && d.driver.id == driverId)
            .sort((a, b) => {
              const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
              const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
              return dateB - dateA;
            })
            .slice(0, 5);
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading deliveries', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  editDriver(): void {
    if (!this.driver) return;

    const dialogRef = this.dialog.open(AddDriverDialogComponent, {
      width: '500px',
      panelClass: 'custom-dialog-container',
      data: this.driver
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.driver) {
        this.loadDriver(this.driver.id);
      }
    });
  }

  deleteDriver(): void {
    if (this.driver && confirm('Supprimer ce livreur ?')) {
      this.driverService.deleteDriver(this.driver.id).subscribe(() => {
        this.router.navigate(['/drivers']);
      });
    }
  }
}
