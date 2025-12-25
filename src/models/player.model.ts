export type Position = 'Goleiro' | 'Defesa' | 'Meio' | 'Ataque';

export interface Player {
  id: string;
  name: string;
  skill: number; // 1 to 5
  position: Position;
  fatigue: number; // 0 to 10
  isPresent: boolean;
}

export interface Team {
  name: string;
  players: Player[];
  totalWeight: number;
}

export interface BalanceOptions {
  useSkill: boolean;
  usePosition: boolean;
  useFatigue: boolean;
  fixedGoalkeepers: boolean;
  teamNameType: 'Automatic' | 'Custom' | 'AI';
}