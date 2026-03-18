import { LevelConfig, Character } from './types';

export const LEVELS: LevelConfig[] = [
  { id: 1, rows: 5, cols: 5, title: "Início Rápido", difficulty: 'Fácil' },
  { id: 2, rows: 7, cols: 7, title: "Caminho Curto", difficulty: 'Fácil' },
  { id: 3, rows: 10, cols: 10, title: "Desafio Simples", difficulty: 'Médio' },
  { id: 4, rows: 12, cols: 12, title: "Labirinto Médio", difficulty: 'Médio' },
  { id: 5, rows: 15, cols: 15, title: "Perda de Tempo", difficulty: 'Médio' },
  { id: 6, rows: 18, cols: 18, title: "Complexidade", difficulty: 'Difícil' },
  { id: 7, rows: 20, cols: 20, title: "Mestre do Labirinto", difficulty: 'Difícil' },
  { id: 8, rows: 22, cols: 22, title: "O Grande Nó", difficulty: 'Difícil' },
  { id: 9, rows: 25, cols: 25, title: "Pesadelo Geométrico", difficulty: 'Extremo' },
  { id: 10, rows: 30, cols: 30, title: "O Labirinto Final", difficulty: 'Extremo' },
];

export const CHARACTERS: Character[] = [
  {
    id: 'default',
    name: 'Explorador Padrão',
    color: '#3b82f6',
    cost: 0,
    description: 'O explorador clássico pronto para qualquer desafio.'
  },
  {
    id: 'neon',
    name: 'Neon Runner',
    color: '#10b981',
    cost: 500,
    description: 'Brilha intensamente nos labirintos mais escuros.'
  },
  {
    id: 'blaze',
    name: 'Blaze',
    color: '#ef4444',
    cost: 1500,
    description: 'Deixa um rastro de calor por onde passa.'
  },
  {
    id: 'shadow',
    name: 'Shadow',
    color: '#8b5cf6',
    cost: 3000,
    description: 'Mestre da furtividade e velocidade.'
  },
  {
    id: 'gold',
    name: 'Midas',
    color: '#f59e0b',
    cost: 10000,
    description: 'Ouro puro para os verdadeiros mestres.'
  }
];
