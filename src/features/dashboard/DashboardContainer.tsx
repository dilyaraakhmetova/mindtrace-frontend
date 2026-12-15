import { useDashboardQuery } from './dashboardApi';
import { useDemoRequest } from '../../shared/hooks/useDemoRequest';
import { RequestPanel } from '../../shared/components/RequestPanel';
import { useAppSelector } from '../../app/store';
import { DashboardPresenter } from './DashboardPresenter';
export function DashboardContainer() { const demo = useDemoRequest(); const q = useDashboardQuery(demo.demoError); const participant = useAppSelector(s => s.session.user?.role === 'participant'); return <RequestPanel title="Dashboard" loading={q.isLoading} error={q.isError} onRetry={() => demo.retry(q.refetch)} onError={demo.simulateError}>{q.data && <DashboardPresenter data={q.data} participant={participant}/>}</RequestPanel>; }
