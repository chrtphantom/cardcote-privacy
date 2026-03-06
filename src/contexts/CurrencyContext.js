import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CURRENCY_KEY = 'cardcote_currency';

const CurrencyContext = createContext(null);

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    AsyncStorage.getItem(CURRENCY_KEY).then((val) => {
      if (val === 'EUR' || val === 'USD') setCurrency(val);
    });
  }, []);

  const toggleCurrency = async () => {
    const next = currency === 'USD' ? 'EUR' : 'USD';
    await AsyncStorage.setItem(CURRENCY_KEY, next);
    setCurrency((prev) => (prev === 'USD' ? 'EUR' : 'USD'));
  };

  return (
    <CurrencyContext.Provider value={{ currency, toggleCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider');
  return ctx;
};
