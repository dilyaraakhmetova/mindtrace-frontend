import { baseApi } from '../../shared/api/baseApi';
import type { ModelComparison } from '../../shared/types';
export const modelsApi = baseApi.injectEndpoints({ endpoints: build => ({
        getModelComparison: build.query<ModelComparison, {
            demoError?: boolean;
        }>({ query: ({ demoError }) => `models/comparison${demoError ? '?demoError=1' : ''}` }),
    }) });
export const { useGetModelComparisonQuery } = modelsApi;
