import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authService } from '../services/auth.service';
import { User, AuthContextType, LoginCredentials, RegisterCredentials } from '../types';
import toast from 'react-hot-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_KEY = 'business_nexus_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 1. Sync User State with LocalStorage (Pure Utility)
  const syncUserState = useCallback((userData: User | null) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  // 2. Load User on Mount
  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    if (storedUser && storedUser !== "undefined") {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Parsing error in AuthContext:", e);
        localStorage.removeItem(USER_KEY); // FIX: Key configuration alignment
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  // 3. FIX & IMPLEMENT: Real-time Profile State Updater for Navbar Sync
  const updateProfile = async (userId: string, updates: Partial<User>) => {
    try {
      setUser((prevUser) => {
        if (!prevUser) return null;
        const updatedUser = { ...prevUser, ...updates };
        localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
        return updatedUser;
      });
    } catch (error) {
      console.error("Local context profile update error:", error);
    }
  };

  // 4. Auth Functions Pipeline
  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials); 
      if (response && response.user && response.access_token) {
        localStorage.setItem('token', response.access_token); 
        syncUserState(response.user);
        return response;
      }
    } catch (error: any) {
      syncUserState(null); 
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterCredentials) => {
    setIsLoading(true);
    try {
      const { access_token, user: userData } = await authService.register(data);
      localStorage.setItem('token', access_token);
      syncUserState(userData);
      toast.success('Account ban gaya aur login bhi ho gaya!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration fail!');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    syncUserState(null);
    toast.success('Allah Hafiz! Logout ho gaya.');
  };

  const forgotPassword = async (email: string) => {
    try {
      await authService.forgotPassword(email);
      toast.success('Reset link sent to your email');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error sending email');
    }
  };

  const resetPassword = async (token: string, newPassword: string) => {
    try {
      // Backend hook framework setup if needed down the line
      console.log("Resetting with:", token, newPassword);
    } catch (error: any) {
      toast.error('Password reset operational workflow failed');
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        login, 
        register, 
        logout, 
        forgotPassword, 
        resetPassword,  
        updateProfile,  
        isAuthenticated: !!user, 
        isLoading 
      }}    
    >
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};