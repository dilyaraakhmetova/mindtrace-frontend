import { Card, SimpleGrid, Text, Title, Box } from '@mantine/core';
import { lazy, Suspense } from 'react';
const RoundScoreChart = lazy(() => import('./RoundScoreChart'));
import type { Dashboard } from '../../shared/types/workspace';
export function DashboardPresenter({ data, participant }: {
    data: Dashboard;
    participant: boolean;
}) { return <><Text c="dimmed">{participant ? 'Your synthetic study record' : 'Synthetic cohort overview'} · Scores are illustrative, not clinical results.</Text><SimpleGrid cols={{ base: 1, sm: 4 }}>{[[data.participants, 'Participants'], [data.observations, 'Scores recorded'], [data.tasks, 'Tasks'], [data.completed, 'Completed tasks']].map(([v, l]) => <Card key={l} withBorder className="stat-card"><Text className="stat-value">{v}</Text><Text c="dimmed">{l}</Text></Card>)}</SimpleGrid><Card withBorder><Title order={3}>{participant ? 'Your score by round' : 'Mean recorded score by round'}</Title><Text size="sm" c="dimmed">Missing scores are excluded from means.</Text><Suspense fallback={<Box h={300} role="status">Loading chart…</Box>}><RoundScoreChart rounds={data.rounds}/></Suspense></Card></>; }
