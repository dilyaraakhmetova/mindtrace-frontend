import { useNoticesQuery, useReadNoticeMutation } from './notificationsApi';
import { useDemoRequest } from '../../shared/hooks/useDemoRequest';
import { RequestPanel } from '../../shared/components/RequestPanel';
import { NotificationsPresenter } from './NotificationsPresenter';
export function NotificationsContainer() { const demo = useDemoRequest(); const q = useNoticesQuery(demo.demoError); const [read, r] = useReadNoticeMutation(); return <RequestPanel title="Notifications" loading={q.isLoading} error={q.isError} onError={demo.simulateError} onRetry={() => demo.retry(q.refetch)}>{q.data && <NotificationsPresenter notices={q.data} busy={r.isLoading} error={r.isError} onRead={id => { read(id); }}/>}</RequestPanel>; }
