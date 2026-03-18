export type Character = {
  id: string;
  name: string;
  color: string;
  cost: number;
  description: string;
  icon?: string;
};

export type UserProgress = {
  unlockedLevel: number;
  completedLevels: number[];
  totalScore: number;
  bestTimes: Record<number, number>; // levelId: timeInSeconds
  unlockedCharacters: string[]; // array of character ids
  selectedCharacter: string; // character id
};

export type UserAccount = {
  username: string;
  password?: string; // Simple local password
  progress: UserProgress;
};

export type Point = {
  x: number;
  y: number;
};

export type MazeCell = {
  x: number;
  y: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited: boolean;
};

export type LevelConfig = {
  id: number;
  rows: number;
  cols: number;
  title: string;
  difficulty: 'Fácil' | 'Médio' | 'Difícil' | 'Extremo';
};
