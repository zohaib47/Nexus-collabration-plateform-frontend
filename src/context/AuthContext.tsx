import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authService } from '../services/auth.service';
import { User, AuthContextType, LoginCredentials, RegisterCredentials } from '../types';
import toast from 'react-hot-toast';

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_KEY = 'business_nexus_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 1. Sync User State
  const syncUserState = useCallback((userData: User | null) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  // 2. Refresh User from Server (To keep Avatar/Profile updated)
  const refreshUser = useCallback(async () => {
    try {
      const freshUser = await authService.getMe();
      if (freshUser) {
        syncUserState(freshUser);
      }
    } catch (error) {
      console.error("Session refresh failed, logging out...");
      logout();
    }
  }, [syncUserState]);

  // 3. Load User on Mount
  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    const token = localStorage.getItem('token');

    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        refreshUser(); // Server se fresh data fetch karein
      } catch (e) {
        localStorage.removeItem(USER_KEY);
        setUser(null);
      }
    }
    setIsLoading(false);
  }, [refreshUser]);

  // 4. Update Profile (Local Sync)
const updateProfile = async (userId: string, updates: Partial<User>): Promise<void> => {
  try {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updatedUser = { ...prevUser, ...updates };
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      return updatedUser;
    });
  } catch (error) {
    console.error("Local context profile update error:", error);
    throw error; // Promise error handling ke liye
  }
};

  // 5. Auth Functions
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
      toast.success('Account created successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed!');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    syncUserState(null);
    toast.success('Logged out successfully.');
  };


const forgotPassword = async (email: string): Promise<void> => {
  try {
    await authService.forgotPassword(email);
    toast.success('Reset link sent to your email');
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Error sending email');
    throw error;
  }
};

const resetPassword = async (token: string, newPassword: string): Promise<void> => {
  try {
    await authService.resetPassword(token, newPassword);
    toast.success('Password updated successfully');
  } catch (error: any) {
    toast.error('Password reset failed');
    throw error;
  }
};

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        login, 
        register, 
        logout, 
        updateProfile,
        refreshUser,
        forgotPassword, 
    resetPassword,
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