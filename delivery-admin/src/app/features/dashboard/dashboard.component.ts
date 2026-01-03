import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DeliveryService } from '../deliveries/services/delivery.service';
import { AddDeliveryDialogComponent } from '../deliveries/components/add-delivery-dialog/add-delivery-dialog.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  stats: any;
  isLoading = true;

  constructor(
    private deliveryService: DeliveryService,
    private cd: ChangeDetectorRef,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    console.log('Dashboard: Loading stats...');
    this.isLoading = true;
    this.deliveryService.getStats().subscribe({
      next: (data: any) => {
        console.log('Dashboard: Stats loaded successfully', data);
        this.stats = data;
        this.isLoading = false;
        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Dashboard: Error loading stats', err);
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  refreshStats(): void {
    this.loadStats();
  }

  openAddDeliveryDialog(): void {
    const dialogRef = this.dialog.open(AddDeliveryDialogComponent, {
      width: '600px',
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.refreshStats();
      }
    });
  }
}
