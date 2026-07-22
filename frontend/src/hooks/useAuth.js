import { useAuthStore } from '../store/authStore.js';

// Convenience hook re-exporting the auth store for components that only need auth state
export const useAuth = () => useAuthStore((s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }));
