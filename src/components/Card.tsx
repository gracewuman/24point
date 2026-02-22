import React from 'react';
import { motion } from 'motion/react';
import { CardData } from '../types';

interface CardProps {
  card: CardData;
  onClick?: () => void;
  disabled?: boolean;
  isUsed?: boolean;
}

const Card: React.FC<CardProps> = ({ card, onClick, disabled, isUsed }) => {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  
  const getSuitSymbol = (suit: string) => {
    switch (suit) {
      case 'hearts': return '♥';
      case 'diamonds': return '♦';
      case 'clubs': return '♣';
      case 'spades': return '♠';
      default: return '';
    }
  };

  return (
    <motion.div
      layout
      initial={{ scale: 0, rotateY: 180 }}
      animate={{ 
        scale: isUsed ? 0.9 : 1, 
        rotateY: 0,
        opacity: isUsed ? 0.5 : 1,
        y: isUsed ? 10 : 0
      }}
      whileHover={!disabled && !isUsed ? { y: -10, scale: 1.05 } : {}}
      whileTap={!disabled && !isUsed ? { scale: 0.95 } : {}}
      onClick={!disabled && !isUsed ? onClick : undefined}
      className={`
        relative w-24 h-36 sm:w-32 sm:h-48 rounded-xl shadow-lg cursor-pointer
        bg-white border-2 transition-colors duration-200
        ${isUsed ? 'border-gray-200 grayscale' : 'border-gray-100 hover:border-indigo-400'}
        flex flex-col justify-between p-3 select-none
      `}
    >
      <div className={`flex flex-col items-start ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
        <span className="text-xl sm:text-2xl font-bold leading-none">{card.rank}</span>
        <span className="text-lg sm:text-xl leading-none">{getSuitSymbol(card.suit)}</span>
      </div>
      
      <div className={`flex justify-center items-center ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
        <span className="text-4xl sm:text-5xl">{getSuitSymbol(card.suit)}</span>
      </div>
      
      <div className={`flex flex-col items-end rotate-180 ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
        <span className="text-xl sm:text-2xl font-bold leading-none">{card.rank}</span>
        <span className="text-lg sm:text-xl leading-none">{getSuitSymbol(card.suit)}</span>
      </div>
    </motion.div>
  );
};

export default Card;
