import React from 'react';
import { motion } from 'framer-motion';
import { UserAccount, LevelConfig } from '../types';
import { LEVELS } from '../constants';
import { Lock, Play, Trophy, Star, LogOut, User, ShoppingBag } from 'lucide-react';

interface DashboardProps {
  user: UserAccount;
  onSelectLevel: (level: LevelConfig) => void;
  onOpenShop: () => void;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onSelectLevel, onOpenShop, onLogout }) => {
  const { progress } = user;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 md:mb-12 gap-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-500/20 rounded-xl md:rounded-2xl flex items-center justify-center border border-blue-500/30">
              <User className="text-blue-500 w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold truncate max-w-[200px] sm:max-w-none">
                {user.username}
                {progress.completedLevels.length === 10 && (
                  <span className="ml-2 text-xs bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded-full border border-yellow-500/30">
                    Mestre dos Labirintos 🏆
                  </span>
                )}
              </h1>
              <p className="text-[10px] md:text-xs text-white/40 uppercase tracking-widest">Explorador de Labirintos</p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 md:gap-6 bg-white/5 sm:bg-transparent p-4 sm:p-0 rounded-2xl border border-white/10 sm:border-none">
            <div className="text-left sm:text-right">
              <p className="text-[10px] md:text-xs text-white/40 uppercase tracking-widest mb-1">Pontos</p>
              <p className="text-xl md:text-2xl font-mono font-bold text-emerald-500">{progress.totalScore}</p>
            </div>
            <div className="h-8 md:h-10 w-px bg-white/10" />
            <div className="text-left sm:text-right">
              <p className="text-[10px] md:text-xs text-white/40 uppercase tracking-widest mb-1">Níveis</p>
              <p className="text-xl md:text-2xl font-mono font-bold text-blue-500">{progress.completedLevels.length}/10</p>
            </div>
            <div className="h-8 md:h-10 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <button 
                onClick={onOpenShop}
                className="p-2 md:p-3 hover:bg-emerald-500/10 text-emerald-500 rounded-xl transition-colors"
                title="Loja"
              >
                <ShoppingBag size={20} />
              </button>
              <button 
                onClick={onLogout}
                className="p-2 md:p-3 hover:bg-red-500/10 text-red-500 rounded-xl transition-colors"
                title="Sair"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </header>

        {/* Level Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {LEVELS.map((level) => {
            const isUnlocked = level.id <= progress.unlockedLevel;
            const isCompleted = progress.completedLevels.includes(level.id);
            const bestTime = progress.bestTimes[level.id];

            return (
              <motion.div
                key={level.id}
                whileHover={isUnlocked ? { y: -5 } : {}}
                className={`relative group rounded-2xl p-6 border transition-all ${
                  isUnlocked 
                    ? 'bg-[#151619] border-white/10 cursor-pointer hover:border-emerald-500/50' 
                    : 'bg-black/40 border-white/5 opacity-60 grayscale'
                }`}
                onClick={() => isUnlocked && onSelectLevel(level)}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                    level.difficulty === 'Fácil' ? 'bg-emerald-500/10 text-emerald-500' :
                    level.difficulty === 'Médio' ? 'bg-blue-500/10 text-blue-500' :
                    level.difficulty === 'Difícil' ? 'bg-orange-500/10 text-orange-500' :
                    'bg-red-500/10 text-red-500'
                  }`}>
                    {level.difficulty}
                  </span>
                  {isCompleted && <Star size={16} className="text-yellow-500 fill-yellow-500" />}
                </div>

                <h3 className="text-lg font-bold mb-1">{level.title}</h3>
                <p className="text-xs text-white/40 mb-6">Tamanho: {level.rows}x{level.cols}</p>

                <div className="flex items-center justify-between mt-auto">
                  {isUnlocked ? (
                    <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm">
                      <Play size={14} fill="currentColor" />
                      Jogar
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-white/20 font-bold text-sm">
                      <Lock size={14} />
                      Bloqueado
                    </div>
                  )}
                  
                  {bestTime && (
                    <div className="flex items-center gap-1 text-white/40 text-[10px] font-mono">
                      <Trophy size={10} />
                      {Math.floor(bestTime / 60)}:{(bestTime % 60).toString().padStart(2, '0')}
                    </div>
                  )}
                </div>

                {!isUnlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-2xl">
                    <Lock className="text-white/10 w-12 h-12" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
