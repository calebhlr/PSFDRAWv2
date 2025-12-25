import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeComponent } from './components/home/home.component';
import { PlayerListComponent } from './components/player-list/player-list.component';
import { DrawComponent } from './components/draw/draw.component';
import { LandingComponent } from './components/landing/landing.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HomeComponent, PlayerListComponent, DrawComponent, LandingComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  // Changed default view to 'landing'
  currentView = signal<'landing' | 'home' | 'players' | 'draw-setup' | 'draw-result'>('landing');

  navigate(view: string) {
    if (view === 'landing' || view === 'home' || view === 'players' || view === 'draw-setup' || view === 'draw-result') {
       this.currentView.set(view as any);
    }
  }
}