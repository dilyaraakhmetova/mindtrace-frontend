import { useState } from 'react';
import type { Metric } from '../../shared/types';
import { ModelsPresenter } from './ModelsPresenter';
import { useGetModelComparisonQuery } from './modelsApi';
export function ModelsContainer() {
    const [metric, setMetric] = useState<Metric>('mae');
    const [demoError, setDemoError] = useState(false);
    const query = useGetModelComparisonQuery({ demoError });
    return <ModelsPresenter data={query.data} metric={metric} onMetricChange={setMetric} loading={query.isLoading || query.isFetching} error={query.isError} onDemoError={() => setDemoError(true)} onRetry={() => { setDemoError(false); query.refetch(); }}/>;
}
