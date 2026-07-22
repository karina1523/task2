import { create } from 'zustand';
import { loginRequest, registerRequest, getMeRequest } from '../api/auth.api.js';
import { TOKEN_KEY } from '../utils/constants.js';

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  hydrate: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      set({ isLoading: false });
      return;
    }
    try {
      const { data } = await getMeRequest();
      set({ user: data.data.user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    const { data } = await loginRequest({ email, password });
    localStorage.setItem(TOKEN_KEY, data.data.token);
    set({ user: data.data.user, isAuthenticated: true });
    return data.data.user;
  },

  register: async (name, email, password) => {
    const { data } = await registerRequest({ name, email, password });
    localStorage.setItem(TOKEN_KEY, data.data.token);
    set({ user: data.data.user, isAuthenticated: true });
    return data.data.user;
  },

  updateUser: (user) => set({ user }),

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    set({ user: null, isAuthenticated: false });
  },
}));
