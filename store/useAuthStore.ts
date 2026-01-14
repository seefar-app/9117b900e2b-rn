import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  login: (email: string, password: string) => Promise<boolean>;
  signup: (data: SignupData) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

interface SignupData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

const mockUser: User = {
  id: 'user-1',
  email: 'karim.benali@email.com',
  phone: '+213 555 123 456',
  firstName: 'Karim',
  lastName: 'Benali',
  avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  country: 'Algeria',
  preferredLanguage: 'en',
  dateOfBirth: '1990-05-15',
  passportNumber: 'A12345678',
  nationality: 'Algerian',
  createdAt: new Date('2023-01-15'),
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  
  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Mock validation
      if (email && password.length >= 6) {
        set({ user: mockUser, isAuthenticated: true, isLoading: false });
        return true;
      } else {
        set({ error: 'Invalid email or password', isLoading: false });
        return false;
      }
    } catch (error) {
      set({ error: 'Something went wrong. Please try again.', isLoading: false });
      return false;
    }
  },
  
  signup: async (data: SignupData) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      const newUser: User = {
        id: `user-${Date.now()}`,
        email: data.email,
        phone: data.phone,
        firstName: data.firstName,
        lastName: data.lastName,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.firstName + ' ' + data.lastName)}&background=d97706&color=fff&size=200`,
        country: 'Algeria',
        preferredLanguage: 'en',
        createdAt: new Date(),
      };
      
      set({ user: newUser, isAuthenticated: true, isLoading: false });
      return true;
    } catch (error) {
      set({ error: 'Registration failed. Please try again.', isLoading: false });
      return false;
    }
  },
  
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  
  clearError: () => set({ error: null }),
}));