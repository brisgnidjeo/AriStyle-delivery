import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="layout-wrapper">
      <app-sidebar class="sidebar"></app-sidebar>
      <div class="main-content">
        <app-topbar></app-topbar>
        <div class="content-body">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .layout-wrapper {
      display: flex;
      height: 100vh;
      width: 100%;
      background-color: var(--bg-body);
    }
    .sidebar {
      width: 260px;
      flex-shrink: 0;
      transition: width 0.3s ease;
    }
    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .content-body {
      flex: 1;
      overflow-y: auto;
      padding: 1.5rem;
      position: relative;
    }
  `]
})
export class MainLayoutComponent { }
