import { Component, signal, inject } from '@angular/core';
import { Card } from 'primeng/card';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-settings',
  imports: [Card, ToggleSwitch, FormsModule],
  template: `
    <div class="p-6">
      <p-card header="Settings">
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <span>Dark Mode</span>
            <p-toggleswitch [(ngModel)]="themeService.darkMode" />
          </div>
          <div class="flex items-center justify-between">
            <span>Notifications</span>
            <p-toggleswitch [(ngModel)]="notifications" />
          </div>
          <div class="flex items-center justify-between">
            <span>Auto-refresh</span>
            <p-toggleswitch [(ngModel)]="autoRefresh" />
          </div>
        </div>
      </p-card>
    </div>
  `
})
export class SettingsComponent {
  themeService = inject(ThemeService);
  notifications = signal(true);
  autoRefresh = signal(false);
}
