import apiClient from "./api";
import { User, LoginCredentials, RegisterCredentials } from "../types";

// Hum aik custom interface bana letay hain jo backend ke response ko match kare
interface AuthResponse {
  access_token: string;
  user: User;
}

export const authService = {
  
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data; 
  },

  async register(data: RegisterCredentials): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

getMe: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const response = await apiClient.post('/auth/reset-password', {
      token,
      newPassword,
    });
    return response.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  }
};