import React, { createContext, useContext } from 'react';
import { User, UserRole } from '@/types';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ error: any }>;
  signup: (email: string, password: string, userData: { name: string; role: UserRole; organization?: string }) => Promise<{ error: any }>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
  updateProfile: (updates: Partial<User>) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const supabaseAuth = useSupabaseAuth();

  const login = async (email: string, password: string) => {
    const result = await supabaseAuth.signIn(email, password);
    return { error: result.error };
  };

  const signup = async (email: string, password: string, userData: { name: string; role: UserRole; organization?: string }) => {
    const result = await supabaseAuth.signUp(email, password, userData);
    return { error: result.error };
  };

  const logout = async () => {
    await supabaseAuth.signOut();
  };

  const updateProfile = async (updates: Partial<User>) => {
    return await supabaseAuth.updateProfile(updates);
  };

  const value = {
    user: supabaseAuth.user,
    login,
    signup,
    logout,
    loading: supabaseAuth.loading,
    isAuthenticated: supabaseAuth.isAuthenticated,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
