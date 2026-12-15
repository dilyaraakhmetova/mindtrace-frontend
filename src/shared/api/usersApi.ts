import { baseApi } from './baseApi';
import type { User, Role } from '../types/workspace';
export const usersApi = baseApi.injectEndpoints({ endpoints: b => ({ users: b.query<User[], boolean>({ query: demoError => ({ url: 'users', params: { demoError: demoError ? '1' : '0' } }), providesTags: ['Users'] }), updateRole: b.mutation<User, {
            id: string;
            role: Role;
        }>({ query: ({ id, ...body }) => ({ url: `users/${id}`, method: 'PATCH', body }), invalidatesTags: ['Users'] }) }) });
export const { useUsersQuery, useUpdateRoleMutation } = usersApi;
