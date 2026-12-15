import { baseApi } from '../../shared/api/baseApi';
import type { Notice } from '../../shared/types/workspace';
export const notificationsApi = baseApi.injectEndpoints({ endpoints: b => ({ notices: b.query<Notice[], boolean>({ query: demoError => ({ url: 'notifications', params: { demoError: demoError ? '1' : '0' } }), providesTags: ['Notifications'] }), readNotice: b.mutation<Notice, string>({ query: id => ({ url: `notifications/${id}`, method: 'PATCH' }), invalidatesTags: ['Notifications'] }) }) });
export const { useNoticesQuery, useReadNoticeMutation } = notificationsApi;
