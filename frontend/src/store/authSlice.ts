import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../lib/api';

export type Session = { token: string; user: User };
export function sessionExpiry(token: string): number {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000; } catch { return 0; }
}
function loadSession(): Session | null {
  try {
    const session = JSON.parse(sessionStorage.getItem('fanuna.session') || 'null') as Session | null;
    return session?.user && sessionExpiry(session.token) > Date.now() ? session : null;
  } catch { return null; }
}
const auth = createSlice({
  name: 'auth', initialState: { session: loadSession() },
  reducers: {
    signedIn(state, action: PayloadAction<Session>) { state.session = action.payload; },
    signedOut(state) { state.session = null; },
  },
});
export const { signedIn, signedOut } = auth.actions;
export default auth.reducer;
