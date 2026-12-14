import { createContext, useContext } from 'react';

export const AuthKonteksti = createContext(null);

export function useAuth() {
  return useContext(AuthKonteksti);
}