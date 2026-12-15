import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../types/workspace';
const session = createSlice({ name: 'session', initialState: { user: null as User | null }, reducers: { setSession(state, action: PayloadAction<User | null>) { state.user = action.payload; } } });
export const { setSession } = session.actions;
export const sessionReducer = session.reducer;
