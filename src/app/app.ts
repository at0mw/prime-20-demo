import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DockMenuComponent } from './components/dock-menu/dock-menu';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DockMenuComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
