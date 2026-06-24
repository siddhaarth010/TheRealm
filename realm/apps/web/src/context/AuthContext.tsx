'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, SubscriptionTier } from '@realm/shared';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, display_name?: string) => Promise<void>;
  signup: (email: string, display_name: string) => Promise<void>;
  logout: () => void;
  updateRole: (role: 'dm' | 'player') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for session
    const savedUser = localStorage.getItem('realm_session_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved session user', e);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, display_name?: string) => {
    setIsLoading(true);
    let dbUsers: User[] = [];
    try {
      dbUsers = JSON.parse(localStorage.getItem('realm_db_users') || '[]');
    } catch(e) {}

    let user = dbUsers.find(u => u.email === email);
    if (!user) {
      user = {
        id: `mock-user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        email: email,
        display_name: display_name || email.split('@')[0],
        avatar_url: null,
        discord_id: null,
        subscription_tier: 'free',
        created_at: new Date().toISOString(),
      };
      dbUsers.push(user);
      localStorage.setItem('realm_db_users', JSON.stringify(dbUsers));
    }

    setUser(user);
    localStorage.setItem('realm_session_user', JSON.stringify(user));
    setIsLoading(false);
  };

  const signup = async (email: string, display_name: string) => {
    setIsLoading(true);
    let dbUsers: User[] = [];
    try {
      dbUsers = JSON.parse(localStorage.getItem('realm_db_users') || '[]');
    } catch(e) {}

    const mockUser: User = {
      id: `mock-user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: email,
      display_name: display_name,
      avatar_url: null,
      discord_id: null,
      subscription_tier: 'free',
      created_at: new Date().toISOString(),
    };
    
    dbUsers.push(mockUser);
    localStorage.setItem('realm_db_users', JSON.stringify(dbUsers));

    setUser(mockUser);
    localStorage.setItem('realm_session_user', JSON.stringify(mockUser));
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('realm_session_user');
  };

  const updateRole = (role: 'dm' | 'player') => {
    if (!user) return;
    const updatedUser = {
      ...user,
      subscription_tier: (role === 'dm' ? 'dm_license' : 'free') as SubscriptionTier,
    };
    setUser(updatedUser);
    localStorage.setItem('realm_session_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
