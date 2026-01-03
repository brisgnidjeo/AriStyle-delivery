import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar-container">
      <div class="brand-area">
        <h1 class="brand-text">Ari<span class="highlight">Style</span></h1>
      </div>

      <div class="user-widget">
        <div class="avatar-circle">
           <span>A</span> <!-- Initial only, no photo -->
        </div>
        <div class="info">
          <span class="name">Admin</span>
          <span class="role">Superviseur</span>
        </div>
      </div>

      <div class="nav-section">
        <span class="section-title">Menu Principal</span>
        
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <i class="material-icons">dashboard</i>
          <span>Tableau de bord</span>
        </a>
      </div>

      <div class="nav-section">
        <span class="section-title">Gestion</span>

        <!-- Drivers -->
        <a routerLink="/drivers" routerLinkActive="active" class="nav-item">
          <i class="material-icons">sports_motorsports</i>
          <span>Livreurs</span>
        </a>

        <!-- Deliveries -->
        <a routerLink="/deliveries" routerLinkActive="active" class="nav-item">
          <i class="material-icons">local_shipping</i>
          <span>Livraisons</span>
        </a>

        <!-- Orders -->
        <a routerLink="/orders" routerLinkActive="active" class="nav-item">
          <i class="material-icons">inventory_2</i>
          <span>Commandes</span>
        </a>

        <!-- Tracking -->
        <a routerLink="/tracking" routerLinkActive="active" class="nav-item">
          <i class="material-icons">location_on</i>
          <span>Suivi GPS</span>
        </a>
      </div>
      
      <div class="nav-section footer-nav">
        <a routerLink="/settings" routerLinkActive="active" class="nav-item">
            <i class="material-icons">settings</i>
            <span>Paramètres</span>
        </a>
      </div>

    </aside>
  `,
  styles: [`
    .sidebar-container {
      height: 100%;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border-light);
      display: flex;
      flex-direction: column;
      padding: 20px;
    }

    .brand-area {
      padding: 10px 10px 30px 10px;
      text-align: center;
      
      .brand-text {
        font-size: 1.8rem;
        font-weight: 800;
        color: var(--text-main);
        letter-spacing: 1px;
        transition: transform 0.3s ease;
        
        &:hover {
          transform: scale(1.05); /* Floating effect on logo too */
        }

        .highlight { color: var(--primary-color); }
      }
    }

    .user-widget {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 15px;
      background: rgba(255,255,255,0.03);
      border-radius: var(--radius-md);
      margin-bottom: 30px;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(255,255,255,0.06);
        transform: translateY(-3px); /* Floating user widget */
      }

      .avatar-circle {
        width: 45px;
        height: 45px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1.2rem;
        color: white;
        box-shadow: 0 4px 10px rgba(0,0,0,0.2);
      }

      .info {
        display: flex;
        flex-direction: column;
        .name { font-weight: 600; font-size: 0.95rem; color: var(--text-main); }
        .role { font-size: 0.75rem; color: var(--text-muted); }
      }
    }

    .nav-section {
      margin-bottom: 25px;

      .section-title {
        display: block;
        font-size: 0.75rem;
        text-transform: uppercase;
        color: var(--text-muted);
        margin-bottom: 10px;
        padding-left: 10px;
        letter-spacing: 0.5px;
      }
    }

    .nav-item {
      display: flex;
      align-items: center;
      padding: 12px 15px;
      margin-bottom: 5px;
      border-radius: var(--radius-sm);
      color: var(--text-muted);
      text-decoration: none;
      transition: all 0.3s ease;
      font-weight: 500;

      i { font-size: 20px; margin-right: 15px; }

      &:hover {
        background: rgba(255,255,255,0.05);
        color: var(--text-main);
        transform: translateX(5px); /* Slide float */
      }

      &.active {
        background: linear-gradient(90deg, rgba(115, 103, 240, 0.15), transparent);
        color: var(--primary-color);
        border-left: 3px solid var(--primary-color);
        i { color: var(--primary-color); }
      }
    }
  `]
})
export class SidebarComponent { }
