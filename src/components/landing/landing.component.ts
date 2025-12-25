import { Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="h-full flex flex-col items-center justify-center p-6 bg-[#FFD700] relative overflow-hidden">
      
      <!-- Decorative Patterns -->
      <div class="absolute top-[-50px] left-[-50px] w-40 h-40 bg-white border-4 border-black rounded-full opacity-50"></div>
      <div class="absolute bottom-[10%] right-[-20px] w-24 h-24 bg-blue-600 border-4 border-black rotate-45"></div>
      <div class="absolute top-[20%] right-[10%] w-8 h-8 bg-black rounded-full"></div>
      <div class="absolute bottom-[20%] left-[10%] w-4 h-4 bg-white border-2 border-black"></div>

      <!-- Main Content -->
      <div class="z-10 flex flex-col items-center w-full max-w-sm">
        
        <!-- Logo Box -->
        <div class="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] mb-10 transform -rotate-3 transition-transform hover:rotate-0 duration-300">
          <svg class="w-24 h-24 text-black" fill="currentColor" viewBox="0 0 24 24">
             <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5l7.51-3.22-7.52-3.22 7.52 3.22z"/>
             <path d="M12 4c-4.41 0-8 3.59-8 8s3.59 8 8 8 8-3.59 8-8-3.59-8-8-8zm0 14.5c-3.59 0-6.5-2.91-6.5-6.5S8.41 5.5 12 5.5s6.5 2.91 6.5 6.5-2.91 6.5-6.5 6.5z"/>
             <circle cx="12" cy="12" r="2.5"/>
             <path d="M6 12h12M12 6v12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>

        <!-- Typography -->
        <h1 class="text-6xl font-black mb-2 tracking-tighter text-black uppercase leading-none drop-shadow-sm text-center">
          PSF<br>DRAW
        </h1>
        
        <div class="bg-black text-white px-4 py-1 mb-12 transform rotate-2 border-2 border-white shadow-lg">
          <p class="text-lg font-bold tracking-widest uppercase">Pelada Sem Fronteiras</p>
        </div>

        <!-- Action Button -->
        <button (click)="enter.emit()" class="w-full neo-btn bg-white text-black text-xl py-5 rounded-lg font-black tracking-wider uppercase border-4 border-black hover:bg-black hover:text-white hover:scale-105 active:scale-95 transition-all duration-200 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
          Entrar em Campo
        </button>

        <p class="mt-8 text-xs font-bold text-black opacity-60 uppercase tracking-widest">
          v1.0 • Powered by Angular
        </p>
      </div>
    </div>
  `
})
export class LandingComponent {
  enter = output<void>();
}