import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { DriverService } from '../drivers/services/driver.service';

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tracking-container">
      <div class="tracking-header">
        <div class="title-section">
          <h2>Suivi GPS en temps réel</h2>
          <p>{{ activeDriversCount }} livreur(s) en ligne</p>
        </div>
        <div class="legend">
          <div class="legend-item"><span class="dot active"></span> Actif</div>
          <div class="legend-item"><span class="dot busy"></span> Occupé</div>
        </div>
      </div>
      
      <div class="map-frame">
        <div id="map"></div>
        <div class="overlay-panel">
          <h3>Livreurs Actifs</h3>
          <div class="driver-list">
            <div *ngFor="let pos of drivers" class="driver-item" (click)="focusOnDriver(pos.driver)">
              <div class="status-indicator" [class]="pos.driver.status"></div>
              <div class="driver-info">
                <span class="name">{{ pos.driver.first_name }} {{ pos.driver.last_name }}</span>
                <span class="location">Lat: {{ pos.latitude | number:'1.4-4' }}, Lng: {{ pos.longitude | number:'1.4-4' }}</span>
              </div>
              <i class="material-icons">my_location</i>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tracking-container {
      height: calc(100vh - 120px);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .tracking-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      h2 { margin: 0; color: var(--text-main); font-weight: 700; }
      p { margin: 5px 0 0 0; color: var(--text-muted); font-size: 0.9rem; }
      
      .legend {
        display: flex;
        gap: 20px;
        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-main);
          font-size: 0.9rem;
          .dot { width: 10px; height: 10px; border-radius: 50%; }
          .dot.active { background: var(--success); }
          .dot.busy { background: var(--warning); }
        }
      }
    }

    .map-frame {
      flex: 1;
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      border: 2px solid var(--border-color);
      
      #map {
        height: 100%;
        width: 100%;
        z-index: 1;
      }
    }

    .overlay-panel {
      position: absolute;
      top: 20px;
      right: 20px;
      width: 280px;
      background: var(--bg-card);
      backdrop-filter: blur(10px);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 20px;
      z-index: 1000;
      max-height: calc(100% - 40px);
      overflow-y: auto;
      
      h3 { margin: 0 0 15px 0; font-size: 1rem; color: var(--primary-color); }
      
      .driver-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      
      .driver-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px;
        background: rgba(var(--primary-color), 0.03);
        border: 1px solid transparent;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;
        
        &:hover { background: rgba(115, 103, 240, 0.1); border-color: var(--primary-color); }
        
        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          &.active { background: var(--success); }
          &.busy { background: var(--warning); }
          &.inactive { background: var(--danger); }
        }
        
        .driver-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          .name { font-size: 0.9rem; font-weight: 600; color: var(--text-main); }
          .location { font-size: 0.75rem; color: var(--text-muted); }
        }
        
        i { font-size: 18px; color: var(--primary-color); opacity: 0.7; }
      }
    }

  `]
})
export class TrackingComponent implements OnInit, OnDestroy {
  private map!: L.Map;
  drivers: any[] = [];
  activeDriversCount = 0;
  private markers: { [key: number]: L.Marker } = {};
  private pollInterval: any;

  constructor(private driverService: DriverService) { }

  ngOnInit(): void {
    this.initMap();
    this.loadDrivers();
    // Simulation of real-time polling
    this.pollInterval = setInterval(() => this.loadDrivers(), 5000);
  }

  ngOnDestroy(): void {
    if (this.pollInterval) clearInterval(this.pollInterval);
  }

  private initMap(): void {
    // Center on Yaoundé, Cameroon
    this.map = L.map('map').setView([3.8480, 11.5021], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Dark mode for map (optional but nice)
    // You can use a specific dark tile layer if available
  }

  private loadDrivers(): void {
    this.driverService.getLatestPositions().subscribe({
      next: (data) => {
        this.drivers = data;
        this.activeDriversCount = data.length;
        this.updateMarkers();
      },
      error: (err) => console.error('Error loading positions', err)
    });
  }

  private updateMarkers(): void {
    this.drivers.forEach(pos => {
      const driver = pos.driver;
      const lat = pos.latitude ? parseFloat(pos.latitude) : 3.8480 + (Math.random() - 0.5) * 0.05;
      const lng = pos.longitude ? parseFloat(pos.longitude) : 11.5021 + (Math.random() - 0.5) * 0.05;

      if (this.markers[driver.id]) {
        this.markers[driver.id].setLatLng([lat, lng]);
      } else {
        const icon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="background-color: ${driver.status === 'active' ? '#28c76f' : '#ff9f43'}; width: 15px; height: 15px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`,
          iconSize: [15, 15],
          iconAnchor: [7.5, 7.5]
        });

        const marker = L.marker([lat, lng], { icon }).addTo(this.map)
          .bindPopup(`${driver.first_name} ${driver.last_name} (${driver.status})`);
        this.markers[driver.id] = marker;
      }
    });
  }

  focusOnDriver(driver: any): void {
    const marker = this.markers[driver.id];
    if (marker) {
      this.map.setView(marker.getLatLng(), 15);
      marker.openPopup();
    }
  }
}
