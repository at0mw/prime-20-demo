import { Component } from '@angular/core';
import { Card } from 'primeng/card';

@Component({
  selector: 'app-home',
  imports: [Card],
  template: `
    <div class="p-6">
      <p-card header="Welcome Home">
        <p class="text-surface-600">
          This is the home page of your application. Use the dock menu on the left to navigate.
        </p>
      </p-card>
    </div>
  `
})
export class HomeComponent {}
