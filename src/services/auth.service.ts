import apiClient from "./api";
import { User, LoginCredentials, RegisterCredentials } from "../types";

// Hum aik custom interface bana letay hain jo backend ke response ko match kare
interface AuthResponse {
  access_token: string;
  user: User;
}

export const authService = {
  // Login ka return type Promise<AuthResponse> hai
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data; 
  },

  // Register ka return type bhi Promise<AuthResponse> hai
  async register(data: RegisterCredentials): Promise<AuthResponse> {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  // Forgot Password sirf ek message ya status bhejta hai
  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  }
};