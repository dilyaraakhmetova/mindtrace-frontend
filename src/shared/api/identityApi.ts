import { baseApi } from './baseApi';
import type { User } from '../types/workspace';
export const authApi = baseApi.injectEndpoints({ endpoints: b => ({
        login: b.mutation<User, {
            email: string;
            password: string;
        }>({ query: body => ({ url: 'auth/login', method: 'POST', body }) }),
        logout: b.mutation<{
            success: boolean;
        }, void>({ query: () => ({ url: 'auth/logout', method: 'POST' }) }),
        profile: b.mutation<User, {
            name: string;
        }>({ query: body => ({ url: 'profile', method: 'PATCH', body }) }),
    }) });
export const { useLoginMutation, useLogoutMutation, useProfileMutation } = authApi;
