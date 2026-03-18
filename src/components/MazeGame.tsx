import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LevelConfig, MazeCell, Point, UserAccount } from '../types';
import { generateMaze } from '../utils/mazeGenerator';
import { CHARACTERS } from '../constants';
import { Trophy, Timer, ArrowLeft, RotateCcw, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MazeGameProps {
  level: LevelConfig;
  user: UserAccount;
  onComplete: (time: number) => void;
  onBack: () => void;
}

export const MazeGame: React.FC<MazeGameProps> = ({ level, user, onComplete, onBack }) => {
  const [maze, setMaze] = useState<MazeCell[][]>([]);
  const [playerPos, setPlayerPos] = useState<Point>({ x: 0, y: 0 });
  const [time, setTime] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [cellSize, setCellSize] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const newMaze = generateMaze(level.rows, level.cols);
    setMaze(newMaze);
    setPlayerPos({ x: 0, y: 0 });
    setTime(0);
    setIsFinished(false);
    setIsGameOver(false);

    timerRef.current = window.setInterval(() => {
      setTime(prev => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [level]);

  useEffect(() => {
    const handleResize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        // Increase max size and use more available space
        const availableWidth = window.innerWidth * 0.9;
        const availableHeight = window.innerHeight * 0.65;
        const size = Math.min(availableWidth, availableHeight, 1000);
        setCellSize(size / Math.max(level.rows, level.cols));
      }
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    if (canvasRef.current?.parentElement) {
      observer.observe(canvasRef.current.parentElement);
    }

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, [level]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || maze.length === 0 || cellSize === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw subtle grid background
    ctx.strokeStyle = '#ffffff05';
    ctx.lineWidth = 1;
    for (let i = 0; i <= level.cols; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
    }
    for (let j = 0; j <= level.rows; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * cellSize);
      ctx.lineTo(canvas.width, j * cellSize);
      ctx.stroke();
    }
    
    // Draw Maze
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw wall glow (outer layer)
    ctx.strokeStyle = '#3b82f620';
    ctx.lineWidth = 6;
    maze.forEach(row => {
      row.forEach(cell => {
        const x = cell.x * cellSize;
        const y = cell.y * cellSize;
        if (cell.walls.top) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + cellSize, y); ctx.stroke(); }
        if (cell.walls.right) { ctx.beginPath(); ctx.moveTo(x + cellSize, y); ctx.lineTo(x + cellSize, y + cellSize); ctx.stroke(); }
        if (cell.walls.bottom) { ctx.beginPath(); ctx.moveTo(x + cellSize, y + cellSize); ctx.lineTo(x, y + cellSize); ctx.stroke(); }
        if (cell.walls.left) { ctx.beginPath(); ctx.moveTo(x, y + cellSize); ctx.lineTo(x, y); ctx.stroke(); }
      });
    });

    // Draw main walls (inner layer)
    ctx.strokeStyle = '#ffffff40';
    ctx.lineWidth = 2;
    maze.forEach(row => {
      row.forEach(cell => {
        const x = cell.x * cellSize;
        const y = cell.y * cellSize;
        if (cell.walls.top) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + cellSize, y); ctx.stroke(); }
        if (cell.walls.right) { ctx.beginPath(); ctx.moveTo(x + cellSize, y); ctx.lineTo(x + cellSize, y + cellSize); ctx.stroke(); }
        if (cell.walls.bottom) { ctx.beginPath(); ctx.moveTo(x + cellSize, y + cellSize); ctx.lineTo(x, y + cellSize); ctx.stroke(); }
        if (cell.walls.left) { ctx.beginPath(); ctx.moveTo(x, y + cellSize); ctx.lineTo(x, y); ctx.stroke(); }
      });
    });

    // Draw Exit
    ctx.fillStyle = '#10b98120';
    ctx.fillRect((level.cols - 1) * cellSize + 4, (level.rows - 1) * cellSize + 4, cellSize - 8, cellSize - 8);
    
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#10b981';
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc((level.cols - 0.5) * cellSize, (level.rows - 0.5) * cellSize, cellSize / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Player
    const selectedCharId = user.progress?.selectedCharacter || 'default';
    const selectedChar = CHARACTERS.find(c => c.id === selectedCharId) || CHARACTERS[0];
    
    ctx.shadowBlur = 20;
    ctx.shadowColor = selectedChar.color;
    ctx.fillStyle = selectedChar.color;
    ctx.beginPath();
    ctx.arc((playerPos.x + 0.5) * cellSize, (playerPos.y + 0.5) * cellSize, cellSize / 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Inner player circle for more detail
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc((playerPos.x + 0.5) * cellSize, (playerPos.y + 0.5) * cellSize, cellSize / 8, 0, Math.PI * 2);
    ctx.fill();

  }, [maze, playerPos, cellSize, level, user.progress.selectedCharacter]);

  const movePlayer = (dx: number, dy: number) => {
    if (isFinished || isGameOver) return;

    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    // Check boundaries
    if (newX < 0 || newX >= level.cols || newY < 0 || newY >= level.rows) {
      handleLose();
      return;
    }

    const currentCell = maze[playerPos.y][playerPos.x];
    let canMove = false;

    if (dx === 1 && !currentCell.walls.right) canMove = true;
    if (dx === -1 && !currentCell.walls.left) canMove = true;
    if (dy === 1 && !currentCell.walls.bottom) canMove = true;
    if (dy === -1 && !currentCell.walls.top) canMove = true;

    if (canMove) {
      setPlayerPos({ x: newX, y: newY });
      if (newX === level.cols - 1 && newY === level.rows - 1) {
        handleWin();
      }
    } else {
      handleLose();
    }
  };

  const handleWin = () => {
    setIsFinished(true);
    if (timerRef.current) clearInterval(timerRef.current);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10b981', '#3b82f6', '#ffffff']
    });
  };

  const handleLose = () => {
    setIsGameOver(true);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': movePlayer(0, -1); break;
        case 'ArrowDown': case 's': movePlayer(0, 1); break;
        case 'ArrowLeft': case 'a': movePlayer(-1, 0); break;
        case 'ArrowRight': case 'd': movePlayer(1, 0); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [maze, playerPos, isFinished]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col p-4 md:p-8">
      <AnimatePresence>
        {(isFinished || isGameOver) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-[#151619] border border-white/10 rounded-3xl p-8 md:p-12 max-w-md w-full text-center shadow-2xl"
            >
              {isFinished ? (
                <>
                  <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 border border-emerald-500/30 mx-auto">
                    <Trophy className="text-emerald-500 w-10 h-10" />
                  </div>
                  <h3 className="text-3xl font-bold mb-2">Parabéns, {user.username}!</h3>
                  <p className="text-white/60 mb-8">Incrível! Completaste o labirinto em apenas {formatTime(time)}.</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                      onClick={() => onComplete(time)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold transition-all"
                    >
                      Continuar
                    </button>
                    <button 
                      onClick={() => {
                        setMaze(generateMaze(level.rows, level.cols));
                        setPlayerPos({ x: 0, y: 0 });
                        setTime(0);
                        setIsFinished(false);
                        setIsGameOver(false);
                        timerRef.current = window.setInterval(() => setTime(prev => prev + 1), 1000);
                      }}
                      className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <RotateCcw size={18} />
                      Repetir
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 border border-red-500/30 mx-auto">
                    <AlertCircle className="text-red-500 w-10 h-10" />
                  </div>
                  <h3 className="text-3xl font-bold mb-2">Derrota!</h3>
                  <p className="text-white/60 mb-8">Tocaste numa parede do labirinto.</p>
                  <button 
                    onClick={() => {
                      setMaze(generateMaze(level.rows, level.cols));
                      setPlayerPos({ x: 0, y: 0 });
                      setTime(0);
                      setIsFinished(false);
                      setIsGameOver(false);
                      timerRef.current = window.setInterval(() => setTime(prev => prev + 1), 1000);
                    }}
                    className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 w-full"
                  >
                    <RotateCcw size={18} />
                    Repetir
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between mb-4 md:mb-6 max-w-6xl mx-auto w-full gap-2">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-white/5 rounded-full transition-colors shrink-0"
        >
          <ArrowLeft size={20} className="md:w-6 md:h-6" />
        </button>
        
        <div className="text-center min-w-0">
          <h2 className="text-sm md:text-xl font-bold truncate">{level.title}</h2>
          <p className="text-[10px] md:text-xs text-white/40 uppercase tracking-widest truncate">Nível {level.id} • {level.difficulty}</p>
        </div>

        <div className="flex items-center gap-2 md:gap-4 bg-white/5 px-3 py-1.5 md:px-4 md:py-2 rounded-xl md:rounded-2xl border border-white/10 shrink-0">
          <Timer size={14} className="text-emerald-500 md:w-4 md:h-4" />
          <span className="font-mono text-sm md:text-lg">{formatTime(time)}</span>
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative min-h-0">
        <div className="relative bg-[#151619] border border-white/10 rounded-2xl p-2 shadow-2xl overflow-hidden flex items-center justify-center">
          <canvas 
            ref={canvasRef}
            width={cellSize * level.cols}
            height={cellSize * level.rows}
            className="max-w-full max-h-[60vh] md:max-h-[80vh] block"
          />
        </div>

        {/* Mobile Controls */}
        <div className="mt-6 grid grid-cols-3 gap-3 md:hidden">
          <div />
          <button 
            onPointerDown={() => movePlayer(0, -1)} 
            className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center active:bg-emerald-500/40 active:scale-95 transition-all border border-white/5"
          >
            <ChevronUp size={32} />
          </button>
          <div />
          <button 
            onPointerDown={() => movePlayer(-1, 0)} 
            className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center active:bg-emerald-500/40 active:scale-95 transition-all border border-white/5"
          >
            <ChevronLeft size={32} />
          </button>
          <button 
            onPointerDown={() => movePlayer(0, 1)} 
            className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center active:bg-emerald-500/40 active:scale-95 transition-all border border-white/5"
          >
            <ChevronDown size={32} />
          </button>
          <button 
            onPointerDown={() => movePlayer(1, 0)} 
            className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center active:bg-emerald-500/40 active:scale-95 transition-all border border-white/5"
          >
            <ChevronRight size={32} />
          </button>
        </div>
      </div>
    </div>
  );
};
