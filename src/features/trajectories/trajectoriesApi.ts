import { baseApi } from '../../shared/api/baseApi';
import type { Trajectory } from '../../shared/types';
export const trajectoriesApi = baseApi.injectEndpoints({ endpoints: build => ({
        getTrajectory: build.query<Trajectory, {
            id: string;
            demoError?: boolean;
        }>({ query: ({ id, demoError }) => `participants/${encodeURIComponent(id)}/trajectory${demoError ? '?demoError=1' : ''}` }),
    }) });
export const { useGetTrajectoryQuery } = trajectoriesApi;
