import { Alert, Badge, Button, Card, Group, Stack, Text } from '@mantine/core';
import type { Notice } from '../../shared/types/workspace';
import { EmptyState } from '../../shared/components/States';
export function NotificationsPresenter({ notices, busy, error, onRead }: {
    notices: Notice[];
    busy: boolean;
    error: boolean;
    onRead: (id: string) => void;
}) { return <Stack>{error && <Alert color="red">Could not mark the notification as read. Retry.</Alert>}{notices.length ? notices.map(n => <Card key={n.id} withBorder><Group justify="space-between"><Text>{n.title}</Text>{n.read ? <Badge color="gray">Read</Badge> : <Button size="xs" loading={busy} onClick={() => onRead(n.id)}>Mark as read</Button>}</Group></Card>) : <EmptyState title="No notifications" description="New task assignments will appear here."/>}</Stack>; }
