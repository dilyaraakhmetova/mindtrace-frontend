import { baseApi } from '../../shared/api/baseApi';
import type { Dashboard } from '../../shared/types/workspace';
export const dashboardApi = baseApi.injectEndpoints({ endpoints: b => ({ dashboard: b.query<Dashboard, boolean>({ query: demoError => ({ url: 'dashboard', params: { demoError: demoError ? '1' : '0' } }), providesTags: ['Dashboard'] }) }) });
export const { useDashboardQuery } = dashboardApi;
