import { Alert, Card, Group, Select, Stack, Text } from '@mantine/core';
import type { User, Role } from '../../shared/types/workspace';
export function UsersPresenter({ users, currentId, busy, error, onRole }: {
    users: User[];
    currentId: string;
    busy: boolean;
    error: boolean;
    onRole: (id: string, role: Role) => void;
}) { return <Stack><Text c="dimmed">Demo role administration. Your own role cannot be changed. Participant access requires a linked study ID.</Text>{error && <Alert color="red">Role could not be updated. Retry with an allowed role.</Alert>}{users.map(u => <Card key={u.id} withBorder><Group justify="space-between"><Stack gap={3}><Text fw={700}>{u.name}</Text><Text size="sm">{u.email}</Text><Text size="xs" c="dimmed">{u.participantId ?? 'No participant record'}</Text></Stack><Select aria-label={`Role for ${u.name}`} value={u.role} disabled={busy || u.id === currentId} data={['researcher', 'admin', ...(u.participantId ? ['participant'] : [])]} onChange={v => v && onRole(u.id, v as Role)}/></Group></Card>)}</Stack>; }
