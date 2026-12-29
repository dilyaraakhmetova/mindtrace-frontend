import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { selectParticipant, useAppDispatch } from '../../app/store';
import { filterParticipants } from './filterParticipants';
import { DatasetPresenter } from './DatasetPresenter';
import { useGetParticipantsQuery } from '../../shared/api/participantsApi';
import { useGetSummaryQuery, type DatasetFilters } from './datasetApi';
const emptyRows: NonNullable<ReturnType<typeof useGetParticipantsQuery>['data']>['rows'] = [];

export function DatasetContainer() {
    const [filters, setFilters] = useState<DatasetFilters>({ search: '', region: 'all', age: 'all', method: 'all', page: 1 });
    const [demoError, setDemoError] = useState(false);
    const summary = useGetSummaryQuery({ demoError });
    const page = useGetParticipantsQuery({ search: '', region: 'all', age: 'all', page: 1, pageSize: 2000, demoError });
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const updateFilters = useCallback((patch: Partial<DatasetFilters>) => {
        setFilters(current => ({ ...current, ...patch, page: 1 }));
    }, []);
    const openParticipant = useCallback((id: string) => {
        dispatch(selectParticipant(id));
        navigate('/trajectories');
    }, [dispatch, navigate]);
    const source = page.data?.rows ?? emptyRows;
    const rows = useMemo(() => filterParticipants(source, filters), [source, filters]);
    const result = page.data && { ...page.data, rows, total: rows.length };
    const retry = () => { setDemoError(false); summary.refetch(); page.refetch(); };
    return <DatasetPresenter summary={summary.data} page={result} loading={summary.isLoading || page.isLoading || page.isFetching} error={summary.isError || page.isError} filters={filters} onFiltersChange={updateFilters} onOpenParticipant={openParticipant} onDemoError={() => setDemoError(true)} onRetry={retry}/>;
}
