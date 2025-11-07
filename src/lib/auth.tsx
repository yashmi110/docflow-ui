import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from './api';

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  email: string;
  name: string;
  roles: string[];
}

export interface User {
  email: string;
  name: string;
  roles: string[];
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  hasAllRoles: (roles: string[]) => boolean;
}

// Create Auth Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth Provider Props
interface AuthProviderProps {
  children: ReactNode;
}

// Auth Provider Component
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate auth state from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('jwt_token');
    const storedUser = localStorage.getItem('user_data');

    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser) as User;
        setToken(storedToken);
        setUser(userData);
      } catch (error) {
        console.error('Failed to parse stored user data:', error);
        // Clear invalid data
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_data');
      }
    }

    setIsLoading(false);
  }, []);

  // Login function
  const login = async (email: string, password: string): Promise<void> => {
    try {
      const response = await api.post<LoginResponse>('/api/auth/login', {
        email,
        password,
      });

      const { token: authToken, email: userEmail, name, roles } = response;

      // Save to state
      setToken(authToken);
      const userData: User = {
        email: userEmail,
        name,
        roles,
      };
      setUser(userData);

      // Persist to localStorage
      localStorage.setItem('jwt_token', authToken);
      localStorage.setItem('user_data', JSON.stringify(userData));
    } catch (error: any) {
      // Clear any existing auth data on login failure
      setToken(null);
      setUser(null);
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user_data');
      
      throw error;
    }
  };

  // Logout function
  const logout = (): void => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_data');
  };

  // Check if user has a specific role
  const hasRole = (role: string): boolean => {
    if (!user) return false;
    
    // Normalize role (handle both "ADMIN" and "ROLE_ADMIN" formats)
    const normalizedRole = role.startsWith('ROLE_') ? role : `ROLE_${role}`;
    const roleWithoutPrefix = role.replace('ROLE_', '');
    
    return user.roles.some(
      (r) => r === role || r === normalizedRole || r === roleWithoutPrefix
    );
  };

  // Check if user has any of the specified roles
  const hasAnyRole = (roles: string[]): boolean => {
    if (!user) return false;
    return roles.some((role) => hasRole(role));
  };

  // Check if user has all of the specified roles
  const hasAllRoles = (roles: string[]): boolean => {
    if (!user) return false;
    return roles.every((role) => hasRole(role));
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    logout,
    hasRole,
    hasAnyRole,
    hasAllRoles,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Protected Route Component
interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: string[];
  requireAll?: boolean;
  fallback?: ReactNode;
}

export function ProtectedRoute({
  children,
  requiredRoles,
  requireAll = false,
  fallback,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasAnyRole, hasAllRoles } = useAuth();

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    // Use window.location for hard redirect to ensure clean state
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }

  // Check role requirements
  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRoles = requireAll
      ? hasAllRoles(requiredRoles)
      : hasAnyRole(requiredRoles);

    if (!hasRequiredRoles) {
      // Show fallback or unauthorized message
      if (fallback) {
        return <>{fallback}</>;
      }

      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
            <p className="text-muted-foreground">
              You don't have the required permissions to access this page.
            </p>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}

// Role-based component wrapper
interface RoleGateProps {
  children: ReactNode;
  roles: string[];
  requireAll?: boolean;
  fallback?: ReactNode;
}

export function RoleGate({
  children,
  roles,
  requireAll = false,
  fallback = null,
}: RoleGateProps) {
  const { hasAnyRole, hasAllRoles } = useAuth();

  const hasRequiredRoles = requireAll ? hasAllRoles(roles) : hasAnyRole(roles);

  if (!hasRequiredRoles) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
