import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';
import authReducer from './authSlice';

export const store = configureStore({ reducer: { cart: cartReducer, auth: authReducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

store.subscribe(() => {
  const session = store.getState().auth.session;
  if (session) sessionStorage.setItem('fanuna.session', JSON.stringify(session));
  else sessionStorage.removeItem('fanuna.session');
});
