import type { ReactNode } from 'react';
import { Button, Group, Stack, Text } from '@mantine/core';
import { LoadingState, ErrorState } from './States';
export function RequestPanel({ title, loading, error, onRetry, onError, children }: {
    title: string;
    loading: boolean;
    error: boolean;
    onRetry: () => void;
    onError: () => void;
    children: ReactNode;
}) {
    return <Stack><Group justify="space-between"><Text component="h1" className="page-title">{title}</Text><Button variant="subtle" color="gray" size="xs" onClick={onError}>Test error</Button></Group>{error ? <ErrorState onRetry={onRetry}/> : loading ? <LoadingState /> : children}</Stack>;
}
