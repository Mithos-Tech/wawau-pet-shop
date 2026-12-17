import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getAppMode } from '@/src/lib/mode';
import type { DemoUser } from '@/src/types/domain';

interface AuthState {
  user: DemoUser | null;
  loginAsDemoCustomer: () => DemoUser | null;
  loginAsDemoAdmin: () => DemoUser | null;
  updateProfile: (name: string, phone: string) => void;
  logout: () => void;
}

const DEMO_CUSTOMER: DemoUser = {
  id: 'usr-demo-customer',
  role: 'customer',
  name: 'Lucía Fernández',
  phone: '999888777',
  label: 'Cliente demo',
};

const DEMO_ADMIN: DemoUser = {
  id: 'usr-demo-admin',
  role: 'admin',
  name: 'Camila Rojas (Estudio)',
  phone: '999000111',
  label: 'Administrador demo',
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,

      loginAsDemoCustomer: () => {
        if (getAppMode() !== 'local') return null;
        set({ user: DEMO_CUSTOMER });
        return DEMO_CUSTOMER;
      },

      loginAsDemoAdmin: () => {
        if (getAppMode() !== 'local') return null;
        set({ user: DEMO_ADMIN });
        return DEMO_ADMIN;
      },

      updateProfile: (name, phone) => {
        const current = get().user;
        if (!current) return;
        set({
          user: {
            ...current,
            name: name.trim(),
            phone: phone.trim(),
          },
        });
      },

      logout: () => set({ user: null }),
    }),
    {
      name: 'luvox-pet-auth-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
