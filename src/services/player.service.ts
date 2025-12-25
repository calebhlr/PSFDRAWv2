import { Injectable, signal, computed, effect } from '@angular/core';
import { Player, Position } from '../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class PlayerService {
  private readonly STORAGE_KEY = 'psf_players_v1';
  
  // Initialize from LocalStorage or empty array
  private loadInitialState(): Player[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse players', e);
      }
    }
    // Default dummy data for first run
    return [
      { id: '1', name: 'Juca', skill: 4, position: 'Ataque', fatigue: 0, isPresent: true },
      { id: '2', name: 'Betão', skill: 5, position: 'Goleiro', fatigue: 0, isPresent: true },
      { id: '3', name: 'Carlinhos', skill: 2, position: 'Defesa', fatigue: 0, isPresent: true },
      { id: '4', name: 'Davi', skill: 3, position: 'Meio', fatigue: 0, isPresent: true },
      { id: '5', name: 'Edson', skill: 4, position: 'Ataque', fatigue: 2, isPresent: true },
      { id: '6', name: 'Fabio', skill: 3, position: 'Defesa', fatigue: 0, isPresent: true },
      { id: '7', name: 'Gerson', skill: 5, position: 'Meio', fatigue: 0, isPresent: true },
      { id: '8', name: 'Hugo', skill: 1, position: 'Goleiro', fatigue: 0, isPresent: true },
      { id: '9', name: 'Igor', skill: 3, position: 'Ataque', fatigue: 0, isPresent: true },
      { id: '10', name: 'Joao', skill: 4, position: 'Defesa', fatigue: 0, isPresent: true },
    ];
  }

  // State
  private playersSignal = signal<Player[]>(this.loadInitialState());

  readonly players = this.playersSignal.asReadonly();
  
  readonly presentPlayers = computed(() => 
    this.playersSignal().filter(p => p.isPresent)
  );

  constructor() {
    // Persist on change
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.playersSignal()));
    });
  }

  addPlayer(player: Omit<Player, 'id'>) {
    const newPlayer: Player = {
      ...player,
      id: crypto.randomUUID()
    };
    this.playersSignal.update(list => [...list, newPlayer]);
  }

  updatePlayer(updatedPlayer: Player) {
    this.playersSignal.update(list => 
      list.map(p => p.id === updatedPlayer.id ? updatedPlayer : p)
    );
  }

  removePlayer(id: string) {
    this.playersSignal.update(list => list.filter(p => p.id !== id));
  }

  togglePresence(id: string) {
    this.playersSignal.update(list => 
      list.map(p => p.id === id ? { ...p, isPresent: !p.isPresent } : p)
    );
  }

  toggleAllPresence(isPresent: boolean) {
    this.playersSignal.update(list => list.map(p => ({ ...p, isPresent })));
  }
}