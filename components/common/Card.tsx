import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  // FIX: Added an optional onClick prop to allow the Card component to be clickable.
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div 
      className={`bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg dark:shadow-slate-900 ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;
