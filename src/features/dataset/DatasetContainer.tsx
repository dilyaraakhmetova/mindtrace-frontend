import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { selectParticipant, useAppDispatch } from '../../app/store';
import { DatasetPresenter } from './DatasetPresenter';
import { useGetParticipantsQuery } from '../../shared/api/participantsApi';
import { useGetSummaryQuery, type DatasetFilters } from './datasetApi';
export function DatasetContainer() {
    const [filters, setFilters] = useState<DatasetFilters>({ search: '', region: 'all', age: 'all', method: 'all', page: 1 });
    const [demoError, setDemoError] = useState(false);
    const summary = useGetSummaryQuery({ demoError });
    const page = useGetParticipantsQuery({ ...filters, demoError });
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const updateFilters = (patch: Partial<DatasetFilters>) => setFilters(current => ({ ...current, ...patch, page: patch.page ?? 1 }));
    const retry = () => { setDemoError(false); summary.refetch(); page.refetch(); };
    return <DatasetPresenter summary={summary.data} page={page.data} loading={summary.isLoading || page.isLoading || page.isFetching} error={summary.isError || page.isError} filters={filters} onFiltersChange={updateFilters} onOpenParticipant={id => { dispatch(selectParticipant(id)); navigate('/trajectories'); }} onDemoError={() => setDemoError(true)} onRetry={retry}/>;
}
