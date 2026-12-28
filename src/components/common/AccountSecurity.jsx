import React from 'react';
import { useAuth } from '../../context/AuthContext';
import SecuritySettings from './SecuritySettings';

export default function AccountSecurity() {
  const { logout } = useAuth();
  return <SecuritySettings logout={logout} />;
}
