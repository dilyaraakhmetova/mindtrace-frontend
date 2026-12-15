import { baseApi } from './baseApi';
import type { ParticipantPage } from '../types';
export type ParticipantFilters = {
    search: string;
    region: string;
    age: string;
    method?: string;
    page: number;
    pageSize?: number;
    demoError?: boolean;
};
export const participantsApi = baseApi.injectEndpoints({ endpoints: build => ({
        getParticipants: build.query<ParticipantPage, ParticipantFilters>({ query: filters => ({ url: 'participants', params: filters }) }),
    }) });
export const { useGetParticipantsQuery } = participantsApi;
