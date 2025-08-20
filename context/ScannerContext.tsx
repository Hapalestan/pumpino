import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';
import type { ScannedCheckData } from '../types.ts';

interface ScannerContextType {
  scannedData: ScannedCheckData | null;
  setScannedData: (data: ScannedCheckData | null) => void;
}

const ScannerContext = createContext<ScannerContextType | undefined>(undefined);

export const ScannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [scannedData, setScannedData] = useState<ScannedCheckData | null>(null);

  const value = useMemo(() => ({
    scannedData,
    setScannedData,
  }), [scannedData]);

  return <ScannerContext.Provider value={value}>{children}</ScannerContext.Provider>;
};

export const useScanner = (): ScannerContextType => {
  const context = useContext(ScannerContext);
  if (context === undefined) {
    throw new Error('useScanner must be used within a ScannerProvider');
  }
  return context;
};