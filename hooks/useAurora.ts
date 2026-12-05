// Mr.Charan — VibeRx
import { useContext } from 'react';
import { AuroraContext } from '@/contexts/AuroraContext';

export function useAurora() {
  const context = useContext(AuroraContext);
  if (!context) throw new Error('useAurora must be used within AuroraProvider');
  return context;
}
