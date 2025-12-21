import React from 'react';

interface ScrambleDisplayProps {
  scramble: string;
}

export const ScrambleDisplay: React.FC<ScrambleDisplayProps> = ({ scramble }) => {
  return (
    <div style={{
      fontSize: '2rem',
      textAlign: 'center',
      marginBottom: '2rem',
      color: '#e5e7eb',
      textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
      maxWidth: '80%',
      lineHeight: '1.5'
    }}>
      {scramble}
    </div>
  );
};
