import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { selectParticipant, useAppDispatch } from '../../app/store';
import { filterParticipants } from './filterParticipants';
import { DatasetPresenter } from './DatasetPresenter';
import { useGetParticipantsQuery } from '../../shared/api/participantsApi';
import { useGetSummaryQuery, type DatasetFilters } from './datasetApi';
export function DatasetContainer() {
    const [filters, setFilters] = useState<DatasetFilters>({ search: '', region: 'all', age: 'all', method: 'all', page: 1 });
    const [demoError, setDemoError] = useState(false);
    const summary = useGetSummaryQuery({ demoError });
    const page = useGetParticipantsQuery({ search: '', region: 'all', age: 'all', page: 1, pageSize: 2000, demoError });
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const updateFilters = (patch: Partial<DatasetFilters>) => setFilters(current => ({ ...current, ...patch, page: patch.page ?? 1 }));
    const rows = filterParticipants(page.data?.rows ?? [], filters);
    const result = page.data && { ...page.data, rows, total: rows.length };
    const retry = () => { setDemoError(false); summary.refetch(); page.refetch(); };
    return <DatasetPresenter summary={summary.data} page={result} loading={summary.isLoading || page.isLoading || page.isFetching} error={summary.isError || page.isError} filters={filters} onFiltersChange={updateFilters} onOpenParticipant={id => { dispatch(selectParticipant(id)); navigate('/trajectories'); }} onDemoError={() => setDemoError(true)} onRetry={retry}/>;
}
