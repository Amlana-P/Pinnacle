import { create } from 'zustand';

interface Account {
  id: string;
  sellerId: string;
  marketplaceId: string;
  accountName?: string;
}

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  amazonAccounts: Account[];
}

interface Store {
  user: User | null;
  selectedAccount: Account | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  setUser: (user: User | null) => void;
  setSelectedAccount: (account: Account | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
}

export const useStore = create<Store>((set) => ({
  user: null,
  selectedAccount: null,
  loading: false,
  error: null,

  setUser: (user) => set({ user }),
  setSelectedAccount: (account) => set({ selectedAccount: account }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  logout: () => set({ user: null, selectedAccount: null }),
}));
