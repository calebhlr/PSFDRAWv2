import { Injectable } from '@angular/core';
import { Player, Team, BalanceOptions } from '../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class TeamBalancerService {

  private calculateWeight(player: Player, options: BalanceOptions): number {
    let weight = 0;

    // Base skill (0 to 5)
    if (options.useSkill) {
      weight += player.skill * 1.0;
    } else {
      weight += 3; // Assume average if not using skill
    }

    // Position Weight
    if (options.usePosition) {
      const positionWeights: Record<string, number> = {
        'Goleiro': 1.2,
        'Defesa': 1.0,
        'Meio': 1.1,
        'Ataque': 1.3
      };
      weight += (positionWeights[player.position] || 1.0) * 0.7;
    }

    // Fatigue deduction
    if (options.useFatigue) {
      weight -= (player.fatigue || 0) * 0.5;
    }

    return weight;
  }

  balance(players: Player[], teamCount: number, options: BalanceOptions): Team[] {
    // 1. Initialize Teams
    const teams: Team[] = Array.from({ length: teamCount }, (_, i) => ({
      name: `Time ${String.fromCharCode(65 + i)}`, // Time A, Time B...
      players: [],
      totalWeight: 0
    }));

    let goalkeepers: Player[] = [];
    let fieldPlayers: Player[] = [];

    // 2. Separate Players
    if (options.fixedGoalkeepers) {
      goalkeepers = players.filter(p => p.position === 'Goleiro');
      fieldPlayers = players.filter(p => p.position !== 'Goleiro');
    } else {
      fieldPlayers = [...players];
    }

    // 3. Prepare Sort with Jitter (Randomness)
    // We add a small random factor (-0.25 to +0.25) to the sort score.
    // This ensures that players with the exact same skill/stats get shuffled differently each time,
    // and players with very similar stats might swap priority, creating variety without breaking balance.
    const prepareForSort = (list: Player[]) => {
      return list.map(p => {
        const baseWeight = this.calculateWeight(p, options);
        // Random noise between -0.25 and 0.25. Small enough not to overcome a full skill point difference.
        const noise = (Math.random() - 0.5) * 0.5; 
        return {
          player: p,
          sortScore: baseWeight + noise
        };
      }).sort((a, b) => b.sortScore - a.sortScore) // Descending
        .map(item => item.player);
    };

    const sortedGoalkeepers = prepareForSort(goalkeepers);
    const sortedFieldPlayers = prepareForSort(fieldPlayers);

    // 4. Distribute Goalkeepers
    if (options.fixedGoalkeepers) {
      sortedGoalkeepers.forEach((gk, index) => {
        const targetTeamIndex = index % teamCount;
        this.addPlayerToTeam(teams[targetTeamIndex], gk, options);
      });
    }

    // 5. Distribute Field Players (Snake Draft / Greedy Balance)
    sortedFieldPlayers.forEach(player => {
      // Find team with lowest total weight
      // Because we sort teams by weight every iteration, this acts as a dynamic balancer
      let weakestTeam = teams[0];
      
      // Find the team with the strictly lowest weight
      for (let i = 1; i < teams.length; i++) {
        if (teams[i].totalWeight < weakestTeam.totalWeight) {
          weakestTeam = teams[i];
        } else if (teams[i].totalWeight === weakestTeam.totalWeight) {
            // Tie-breaker: fewer players gets priority
            if (teams[i].players.length < weakestTeam.players.length) {
                weakestTeam = teams[i];
            } else if (teams[i].players.length === weakestTeam.players.length) {
                // Second tie-breaker: Random pick to avoid deterministic filling patterns on ties
                if (Math.random() > 0.5) {
                   weakestTeam = teams[i];
                }
            }
        }
      }
      this.addPlayerToTeam(weakestTeam, player, options);
    });

    return teams;
  }

  private addPlayerToTeam(team: Team, player: Player, options: BalanceOptions) {
    team.players.push(player);
    // Note: We use the REAL deterministic weight for the team total, not the random sort score.
    // This ensures the displayed stats are accurate.
    team.totalWeight += this.calculateWeight(player, options);
  }
}