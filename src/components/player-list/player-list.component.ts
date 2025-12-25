import { Component, inject, signal, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PlayerService } from '../../services/player.service';
import { Player, Position } from '../../models/player.model';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './player-list.component.html',
  styles: [`
    /* Custom Range Slider Styling */
    input[type=range] {
      -webkit-appearance: none; 
      width: 100%;
      background: transparent; 
      height: 40px; /* Click area */
      cursor: pointer;
    }
    
    input[type=range]:focus {
      outline: none;
    }

    /* WEBKIT (Chrome, Safari, Edge) */
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none;
      height: 24px; /* Reverted to smaller size */
      width: 24px;
      border-radius: 50%;
      background: #ffffff;
      border: 3px solid #000000;
      cursor: grab;
      /* 
         Alignment Logic: (TrackHeight - ThumbHeight) / 2
         Track is visually h-4 (16px). Thumb is 24px.
         (16 - 24) / 2 = -4px
      */
      margin-top: -4px; 
      box-shadow: 2px 2px 0px 0px #000000;
      transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      z-index: 20;
    }

    input[type=range]:active::-webkit-slider-thumb {
      transform: scale(0.95) translate(1px, 1px);
      box-shadow: 1px 1px 0px 0px #000000;
      cursor: grabbing;
    }

    input[type=range]::-webkit-slider-runnable-track {
      width: 100%;
      height: 16px; /* Matches visual h-4 class */
      cursor: pointer;
      background: transparent;
      border: none;
    }

    /* MOZILLA (Firefox) */
    input[type=range]::-moz-range-thumb {
      height: 24px;
      width: 24px;
      border-radius: 50%;
      background: #ffffff;
      border: 3px solid #000000;
      cursor: grab;
      box-shadow: 2px 2px 0px 0px #000000;
      transition: all 0.1s ease;
    }
    
    input[type=range]:active::-moz-range-thumb {
      transform: scale(0.95) translate(1px, 1px);
      box-shadow: 1px 1px 0px 0px #000000;
      cursor: grabbing;
    }
  `]
})
export class PlayerListComponent {
  private playerService = inject(PlayerService);
  private fb = inject(FormBuilder);

  navigate = output<string>();

  players = this.playerService.players;
  
  // Computed signals for separation
  goalkeepers = computed(() => this.players().filter(p => p.position === 'Goleiro'));
  fieldPlayers = computed(() => this.players().filter(p => p.position !== 'Goleiro'));

  viewState = signal<'list' | 'form'>('list');
  editingId = signal<string | null>(null);

  positions: {id: Position, label: string, icon: string}[] = [
    {
      id: 'Goleiro', 
      label: 'Goleiro',
      icon: 'M18 10.5V6a3 3 0 0 0-3-3h-1V2.5a1.5 1.5 0 0 0-3 0V3h-1v-.5a1.5 1.5 0 0 0-3 0V3h-1a3 3 0 0 0-3 3v4.5a3 3 0 0 0-1 2.38V18a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-5.12a3 3 0 0 0-1-2.38z' 
    },
    {
      id: 'Defesa', 
      label: 'Defensor',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' // Shield check-like
    },
    {
      id: 'Meio', 
      label: 'Meia',
      icon: 'M13 10V3L4 14h7v7l9-11h-7z' // Lightning bolt
    },
    {
      id: 'Ataque', 
      label: 'Atacante',
      icon: 'M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm-1-13h2v6h-2zm0 8h2v2h-2z' // Target/Goal focus (changed for variety)
    }
  ];

  playerForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    skill: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
    position: ['Meio', Validators.required],
    fatigue: [0]
  });

  goBack() {
    if (this.viewState() === 'form') {
      this.viewState.set('list');
    } else {
      this.navigate.emit('home');
    }
  }

  startAdd() {
    this.editingId.set(null);
    this.playerForm.reset({ skill: 3, position: 'Meio', fatigue: 0 });
    this.viewState.set('form');
  }

  startEdit(player: Player) {
    this.editingId.set(player.id);
    this.playerForm.patchValue({
      name: player.name,
      skill: player.skill,
      position: player.position,
      fatigue: player.fatigue
    });
    this.viewState.set('form');
  }

  savePlayer() {
    if (this.playerForm.invalid) return;

    const formVal = this.playerForm.value;
    const playerPayload = {
      name: formVal.name,
      skill: formVal.skill,
      position: formVal.position as Position,
      fatigue: formVal.fatigue,
      isPresent: true 
    };

    if (this.editingId()) {
      this.playerService.updatePlayer({ ...playerPayload, id: this.editingId()!, isPresent: true });
    } else {
      this.playerService.addPlayer(playerPayload);
    }
    this.viewState.set('list');
  }

  deletePlayer(id: string) {
    if(confirm('Excluir este jogador?')) {
      this.playerService.removePlayer(id);
    }
  }

  setSkill(stars: number) {
    this.playerForm.get('skill')?.setValue(stars);
  }

  setPosition(pos: string) {
    this.playerForm.get('position')?.setValue(pos);
  }

  getIcon(pos: string) {
    // Fallback specific icons for the grid display if needed, or reuse the list
    if (pos === 'Defesa') return 'M11.567 1.258a2.97 2.97 0 012.866 0l5.88 3.093c1.077.567 1.687 1.769 1.487 2.981-1.076 6.54-5.358 12.336-10.233 14.54a2.984 2.984 0 01-2.446 0C4.246 19.668-.036 13.872 1.04 7.332c.2-1.212.81-2.414 1.887-2.981l5.88-3.093a2.97 2.97 0 012.76 0z';
    if (pos === 'Meio') return 'M16.5 3.75V2.85c0-.663-.496-1.127-1.054-1.272a15.772 15.772 0 00-6.892 0C7.996 1.723 7.5 2.187 7.5 2.85v.9c0 .414-.336.75-.75.75h-2.1a.75.75 0 00-.75.75v3.665c0 .245.118.475.317.62l1.65 1.2a.75.75 0 01.308.606V19.5a1.5 1.5 0 001.5 1.5h8.65a1.5 1.5 0 001.5-1.5v-8.16a.75.75 0 01.308-.604l1.65-1.201a.75.75 0 00.317-.62V4.5a.75.75 0 00-.75-.75h-2.1a.75.75 0 00-.75-.75z';
    if (pos === 'Ataque') return 'M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25z';
    return this.positions.find(p => p.id === pos)?.icon;
  }

  // Helpers for Fatigue UI
  getFatigueColor(value: number): string {
    if (value <= 2) return 'bg-green-500';
    if (value <= 5) return 'bg-yellow-400';
    if (value <= 8) return 'bg-orange-500';
    return 'bg-red-600';
  }

  getFatigueLabel(value: number): string {
    if (value === 0) return '100% Inteiro';
    if (value <= 3) return 'Levemente Cansado';
    if (value <= 6) return 'Cansado';
    if (value <= 8) return 'Exausto';
    return 'Lesionado / Morto';
  }
}