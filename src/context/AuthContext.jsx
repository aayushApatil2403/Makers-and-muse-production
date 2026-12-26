import React, { createContext, useContext } from 'react';
import ServerAuth from './ServerAuth';
const Context = createContext(null);
export function AuthProvider({ children }) {
  return <ServerAuth context={Context}>{children}</ServerAuth>;
}
export const useAuth = () => useContext(Context);
