import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
export const baseApi = createApi({ reducerPath: 'api', tagTypes: ['Session', 'Users', 'Tasks', 'Notifications', 'Settings', 'Dashboard'], baseQuery: fetchBaseQuery({ baseUrl: '/api' }), endpoints: () => ({}) });
