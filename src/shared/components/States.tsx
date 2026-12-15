import { Alert, Button, Center, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { IconAlertCircle, IconDatabaseOff, IconRefresh } from '@tabler/icons-react';
export function LoadingState({ label = 'Loading data…' }: {
    label?: string;
}) {
    return <Paper className="state-card"><Center><Stack align="center" gap="sm"><Loader color="teal" size="sm"/><Text c="dimmed" size="sm">{label}</Text></Stack></Center></Paper>;
}
export function ErrorState({ onRetry }: {
    onRetry: () => void;
}) {
    return <Alert icon={<IconAlertCircle size={18}/>} color="red" title="We couldn't load this view" variant="light"><Stack gap="sm"><Text size="sm">The demo request failed. Try again to return to the data.</Text><Button size="xs" color="red" leftSection={<IconRefresh size={14}/>} onClick={onRetry}>Retry</Button></Stack></Alert>;
}
export function EmptyState({ title = 'No results', description = 'Try another search or clear the filters.' }: {
    title?: string;
    description?: string;
}) {
    return <Paper className="state-card"><Center><Stack align="center" gap="xs"><IconDatabaseOff size={28} color="var(--mantine-color-gray-5)"/><Title order={4}>{title}</Title><Text c="dimmed" size="sm">{description}</Text></Stack></Center></Paper>;
}
