import { useUsersQuery, useUpdateRoleMutation } from '../../shared/api/usersApi';
import { useAppSelector } from '../../app/store';
import { useDemoRequest } from '../../shared/hooks/useDemoRequest';
import { RequestPanel } from '../../shared/components/RequestPanel';
import { UsersPresenter } from './UsersPresenter';
export function UsersContainer() { const demo = useDemoRequest(); const q = useUsersQuery(demo.demoError); const [update, u] = useUpdateRoleMutation(); const id = useAppSelector(s => s.session.user!.id); return <RequestPanel title="Users and roles" loading={q.isLoading} error={q.isError} onError={demo.simulateError} onRetry={() => demo.retry(q.refetch)}>{q.data && <UsersPresenter users={q.data} currentId={id} busy={u.isLoading} error={u.isError} onRole={(id, role) => { update({ id, role }); }}/>}</RequestPanel>; }
