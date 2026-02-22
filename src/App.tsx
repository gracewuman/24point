import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Play, HelpCircle, History, User, Cpu, Timer, Delete, CheckCircle2, XCircle } from 'lucide-react';
import { CardData, GameState, SUITS, RANKS, RANK_VALUES } from './types';
import { generateSolvableDeck, solve24, validateExpression } from './solver';
import Card from './components/Card';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    cards: [],
    playerScore: 0,
    aiScore: 0,
    status: 'idle',
    timer: 0,
    currentExpression: [],
    usedCardIds: [],
    history: [],
  });

  const [aiThinking, setAiThinking] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const aiTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startNewRound = useCallback(() => {
    const solvableNums = generateSolvableDeck();
    const newCards: CardData[] = solvableNums.map((val, i) => {
      const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
      const rank = RANKS[val - 1];
      return {
        id: `card-${Date.now()}-${i}`,
        suit,
        rank,
        value: val,
      };
    });

    setGameState(prev => ({
      ...prev,
      cards: newCards,
      status: 'playing',
      timer: 0,
      currentExpression: [],
      usedCardIds: [],
    }));

    // Start AI thinking
    setAiThinking(true);
    const aiDifficulty = Math.random() * 15000 + 10000; // 10-25 seconds for AI to solve
    
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    aiTimeoutRef.current = setTimeout(() => {
      setGameState(prev => {
        if (prev.status !== 'playing') return prev;
        const solution = solve24(prev.cards.map(c => c.value));
        return {
          ...prev,
          status: 'ai-solved',
          aiScore: prev.aiScore + 1,
          history: [{ cards: prev.cards, solution: solution || 'No solution found', winner: 'ai' }, ...prev.history],
        };
      });
      setAiThinking(false);
    }, aiDifficulty);

  }, []);

  useEffect(() => {
    if (gameState.status === 'playing') {
      timerRef.current = setInterval(() => {
        setGameState(prev => ({ ...prev, timer: prev.timer + 1 }));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState.status]);

  const handleCardClick = (card: CardData) => {
    if (gameState.status !== 'playing') return;
    if (gameState.usedCardIds.includes(card.id)) return;

    // Can only add a card if the last item was an operator or it's the first item
    const lastItem = gameState.currentExpression[gameState.currentExpression.length - 1];
    const isOperator = ['+', '-', '*', '/', '('].includes(lastItem);
    const isFirst = gameState.currentExpression.length === 0;

    if (isFirst || isOperator) {
      setGameState(prev => ({
        ...prev,
        currentExpression: [...prev.currentExpression, card.value.toString()],
        usedCardIds: [...prev.usedCardIds, card.id],
      }));
    }
  };

  const handleOperatorClick = (op: string) => {
    if (gameState.status !== 'playing') return;
    
    setGameState(prev => ({
      ...prev,
      currentExpression: [...prev.currentExpression, op],
    }));
  };

  const handleClear = () => {
    setGameState(prev => ({
      ...prev,
      currentExpression: [],
      usedCardIds: [],
    }));
  };

  const handleBackspace = () => {
    setGameState(prev => {
      const newExpr = [...prev.currentExpression];
      const lastItem = newExpr.pop();
      if (!lastItem) return prev;

      // If we removed a number, we need to find which card it was and free it
      // This is slightly tricky because multiple cards might have the same value.
      // We'll free the last used card that matches the value.
      let newUsedIds = [...prev.usedCardIds];
      if (!['+', '-', '*', '/', '(', ')'].includes(lastItem)) {
        const val = parseInt(lastItem);
        const cardToFreeIndex = [...newUsedIds].reverse().findIndex(id => {
          const card = prev.cards.find(c => c.id === id);
          return card && card.value === val;
        });
        if (cardToFreeIndex !== -1) {
          const actualIndex = newUsedIds.length - 1 - cardToFreeIndex;
          newUsedIds.splice(actualIndex, 1);
        }
      }

      return {
        ...prev,
        currentExpression: newExpr,
        usedCardIds: newUsedIds,
      };
    });
  };

  const handleSubmit = () => {
    if (gameState.status !== 'playing') return;
    if (gameState.usedCardIds.length !== 4) return;

    const exprStr = gameState.currentExpression.join('');
    const isValid = validateExpression(exprStr, gameState.cards.map(c => c.value));

    if (isValid) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
      setGameState(prev => ({
        ...prev,
        status: 'solved',
        playerScore: prev.playerScore + 1,
        history: [{ cards: prev.cards, solution: exprStr, winner: 'player' }, ...prev.history],
      }));
      setAiThinking(false);
    } else {
      // Shake effect or something?
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Trophy size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">24 Point Master</h1>
              <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Strategic Card Puzzle</p>
            </div>
          </div>

          <div className="flex items-center gap-8 bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-1">
                <User size={10} /> Player
              </span>
              <span className="text-2xl font-black text-indigo-600">{gameState.playerScore}</span>
            </div>
            <div className="h-8 w-px bg-gray-100"></div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-1">
                <Cpu size={10} /> AI Rival
              </span>
              <span className="text-2xl font-black text-rose-500">{gameState.aiScore}</span>
            </div>
            <div className="h-8 w-px bg-gray-100"></div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-1">
                <Timer size={10} /> Time
              </span>
              <span className="text-2xl font-mono font-bold">{formatTime(gameState.timer)}</span>
            </div>
          </div>
        </header>

        {/* Main Game Area */}
        <main className="space-y-8">
          {gameState.status === 'idle' ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-12 rounded-3xl shadow-xl border border-gray-100 text-center space-y-6"
            >
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                <Play size={40} fill="currentColor" />
              </div>
              <h2 className="text-3xl font-bold">Ready to Challenge?</h2>
              <p className="text-gray-500 max-w-md mx-auto leading-relaxed">
                Use all 4 cards exactly once with +, -, ×, ÷ to reach exactly 24. 
                Beat the AI to the solution!
              </p>
              <button 
                onClick={startNewRound}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-bold text-lg shadow-lg shadow-indigo-200 transition-all active:scale-95 flex items-center gap-2 mx-auto"
              >
                Start Game
              </button>
            </motion.div>
          ) : (
            <>
              {/* Cards Display */}
              <div className="flex flex-wrap justify-center gap-4 md:gap-8 py-4">
                <AnimatePresence mode="popLayout">
                  {gameState.cards.map((card) => (
                    <Card 
                      key={card.id} 
                      card={card} 
                      onClick={() => handleCardClick(card)}
                      isUsed={gameState.usedCardIds.includes(card.id)}
                      disabled={gameState.status !== 'playing'}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {/* Expression Builder */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                <div className="min-h-[80px] bg-gray-50 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-2 border-2 border-dashed border-gray-200">
                  {gameState.currentExpression.length === 0 ? (
                    <span className="text-gray-400 font-medium italic">Build your expression here...</span>
                  ) : (
                    gameState.currentExpression.map((item, i) => (
                      <motion.span
                        key={i}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`
                          px-4 py-2 rounded-xl text-xl font-bold shadow-sm
                          ${['+', '-', '*', '/', '(', ')'].includes(item) 
                            ? 'bg-indigo-100 text-indigo-700' 
                            : 'bg-white text-gray-900 border border-gray-200'}
                        `}
                      >
                        {item === '*' ? '×' : item === '/' ? '÷' : item}
                      </motion.span>
                    ))
                  )}
                </div>

                {/* Controls */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 grid grid-cols-6 gap-2">
                    {['+', '-', '*', '/', '(', ')'].map((op) => (
                      <button
                        key={op}
                        onClick={() => handleOperatorClick(op)}
                        disabled={gameState.status !== 'playing'}
                        className="h-14 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl flex items-center justify-center text-xl font-bold transition-colors disabled:opacity-50"
                      >
                        {op === '*' ? '×' : op === '/' ? '÷' : op}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleBackspace}
                      disabled={gameState.status !== 'playing' || gameState.currentExpression.length === 0}
                      className="w-14 h-14 bg-gray-100 hover:bg-orange-50 hover:text-orange-600 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50"
                      title="Backspace"
                    >
                      <Delete size={24} />
                    </button>
                    <button
                      onClick={handleClear}
                      disabled={gameState.status !== 'playing' || gameState.currentExpression.length === 0}
                      className="w-14 h-14 bg-gray-100 hover:bg-rose-50 hover:text-rose-600 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50"
                      title="Clear All"
                    >
                      <RotateCcw size={24} />
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={gameState.status !== 'playing' || gameState.usedCardIds.length !== 4}
                      className="px-8 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50 disabled:shadow-none"
                    >
                      <CheckCircle2 size={20} /> Submit
                    </button>
                  </div>
                </div>
              </div>

              {/* Status Messages */}
              <AnimatePresence>
                {gameState.status === 'solved' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                        <CheckCircle2 size={28} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-emerald-900">Brilliant! You found it!</h3>
                        <p className="text-emerald-700">You beat the AI in {gameState.timer} seconds.</p>
                      </div>
                    </div>
                    <button 
                      onClick={startNewRound}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-100 transition-all active:scale-95"
                    >
                      Next Round
                    </button>
                  </motion.div>
                )}

                {gameState.status === 'ai-solved' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-rose-50 border border-rose-100 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center text-white">
                        <XCircle size={28} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-rose-900">AI Rival Solved it First!</h3>
                        <p className="text-rose-700">The AI found a solution. Better luck next time!</p>
                      </div>
                    </div>
                    <button 
                      onClick={startNewRound}
                      className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-rose-100 transition-all active:scale-95"
                    >
                      Try Again
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {aiThinking && gameState.status === 'playing' && (
                <div className="flex items-center justify-center gap-2 text-gray-400 font-medium animate-pulse">
                  <Cpu size={16} /> AI is calculating...
                </div>
              )}
            </>
          )}
        </main>

        {/* History Section */}
        {gameState.history.length > 0 && (
          <section className="mt-16 space-y-6">
            <div className="flex items-center gap-2 text-gray-400 uppercase text-xs font-bold tracking-widest">
              <History size={14} /> Recent Rounds
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gameState.history.map((item, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
                  <div className="flex -space-x-3">
                    {item.cards.map((c, idx) => (
                      <div 
                        key={idx} 
                        className={`
                          w-8 h-12 rounded-md border border-gray-200 flex items-center justify-center text-[10px] font-bold shadow-sm
                          ${c.suit === 'hearts' || c.suit === 'diamonds' ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-900'}
                        `}
                      >
                        {c.rank}
                      </div>
                    ))}
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">
                      Winner: <span className={item.winner === 'player' ? 'text-indigo-600' : 'text-rose-500'}>{item.winner}</span>
                    </div>
                    <div className="font-mono text-sm bg-gray-50 px-3 py-1 rounded-lg border border-gray-100">
                      {item.solution}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer Info */}
        <footer className="mt-20 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-400 text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1"><HelpCircle size={14} /> Rules: Use 4 cards to get 24</div>
            <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
            <div>A, J, Q, K = 1, 11, 12, 13</div>
          </div>
          <p>© 2026 24 Point Master. Built with React & Gemini.</p>
        </footer>
      </div>
    </div>
  );
}
