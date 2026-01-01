
import { Task, TaskType, UserProfile, Reward } from './types';

export const INITIAL_USER: UserProfile = {
  name: "Yakup",
  level: 12,
  xp: 1450,
  maxXp: 2500,
  streak: 7,
  energy: 82,
  auraColor: "from-orange-500 to-amber-400"
};

export const INITIAL_TASKS: Task[] = [
  {
    id: "1",
    title: "Deep Work: Automatisierungstool",
    description: "Fokus-Session für Backend-Logik der KMU-App",
    completed: false,
    type: TaskType.MAIN_QUEST,
    xp: 500,
    energyCost: 40
  },
  {
    id: "2",
    title: "Netzwerk-Check-in",
    description: "Antworten an potenzielle Neukunden auf LinkedIn",
    completed: true,
    type: TaskType.DAILY_QUEST,
    xp: 50,
    energyCost: 10
  },
  {
    id: "3",
    title: "Design Review AuraPlan",
    description: "Mockups für Mobile-View finalisieren",
    completed: false,
    type: TaskType.SIDE_QUEST,
    xp: 150,
    energyCost: 20
  }
];

export const REWARDS: Reward[] = [
  { id: "r1", name: "Cyber-Neon Theme", unlocked: true, requirement: "Level 10", icon: "✨" },
  { id: "r2", name: "Midnight Void", unlocked: false, requirement: "Level 15", icon: "🌌" },
  { id: "r3", name: "Solar Flare", unlocked: false, requirement: "30-Day Streak", icon: "🔥" }
];
