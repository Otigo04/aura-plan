
export type EnergyLevel = number; // 0 - 100

export enum TaskType {
  MAIN_QUEST = 'MAIN_QUEST',
  SIDE_QUEST = 'SIDE_QUEST',
  DAILY_QUEST = 'DAILY_QUEST'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  type: TaskType;
  xp: number;
  energyCost: number;
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  maxXp: number;
  streak: number;
  energy: number;
  auraColor: string;
}

export interface Reward {
  id: string;
  name: string;
  unlocked: boolean;
  requirement: string;
  icon: string;
}
