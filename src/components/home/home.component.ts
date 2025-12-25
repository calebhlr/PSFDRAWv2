import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayerService } from '../../services/player.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6 flex flex-col h-full bg-white">
      <!-- Header -->
      <div class="flex mb-8">
        <h1 class="text-4xl font-black text-black tracking-tighter uppercase leading-none">
          Sorteio de Times
        </h1>
      </div>

      <!-- Stats Card -->
      <div class="neo-box mb-8 p-6 flex items-center gap-6 bg-white">
        <div class="bg-blue-50 w-20 h-20 border-2 border-black flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-10 h-10 text-blue-600">
             <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
        </div>
        <div>
          <span class="block text-sm text-gray-600 font-medium leading-tight mb-1">Jogadores Cadastrados</span>
          <span class="text-5xl font-extrabold text-black tracking-tighter">{{ playerService.players().length }}</span>
        </div>
      </div>

      <!-- Navigation Buttons -->
      <div class="space-y-4">
        <button (click)="navigate.emit('players')" 
                class="neo-btn bg-white text-black w-full py-5 px-6 rounded-lg text-lg font-bold flex items-center justify-center hover:bg-blue-200 active:bg-blue-300 transition-colors duration-200">
          Gerenciar Jogadores
        </button>

        <button (click)="navigate.emit('draw-setup')" 
                class="neo-btn neo-btn-primary w-full py-5 px-6 rounded-lg text-lg font-bold flex items-center justify-center hover:bg-[#3385FF] active:bg-[#0047b3] transition-colors duration-200">
          Realizar Sorteio
        </button>
      </div>

      <div class="mt-8 text-center text-gray-500 text-sm">
        Adicione pelo menos 2 jogadores para realizar um sorteio
      </div>

      <div class="mt-auto">
        <button class="neo-btn bg-white w-full py-4 text-black font-bold border-2 border-black rounded-lg flex items-center justify-center hover:bg-gray-100 active:bg-gray-200 transition-colors">
          Ver Histórico
        </button>
      </div>
    </div>
  `
})
export class HomeComponent {
  playerService = inject(PlayerService);
  navigate = output<string>();
}