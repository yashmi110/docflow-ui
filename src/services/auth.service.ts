import { apiClient } from '@/lib/api-client';
import type { LoginRequest, LoginResponse, SignupRequest, User } from '@/types';

class AuthService {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', credentials);
    const { token, ...userData } = response.data;
    
    // Store token and user data
    localStorage.setItem('jwt_token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    
    return response.data;
  }

  async signup(data: SignupRequest): Promise<void> {
    await apiClient.post('/api/auth/signup', data);
  }

  logout(): void {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user');
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      const userData = JSON.parse(userStr);
      return {
        id: 0, // ID not provided in login response
        email: userData.email,
        name: userData.name,
        roles: userData.roles || [],
      };
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    return user.roles.some(r => r === role || r === `ROLE_${role}`);
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }
}

export const authService = new AuthService();
