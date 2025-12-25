import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlayerService } from '../../services/player.service';
import { TeamBalancerService } from '../../services/team-balancer.service';
import { Team, BalanceOptions, Position, Player } from '../../models/player.model';
import { GoogleGenAI, Type } from "@google/genai";

@Component({
  selector: 'app-draw',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './draw.component.html'
})
export class DrawComponent {
  private playerService = inject(PlayerService);
  private balancer = inject(TeamBalancerService);

  navigate = output<string>();

  viewState = signal<'setup' | 'result'>('setup');
  
  // Config State
  numberOfTeams = signal(2);
  options = signal<BalanceOptions>({
    useSkill: true,
    usePosition: true,
    useFatigue: false,
    fixedGoalkeepers: true,
    teamNameType: 'Automatic'
  });

  teams = signal<Team[] | null>(null);
  isLoading = signal(false);

  // Position Icons (SVG Paths)
  private positionIcons: Record<string, string> = {
    'Goleiro': 'M18 10.5V6a3 3 0 0 0-3-3h-1V2.5a1.5 1.5 0 0 0-3 0V3h-1v-.5a1.5 1.5 0 0 0-3 0V3h-1a3 3 0 0 0-3 3v4.5a3 3 0 0 0-1 2.38V18a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-5.12a3 3 0 0 0-1-2.38z',
    'Defesa': 'M11.567 1.258a2.97 2.97 0 012.866 0l5.88 3.093c1.077.567 1.687 1.769 1.487 2.981-1.076 6.54-5.358 12.336-10.233 14.54a2.984 2.984 0 01-2.446 0C4.246 19.668-.036 13.872 1.04 7.332c.2-1.212.81-2.414 1.887-2.981l5.88-3.093a2.97 2.97 0 012.76 0z',
    'Meio': 'M16.5 3.75V2.85c0-.663-.496-1.127-1.054-1.272a15.772 15.772 0 00-6.892 0C7.996 1.723 7.5 2.187 7.5 2.85v.9c0 .414-.336.75-.75.75h-2.1a.75.75 0 00-.75.75v3.665c0 .245.118.475.317.62l1.65 1.2a.75.75 0 01.308.606V19.5a1.5 1.5 0 001.5 1.5h8.65a1.5 1.5 0 001.5-1.5v-8.16a.75.75 0 01.308-.604l1.65-1.201a.75.75 0 00.317-.62V4.5a.75.75 0 00-.75-.75h-2.1a.75.75 0 00-.75-.75z',
    'Ataque': 'M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25z'
  };

  setTeams(n: number) {
    this.numberOfTeams.set(n);
  }

  toggleOption(key: keyof Omit<BalanceOptions, 'teamNameType'>) {
    this.options.update(o => ({ ...o, [key]: !o[key] }));
  }

  setTeamNameType(type: 'Automatic' | 'Custom' | 'AI') {
    this.options.update(o => ({ ...o, teamNameType: type }));
  }

  goBack() {
    if (this.viewState() === 'result') {
      this.viewState.set('setup');
    } else {
      this.navigate.emit('home');
    }
  }

  async executeDraw() {
    const presentPlayers = this.playerService.presentPlayers();
    if (presentPlayers.length < 2) {
      alert('Adicione pelo menos 2 jogadores para realizar um sorteio');
      return;
    }

    this.isLoading.set(true);
    
    // 1. Balance
    const result = this.balancer.balance(presentPlayers, this.numberOfTeams(), this.options());
    
    // 2. Handle Team Names
    if (this.options().teamNameType === 'AI') {
      await this.generateAiNames(result);
    }

    this.teams.set(result);
    this.isLoading.set(false);
    this.viewState.set('result');
  }

  async generateAiNames(teams: Team[]) {
    try {
      // Access API Key from environment variable
      const apiKey = process.env['API_KEY'];
      if (!apiKey) {
         console.warn("No API Key found, skipping AI names");
         return;
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Gere ${teams.length} nomes de times de futebol criativos, engraçados e curtos em Português do Brasil (ex: 'Os Pernas de Pau', 'Galácticos da Várzea').`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING
            }
          }
        }
      });

      if (response.text) {
        const names = JSON.parse(response.text) as string[];
        if (Array.isArray(names)) {
           teams.forEach((t, i) => {
             if (names[i]) t.name = names[i];
           });
        }
      }
    } catch (e) {
      console.error("AI Generation failed", e);
      // Fallback: Keep default names (Time A, Time B) if AI fails
    }
  }

  resetDraw() {
    this.teams.set(null);
    this.viewState.set('setup');
  }

  shareWhatsApp() {
    const teamsList = this.teams();
    if (!teamsList) return;

    let text = `⚽ *PSF - Times Sorteados* ⚽\n\n`;
    teamsList.forEach(team => {
      text += `*${team.name}*\n`;
      team.players.forEach(p => text += `• ${p.name}\n`);
      text += `\n`;
    });
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  }

  getAverageSkill(team: Team): number {
    if (team.players.length === 0) return 0;
    return team.players.reduce((a, b) => a + b.skill, 0) / team.players.length;
  }

  // Returns a percentage (0-100) where 100 is fully rested (0 fatigue)
  getTeamEnergy(team: Team): number {
    if (team.players.length === 0) return 100;
    
    const totalMaxFatigue = team.players.length * 10; // Max possible fatigue
    const currentTotalFatigue = team.players.reduce((acc, p) => acc + (p.fatigue || 0), 0);
    
    // Invert: Low fatigue = High Energy
    const energy = totalMaxFatigue - currentTotalFatigue;
    return (energy / totalMaxFatigue) * 100;
  }

  getEnergyClass(percentage: number): string {
    if (percentage > 70) return 'bg-[#25D366]'; // Green
    if (percentage > 40) return 'bg-yellow-400'; // Yellow
    return 'bg-red-500'; // Red
  }

  getIcon(pos: string): string {
    return this.positionIcons[pos] || '';
  }

  countPos(team: Team, pos: string): number {
    return team.players.filter(p => p.position === pos).length;
  }
}