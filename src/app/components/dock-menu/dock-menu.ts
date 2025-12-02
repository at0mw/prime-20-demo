import { Component, computed, inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Dock } from 'primeng/dock';
import { MenuItem } from 'primeng/api';
import { filter, map, startWith } from 'rxjs';

@Component({
  selector: 'app-dock-menu',
  imports: [Dock],
  template: `
    <p-dock [model]="menuItems()" position="left" />
  `,
  styles: [`
    :host ::ng-deep .p-dock {
      position: fixed;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      z-index: 1000;
    }
    :host ::ng-deep .p-dock-list-container {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border-radius: 8px;
      padding: 0.5rem;
    }
    :host ::ng-deep .p-dock-item {
      padding: 0.5rem;
    }
    :host ::ng-deep .p-dock-item-link {
      width: 3rem;
      height: 3rem;
      cursor: pointer;
    }
    :host ::ng-deep .p-dock-item.active-route .p-dock-item-link {
      background: var(--p-primary-color);
      border-radius: 8px;
    }
  `]
})
export class DockMenuComponent {
  private router = inject(Router);

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url)
    )
  );

  menuItems = computed<MenuItem[]>(() => {
    const url = this.currentUrl();
    return [
      {
        label: 'Home',
        icon: 'pi pi-home',
        styleClass: url?.startsWith('/home') ? 'active-route' : '',
        command: () => this.router.navigate(['/home'])
      },
      {
        label: 'Settings',
        icon: 'pi pi-cog',
        styleClass: url?.startsWith('/settings') ? 'active-route' : '',
        command: () => this.router.navigate(['/settings'])
      },
      {
        label: 'Weather',
        icon: 'pi pi-cloud',
        styleClass: url?.startsWith('/weather') ? 'active-route' : '',
        command: () => this.router.navigate(['/weather'])
      }
    ];
  });
}
