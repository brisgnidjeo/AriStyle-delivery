import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DriverService } from '../../services/driver.service';
import { Driver } from '../../models/driver.model';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AddDriverDialogComponent } from '../../components/add-driver-dialog/add-driver-dialog.component';

@Component({
    selector: 'app-driver-list',
    standalone: true,
    imports: [CommonModule, MatDialogModule],
    templateUrl: './driver-list.component.html',
    styleUrl: './driver-list.component.scss'
})
export class DriverListComponent implements OnInit {
    drivers: Driver[] = [];
    isLoading = true;

    constructor(
        private driverService: DriverService,
        private dialog: MatDialog,
        private router: Router,
        private cd: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loadDrivers();
    }

    loadDrivers() {
        this.isLoading = true;
        this.driverService.getDrivers().subscribe({
            next: (data: Driver[]) => {
                this.drivers = data;
                this.isLoading = false;
                this.cd.detectChanges();
            },
            error: (err: any) => {
                console.error('Error loading drivers', err);
                this.isLoading = false;
                this.cd.detectChanges();
            }
        });
    }

    openAddDriverDialog(): void {
        this.openDialog();
    }

    openEditDriverDialog(driver: Driver): void {
        this.openDialog(driver);
    }

    private openDialog(driver?: Driver): void {
        const dialogRef = this.dialog.open(AddDriverDialogComponent, {
            width: '500px',
            panelClass: 'custom-dialog-container',
            data: driver || null
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.loadDrivers();
            }
        });
    }

    deleteDriver(id: number): void {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce livreur ?')) {
            this.driverService.deleteDriver(id).subscribe({
                next: () => {
                    this.loadDrivers();
                },
                error: (err) => console.error('Error deleting driver', err)
            });
        }
    }

    viewDetails(id: number): void {
        this.router.navigate(['/drivers', id]);
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'active': return 'status-active';
            case 'busy': return 'status-busy';
            case 'inactive': return 'status-inactive';
            default: return 'status-inactive';
        }
    }
}

