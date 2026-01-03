import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../core/services/theme.service';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
    user = {
        name: 'Admin User',
        email: 'admin@delivery.com',
        role: 'Super Administrateur',
        avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=7367f0&color=fff'
    };

    settings = {
        notifications: true,
        emailAlerts: true,
        darkMode: true,
        autoAssign: false
    };

    constructor(private themeService: ThemeService) { }

    ngOnInit(): void {
        this.settings.darkMode = this.themeService.getTheme() === 'dark';
    }

    toggleSetting(key: keyof typeof this.settings): void {
        const currentValue = this.settings[key];
        if (typeof currentValue === 'boolean') {
            this.settings = { ...this.settings, [key]: !currentValue };

            if (key === 'darkMode') {
                this.themeService.setTheme(this.settings.darkMode ? 'dark' : 'light');
            }
        }
    }

    resetSettings(): void {
        this.settings = {
            notifications: true,
            emailAlerts: true,
            darkMode: true,
            autoAssign: false
        };
        this.themeService.setTheme('dark');
        alert('Paramètres réinitialisés avec succès.');
    }
}
