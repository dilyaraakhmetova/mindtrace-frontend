import { useState } from 'react';
import { Alert, Button, Card, Group, Select, Stack, TextInput, Text, Badge } from '@mantine/core';
import type { Task, User } from '../../shared/types/workspace';
import { EmptyState } from '../../shared/components/States';
export function TasksPresenter({ tasks, users, canCreate, busy, error, onAdd, onStatus }: {
    tasks: Task[];
    users: User[];
    canCreate: boolean;
    busy: boolean;
    error: boolean;
    onAdd: (body: Pick<Task, 'title' | 'assigneeId' | 'dueDate'>) => Promise<boolean>;
    onStatus: (id: string, status: Task['status']) => void;
}) {
    const [title, setTitle] = useState('');
    const [assigneeId, setAssignee] = useState<string | null>(null);
    const [dueDate, setDate] = useState('');
    const [filter, setFilter] = useState('All');
    const visible = tasks.filter(t => filter === 'All' || t.status === filter);
    return <Stack>{canCreate && <Card withBorder><form onSubmit={async (e) => { e.preventDefault(); if (assigneeId && await onAdd({ title, assigneeId, dueDate }))
        setTitle(''); }}><Stack><Text fw={700}>Create study task</Text><TextInput label="Task title" required maxLength={120} value={title} onChange={e => setTitle(e.currentTarget.value)}/><Group grow><Select label="Assign to" required data={users.map(u => ({ value: u.id, label: `${u.name} (${u.role})` }))} value={assigneeId} onChange={setAssignee}/><TextInput label="Due date" placeholder="YYYY-MM-DD" pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}" required value={dueDate} onChange={e => setDate(e.currentTarget.value)}/></Group><Button type="submit" loading={busy} disabled={!title.trim() || !assigneeId || !dueDate}>Create task</Button></Stack></form></Card>}{error && <Alert color="red">Could not save the task. Check the values and retry.</Alert>}<Select label="Status filter" value={filter} onChange={v => setFilter(v ?? 'All')} data={['All', 'Todo', 'In progress', 'Done']}/>{visible.length ? visible.map(t => <Card withBorder key={t.id}><Group justify="space-between"><Stack gap={4}><Text fw={700}>{t.title}</Text><Text size="sm" c="dimmed">Due {t.dueDate} · {users.find(u => u.id === t.assigneeId)?.name ?? 'Assigned to you'}</Text><Badge>{t.status}</Badge></Stack><Select aria-label={`Status for ${t.title}`} data={['Todo', 'In progress', 'Done']} value={t.status} disabled={busy} onChange={v => v && onStatus(t.id, v as Task['status'])}/></Group></Card>) : <EmptyState title="No tasks" description="No tasks match the current status filter."/>}</Stack>;
}
