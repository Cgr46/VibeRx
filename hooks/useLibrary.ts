// Mr.Charan — VibeRx
import { useContext } from 'react';
import { LibraryContext } from '@/contexts/LibraryContext';

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary must be used within LibraryProvider');
  return context;
}
