import { UserModel, User } from '../models/User';

export class AuthController {
  private static readonly SESSION_KEY = 'ipharma_current_user';

  static login(email: string, password: string): { success: boolean; user?: User; message: string } {
    try {
      if (!email || !password) {
        return { success: false, message: 'Email and password are required' };
      }

      const user = UserModel.validateUser(email, password);
      
      if (!user) {
        return { success: false, message: 'Invalid email or password' };
      }

      // Store user session
      sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
      
      return { 
        success: true, 
        user, 
        message: `Welcome back, ${user.name}!` 
      };
    } catch (error) {
      return { success: false, message: 'An error occurred during login' };
    }
  }

  static register(userData: Omit<User, 'id' | 'createdAt'>): { success: boolean; user?: User; message: string } {
    try {
      // Validate required fields
      if (!userData.email || !userData.password || !userData.name) {
        return { success: false, message: 'All fields are required' };
      }

      // Check if user already exists
      const existingUser = UserModel.getUserByEmail(userData.email);
      if (existingUser) {
        return { success: false, message: 'Email already registered' };
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        return { success: false, message: 'Invalid email format' };
      }

      // Validate password strength
      if (userData.password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters long' };
      }

      const newUser = UserModel.createUser(userData);
      
      // Auto-login after registration
      sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(newUser));
      
      return { 
        success: true, 
        user: newUser, 
        message: 'Registration successful!' 
      };
    } catch (error) {
      return { success: false, message: 'An error occurred during registration' };
    }
  }

  static logout(): void {
    sessionStorage.removeItem(this.SESSION_KEY);
  }

  static getCurrentUser(): User | null {
    const userSession = sessionStorage.getItem(this.SESSION_KEY);
    if (!userSession) return null;
    
    try {
      return JSON.parse(userSession);
    } catch {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  static isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin' || false;
  }

  static isBuyer(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'buyer' || false;
  }
}