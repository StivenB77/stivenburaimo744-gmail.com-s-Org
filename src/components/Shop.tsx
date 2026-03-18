import React from 'react';
import { motion } from 'framer-motion';
import { Character, UserAccount } from '../types';
import { CHARACTERS } from '../constants';
import { ShoppingBag, Check, Lock, ArrowLeft, Coins } from 'lucide-react';

interface ShopProps {
  user: UserAccount;
  onBuyCharacter: (character: Character) => void;
  onSelectCharacter: (characterId: string) => void;
  onBack: () => void;
}

export const Shop: React.FC<ShopProps> = ({ user, onBuyCharacter, onSelectCharacter, onBack }) => {
  const { progress } = user;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-white/5 rounded-full transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <ShoppingBag className="text-emerald-500" />
                Loja de Personagens
              </h1>
              <p className="text-xs text-white/40 uppercase tracking-widest">Personalize seu explorador</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-emerald-500/10 px-4 py-2 rounded-2xl border border-emerald-500/20">
            <Coins className="text-emerald-500" size={20} />
            <span className="text-xl font-mono font-bold text-emerald-500">{progress.totalScore}</span>
          </div>
        </header>

        {/* Character Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CHARACTERS.map((char) => {
            const unlockedCharacters = progress.unlockedCharacters || ['default'];
            const isUnlocked = unlockedCharacters.includes(char.id);
            const isSelected = (progress.selectedCharacter || 'default') === char.id;
            const canAfford = progress.totalScore >= char.cost;

            return (
              <motion.div
                key={char.id}
                whileHover={{ y: -5 }}
                className={`relative bg-[#151619] border rounded-3xl p-6 transition-all ${
                  isSelected ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: `${char.color}20`, border: `2px solid ${char.color}` }}
                  >
                    <div 
                      className="w-8 h-8 rounded-full"
                      style={{ backgroundColor: char.color, boxShadow: `0 0 15px ${char.color}` }}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{char.name}</h3>
                    <p className="text-sm text-white/40">{char.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto">
                  {!isUnlocked ? (
                    <button
                      onClick={() => canAfford && onBuyCharacter(char)}
                      disabled={!canAfford}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                        canAfford 
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                          : 'bg-white/5 text-white/20 cursor-not-allowed'
                      }`}
                    >
                      <Coins size={18} />
                      {char.cost} Pontos
                    </button>
                  ) : isSelected ? (
                    <div className="flex items-center gap-2 text-emerald-500 font-bold px-6 py-3">
                      <Check size={20} />
                      Selecionado
                    </div>
                  ) : (
                    <button
                      onClick={() => onSelectCharacter(char.id)}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all"
                    >
                      Selecionar
                    </button>
                  )}
                </div>

                {!isUnlocked && !canAfford && (
                  <div className="absolute top-4 right-4">
                    <Lock size={16} className="text-white/20" />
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
