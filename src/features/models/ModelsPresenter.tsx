import { Badge, Box, Button, Card, Group, SegmentedControl, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core';
import { IconArrowDownRight, IconArrowUpRight, IconTestPipe } from '@tabler/icons-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageHeading } from '../../shared/components/PageHeading';
import { ErrorState, LoadingState } from '../../shared/components/States';
import type { Metric, ModelComparison } from '../../shared/types';
type Props = {
    data?: ModelComparison;
    metric: Metric;
    onMetricChange: (metric: Metric) => void;
    loading: boolean;
    error: boolean;
    onDemoError: () => void;
    onRetry: () => void;
};
const labels: Record<Metric, string> = { mae: 'MAE', rmse: 'RMSE', r2: 'R²' };
const descriptions: Record<Metric, string> = { mae: 'Mean absolute error · lower is better', rmse: 'Root mean squared error · lower is better', r2: 'Explained variance · higher is better' };
export function ModelsPresenter({ data, metric, onMetricChange, loading, error, onDemoError, onRetry }: Props) {
    const m3 = data?.models.find(m => m.id === 'M3');
    const m4 = data?.models.find(m => m.id === 'M4');
    const delta = m3 && m4 ? m4[metric] - m3[metric] : 0;
    const improvement = metric === 'r2' ? delta : -delta;
    return <><PageHeading eyebrow="03 / MODEL COMPARISON" title="Compare feature sets" description="See how four nested, illustrative model configurations differ across evaluation metrics."/>
    {error ? <ErrorState onRetry={onRetry}/> : loading || !data ? <LoadingState label="Loading illustrative model results…"/> : <>
      <SimpleGrid cols={{ base: 1, lg: 3 }} spacing="lg" mb={24}>
        <Card withBorder className="panel-card" style={{ gridColumn: 'span 2' }}><Group justify="space-between" align="start" mb="lg"><Box><Title order={3}>Performance overview</Title><Text size="xs" c="dimmed" mt={4}>{descriptions[metric]}</Text></Box><SegmentedControl size="xs" value={metric} onChange={v => onMetricChange(v as Metric)} data={[{ value: 'mae', label: 'MAE' }, { value: 'rmse', label: 'RMSE' }, { value: 'r2', label: 'R²' }]}/></Group><Box h={270}><ResponsiveContainer width="100%" height="100%"><BarChart data={data.models} margin={{ top: 10, right: 18, left: -18, bottom: 5 }}><CartesianGrid stroke="#edf0ef" vertical={false}/><XAxis dataKey="id" axisLine={false} tickLine={false} tick={{ fill: '#687773', fontSize: 12 }}/><YAxis domain={metric === 'r2' ? [0, 0.6] : [0, 'auto']} axisLine={false} tickLine={false} tick={{ fill: '#687773', fontSize: 12 }}/><Tooltip formatter={(v) => [v, labels[metric]]}/><Bar dataKey={metric} fill="#0c8874" radius={[6, 6, 0, 0]} maxBarSize={72}/></BarChart></ResponsiveContainer></Box></Card>
        <Card withBorder className="delta-card"><Text className="eyebrow">M3 → M4</Text><Title order={3} mt="md">Incremental change</Title><Text c="dimmed" size="sm" mt={5}>With previous method and observed method change added</Text><Group align="center" gap="sm" mt={30}>{improvement >= 0 ? <IconArrowDownRight size={25}/> : <IconArrowUpRight size={25}/>}<Text className="delta-value">{delta > 0 ? '+' : ''}{delta.toFixed(2)}</Text></Group><Text size="sm" fw={600}>{labels[metric]} points</Text><Badge color="teal" variant="light" mt="lg">{improvement >= 0 ? 'Illustrative improvement' : 'Illustrative decline'}</Badge></Card>
      </SimpleGrid>
      <Card withBorder className="panel-card"><Group justify="space-between" mb="lg"><Box><Title order={3}>Nested feature sets</Title><Text size="xs" c="dimmed" mt={4}>Each model includes all features from the previous row.</Text></Box><Button size="xs" variant="subtle" color="gray" leftSection={<IconTestPipe size={14}/>} onClick={onDemoError}>Test error</Button></Group>
        <Box className="table-scroll"><Table verticalSpacing="lg" horizontalSpacing="md"><Table.Thead><Table.Tr><Table.Th>MODEL</Table.Th><Table.Th>FEATURES ADDED AT THIS STEP</Table.Th><Table.Th>MAE ↓</Table.Th><Table.Th>RMSE ↓</Table.Th><Table.Th>R² ↑</Table.Th></Table.Tr></Table.Thead><Table.Tbody>{data.models.map((model, i) => <Table.Tr key={model.id}><Table.Td><Group gap="xs"><Badge color={model.id === 'M4' ? 'teal' : 'gray'} variant={model.id === 'M4' ? 'filled' : 'light'}>{model.id}</Badge><Text fw={600} size="sm">{model.label}</Text></Group></Table.Td><Table.Td><Stack gap={3}>{model.features.slice(i ? data.models[i - 1].features.length : 0).map(f => <Text key={f} size="sm">+ {f}</Text>)}</Stack></Table.Td><Table.Td fw={metric === 'mae' ? 800 : 400}>{model.mae.toFixed(1)}</Table.Td><Table.Td fw={metric === 'rmse' ? 800 : 400}>{model.rmse.toFixed(1)}</Table.Td><Table.Td fw={metric === 'r2' ? 800 : 400}>{model.r2.toFixed(2)}</Table.Td></Table.Tr>)}</Table.Tbody></Table></Box>
      </Card><Card withBorder className="note-card" mt="lg"><Text size="sm" fw={700}>Interpretation note</Text><Text size="sm" c="dimmed" mt={5}>{data.note} The target is {data.target.toLowerCase()}; the table shows feature-set structure, not causal effects.</Text></Card>
    </>}
  </>;
}
