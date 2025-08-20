import React, { createContext, useContext, useMemo } from 'react';

interface PricingContextType {
  // Define context properties here
}

const PricingContext = createContext<PricingContextType | undefined>(undefined);

export const PricingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const value = useMemo(() => ({}), []);
  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>;
};

export const usePricing = (): PricingContextType => {
  const context = useContext(PricingContext);
  if (context === undefined) {
    throw new Error('usePricing must be used within a PricingProvider');
  }
  return context;
};
