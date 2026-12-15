import { baseApi } from '../../shared/api/baseApi';
import type { DatasetSummary } from '../../shared/types';
export type { ParticipantFilters as DatasetFilters } from '../../shared/api/participantsApi';
export const datasetApi = baseApi.injectEndpoints({ endpoints: build => ({
        getSummary: build.query<DatasetSummary, {
            demoError?: boolean;
        }>({ query: ({ demoError }) => `dataset/summary${demoError ? '?demoError=1' : ''}` }),
    }) });
export const { useGetSummaryQuery } = datasetApi;
