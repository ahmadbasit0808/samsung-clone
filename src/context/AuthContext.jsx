import React, { createContext, useContext, useState, useEffect } from 'react';

const STORAGE_USER_KEY = 'samsung_pk_account_user_v1';
const STORAGE_REMEMBER_KEY = 'samsung_pk_remember_id_v1';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [rememberedId, setRememberedId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_REMEMBER_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      if (user) localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // ignore quota errors
    }
  }, [user]);

  const signIn = ({ email, name, rememberId = false, provider = 'Samsung Account' }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const displayName =
      (name && name.trim()) ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase()) ||
      'Samsung Member';

    try {
      if (rememberId && cleanEmail) localStorage.setItem(STORAGE_REMEMBER_KEY, cleanEmail);
      else localStorage.removeItem(STORAGE_REMEMBER_KEY);
    } catch {
      // ignore
    }
    setRememberedId(rememberId ? cleanEmail : '');

    const nextUser = {
      email: cleanEmail,
      name: displayName,
      provider,
      signedInAt: new Date().toISOString(),
    };
    setUser(nextUser);
    return nextUser;
  };

  const signOut = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, rememberedId, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
