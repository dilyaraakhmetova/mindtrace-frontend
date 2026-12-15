import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { sessionReducer } from '../shared/model/session';
import { baseApi } from '../shared/api/baseApi';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
const selectionSlice = createSlice({
    name: 'selection', initialState: { selectedParticipantId: 'MT-001' },
    reducers: { selectParticipant: (state, action: PayloadAction<string>) => { state.selectedParticipantId = action.payload; } },
});
export const { selectParticipant } = selectionSlice.actions;
export const store = configureStore({ reducer: { session: sessionReducer, selection: selectionSlice.reducer, [baseApi.reducerPath]: baseApi.reducer }, middleware: getDefaultMiddleware => getDefaultMiddleware().concat(baseApi.middleware) });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
