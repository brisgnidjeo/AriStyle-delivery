import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="topbar">
      <button class="menu-btn" (click)="navigateToSettings()">
        <i class="material-icons">menu</i>
      </button>

      <div class="search-container">
        <i class="material-icons">search</i>
        <input type="text" placeholder="Rechercher...">
      </div>
      
      <div class="actions">
        <!-- Notifications -->
        <button class="action-btn">
          <i class="material-icons">notifications_none</i>
          <span class="badge">4</span>
        </button>
        
        <!-- Theme Toggle -->
        <button class="action-btn" (click)="toggleTheme()">
          <i class="material-icons">{{ theme === 'dark' ? 'light_mode' : 'dark_mode' }}</i>
        </button>

        <!-- Profile Dropdown Trigger -->
        <div class="profile-trigger" (click)="navigateToSettings()">
            <div class="avatar-small">A</div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 30px;
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(10px);
      background: var(--bg-header);
      border-bottom: 1px solid var(--border-color);
    }

    .menu-btn {
      background: transparent;
      color: var(--text-muted);
      margin-right: 20px;
      cursor: pointer;
      &:hover { color: var(--primary-color); }
    }

    .search-container {
      flex: 1;
      max-width: 400px;
      background: rgba(255,255,255,0.05);
      border-radius: var(--radius-lg);
      padding: 8px 15px;
      display: flex;
      align-items: center;
      transition: all 0.3s ease;
      
      input {
        background: transparent;
        border: none;
        color: var(--text-main);
        width: 100%;
        outline: none;
      }
      i { color: var(--text-muted); margin-right: 10px; }
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 15px;

      .action-btn {
        background: transparent;
        color: var(--text-main);
        position: relative;
        padding: 8px;
        border-radius: 50%;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          background: rgba(255,255,255,0.1);
          color: var(--primary-color);
        }

        .badge {
          position: absolute;
          top: 0;
          right: 0;
          background: var(--danger);
          color: white;
          font-size: 10px;
          height: 16px;
          min-width: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }
      }

      .profile-trigger {
        margin-left: 10px;
        cursor: pointer;
        .avatar-small {
            width: 35px;
            height: 35px;
            border-radius: 50%;
            background: var(--primary-color);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }
      }
    }
  `]
})
export class TopbarComponent {
  theme = 'dark';

  constructor(
    private themeService: ThemeService,
    private router: Router
  ) {
    this.theme = this.themeService.getTheme();
  }

  toggleTheme() {
    this.themeService.toggleTheme();
    this.theme = this.themeService.getTheme();
  }

  navigateToSettings() {
    this.router.navigate(['/settings']);
  }
}
