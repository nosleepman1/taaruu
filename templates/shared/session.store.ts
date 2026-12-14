import { create } from 'zustand';

export interface SessionUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: 'admin' | 'member';
}

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface SessionState {
  readonly user: SessionUser | null;
  readonly status: SessionStatus;
  readonly setAuthenticated: (user: SessionUser) => void;
  readonly clearSession: () => void;
}

// Keep sensitive auth tokens out of Zustand & localStorage:
// - Web relies on HttpOnly cookies managed by NestJS/BFF.
// - Expo relies on expo-secure-store managed by http-client.expo.ts.
export const useSessionStore = create<SessionState>()((set) => ({
  user: null,
  status: 'loading',
  setAuthenticated: (user) => set({ user, status: 'authenticated' }),
  clearSession: () => set({ user: null, status: 'unauthenticated' }),
}));
