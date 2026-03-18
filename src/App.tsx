/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { MazeGame } from './components/MazeGame';
import { Shop } from './components/Shop';
import { supabase } from './services/supabase';
import { UserAccount, LevelConfig, UserProgress, Character } from './types';
import { motion, AnimatePresence } from 'framer-motion';

type View = 'auth' | 'dashboard' | 'game' | 'shop';

const DEFAULT_PROGRESS: UserProgress = {
  unlockedLevel: 1,
  completedLevels: [],
  totalScore: 0,
  bestTimes: {},
  unlockedCharacters: ['default'],
  selectedCharacter: 'default',
};

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [currentView, setCurrentView] = useState<View>('auth');
  const [selectedLevel, setSelectedLevel] = useState<LevelConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchProfile(session.user.id, session.user.email || '');
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchProfile(session.user.id, session.user.email || '');
      } else {
        setUser(null);
        setCurrentView('auth');
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string, email: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        const progress = data.progress as UserProgress;
        // Normalize progress for existing users
        const normalizedProgress: UserProgress = {
          ...DEFAULT_PROGRESS,
          ...progress,
          // Ensure arrays exist even if null/undefined in DB
          completedLevels: progress.completedLevels || [],
          bestTimes: progress.bestTimes || {},
          unlockedCharacters: progress.unlockedCharacters || ['default'],
          selectedCharacter: progress.selectedCharacter || 'default',
        };

        setUser({
          username: email.split('@')[0],
          progress: normalizedProgress
        });
        setCurrentView('dashboard');
      } else {
        // Create initial profile
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([{ id: userId, progress: DEFAULT_PROGRESS }]);
        
        if (insertError) {
          console.error('Erro ao criar perfil. Verifique se a tabela "profiles" existe no Supabase.', insertError);
          // Fallback to local user if DB fails, but still allow playing
          setUser({
            username: email.split('@')[0],
            progress: DEFAULT_PROGRESS
          });
          setCurrentView('dashboard');
          return;
        }

        setUser({
          username: email.split('@')[0],
          progress: DEFAULT_PROGRESS
        });
        setCurrentView('dashboard');
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleSelectLevel = (level: LevelConfig) => {
    setSelectedLevel(level);
    setCurrentView('game');
  };

  const handleLevelComplete = async (time: number) => {
    if (!user || !selectedLevel) return;

    const newProgress = { ...user.progress };
    
    // Update completed levels
    if (!newProgress.completedLevels.includes(selectedLevel.id)) {
      newProgress.completedLevels.push(selectedLevel.id);
      newProgress.totalScore += selectedLevel.id * 100;
    }

    // Update best time
    const currentBest = newProgress.bestTimes[selectedLevel.id];
    if (!currentBest || time < currentBest) {
      newProgress.bestTimes[selectedLevel.id] = time;
    }

    // Unlock next level
    if (selectedLevel.id === newProgress.unlockedLevel && selectedLevel.id < 10) {
      newProgress.unlockedLevel = selectedLevel.id + 1;
    }

    const updatedUser = { ...user, progress: newProgress };
    setUser(updatedUser);

    // Save to Supabase
    const { data: { user: sbUser } } = await supabase.auth.getUser();
    if (sbUser) {
      await supabase
        .from('profiles')
        .update({ progress: newProgress })
        .eq('id', sbUser.id);
    }

    setCurrentView('dashboard');
  };

  const handleBuyCharacter = async (character: Character) => {
    if (!user) return;

    const newProgress = { ...user.progress };
    if (newProgress.totalScore >= character.cost && !newProgress.unlockedCharacters.includes(character.id)) {
      newProgress.totalScore -= character.cost;
      newProgress.unlockedCharacters.push(character.id);
      newProgress.selectedCharacter = character.id;

      const updatedUser = { ...user, progress: newProgress };
      setUser(updatedUser);

      // Save to Supabase
      const { data: { user: sbUser } } = await supabase.auth.getUser();
      if (sbUser) {
        await supabase
          .from('profiles')
          .update({ progress: newProgress })
          .eq('id', sbUser.id);
      }
    }
  };

  const handleSelectCharacter = async (characterId: string) => {
    if (!user) return;

    const newProgress = { ...user.progress };
    newProgress.selectedCharacter = characterId;

    const updatedUser = { ...user, progress: newProgress };
    setUser(updatedUser);

    // Save to Supabase
    const { data: { user: sbUser } } = await supabase.auth.getUser();
    if (sbUser) {
      await supabase
        .from('profiles')
        .update({ progress: newProgress })
        .eq('id', sbUser.id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <AnimatePresence mode="wait">
        {currentView === 'auth' && (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Auth onSuccess={() => {}} />
          </motion.div>
        )}

        {currentView === 'dashboard' && user && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Dashboard 
              user={user} 
              onSelectLevel={handleSelectLevel} 
              onOpenShop={() => setCurrentView('shop')}
              onLogout={handleLogout} 
            />
          </motion.div>
        )}

        {currentView === 'shop' && user && (
          <motion.div
            key="shop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Shop 
              user={user}
              onBuyCharacter={handleBuyCharacter}
              onSelectCharacter={handleSelectCharacter}
              onBack={() => setCurrentView('dashboard')}
            />
          </motion.div>
        )}

        {currentView === 'game' && selectedLevel && (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <MazeGame 
              level={selectedLevel} 
              user={user}
              onComplete={handleLevelComplete} 
              onBack={() => setCurrentView('dashboard')} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


