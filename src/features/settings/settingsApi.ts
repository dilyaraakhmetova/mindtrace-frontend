import { baseApi } from '../../shared/api/baseApi';
import type { Preferences } from '../../shared/types/workspace';
export const settingsApi = baseApi.injectEndpoints({ endpoints: b => ({ preferences: b.query<Preferences, boolean>({ query: demoError => ({ url: 'settings', params: { demoError: demoError ? '1' : '0' } }), providesTags: ['Settings'] }), savePreferences: b.mutation<Preferences, Preferences>({ query: body => ({ url: 'settings', method: 'PATCH', body }), invalidatesTags: ['Settings'] }) }) });
export const { usePreferencesQuery, useSavePreferencesMutation } = settingsApi;
