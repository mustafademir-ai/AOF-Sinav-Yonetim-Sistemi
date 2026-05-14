import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: any | null;
  login: (userData: any) => void;
  logout: () => void;
  updateProfilePhoto: (url: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      login: (userData) => set({ user: userData }),
      logout: () => {
        // Çıkış yapmadan önce rolü alıp nereye gideceğine karar veriyoruz
        const currentUser = get().user;
        const redirectUrl = currentUser?.rolId === 2 ? '/ogrenci/login' : (currentUser?.rolId === 3 ? '/gozetmen/login' : '/');
        
        set({ user: null });
        localStorage.removeItem('aof-auth-storage');
        window.location.href = redirectUrl; // Doğru login sayfasına yönlendir
      },
      updateProfilePhoto: (url) => set((state) => ({
        user: state.user ? { ...state.user, profilFotoUrl: url } : null
      }))
    }),
    { name: 'aof-auth-storage' }
  )
);