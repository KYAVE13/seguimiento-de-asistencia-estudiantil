
import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div {...props} className={`bg-slate-800 rounded-lg shadow-md p-6 border border-slate-700 ${className}`}>
      {children}
    </div>
  );
};

export default Card;
