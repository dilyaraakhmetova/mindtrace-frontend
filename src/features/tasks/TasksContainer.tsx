import { useTasksQuery, useAddTaskMutation, useUpdateTaskMutation } from './tasksApi';
import { useUsersQuery } from '../../shared/api/usersApi';
import { useAppSelector } from '../../app/store';
import { useDemoRequest } from '../../shared/hooks/useDemoRequest';
import { RequestPanel } from '../../shared/components/RequestPanel';
import { TasksPresenter } from './TasksPresenter';
export function TasksContainer() { const canCreate = useAppSelector(s => s.session.user?.role !== 'participant'); const demo = useDemoRequest(); const q = useTasksQuery(demo.demoError); const users = useUsersQuery(false, { skip: !canCreate }); const [add, a] = useAddTaskMutation(); const [update, u] = useUpdateTaskMutation(); return <RequestPanel title="Study tasks" loading={q.isLoading || users.isLoading} error={q.isError || users.isError} onRetry={() => { demo.retry(q.refetch); if (canCreate)
    users.refetch(); }} onError={demo.simulateError}>{q.data && <TasksPresenter tasks={q.data} users={users.data ?? []} canCreate={canCreate} busy={a.isLoading || u.isLoading} error={a.isError || u.isError} onAdd={async (body) => { try {
    await add(body).unwrap();
    return true;
}
catch {
    return false;
} }} onStatus={(id, status) => { update({ id, status }); }}/>}</RequestPanel>; }
