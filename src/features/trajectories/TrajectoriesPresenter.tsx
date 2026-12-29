import { Badge, Box, Button, Card, Group, Select, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core';
import { IconArrowRight, IconTestPipe } from '@tabler/icons-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageHeading } from '../../shared/components/PageHeading';
import { EmptyState, ErrorState, LoadingState } from '../../shared/components/States';
import type { MethodValue, Trajectory } from '../../shared/types';
type Props = {
    id: string;
    ids: string[];
    data?: Trajectory;
    loading: boolean;
    error: boolean;
    onSelect: (id: string) => void;
    onDemoError: () => void;
    onRetry: () => void;
};
const displayMethod = (method: MethodValue) => method === null ? <Badge color="gray" variant="outline">Missing</Badge> : method === 'No use' ? <Badge color="gray" variant="light">No use</Badge> : <Badge color="teal" variant="light">{method}</Badge>;
export function TrajectoriesPresenter({ id, ids, data, loading, error, onSelect, onDemoError, onRetry }: Props) {
    const rounds = data?.participant.rounds ?? [];
    return <><PageHeading eyebrow="02 / HEALTH TRAJECTORIES" title="Follow the trajectory" description="View mental health scores and recorded method responses across five study rounds." badge="Explore dataset"/>
    <Card withBorder className="panel-card" mb={24}><Group justify="space-between" align="end"><Select label="Participant" description="Selected ID is shared across feature modules" data={ids} limit={25} value={id} onChange={v => v && onSelect(v)} searchable w={{ base: '100%', sm: 260 }}/><Button size="xs" variant="subtle" color="gray" leftSection={<IconTestPipe size={14}/>} onClick={onDemoError}>Test error</Button></Group></Card>
    {error ? <ErrorState onRetry={onRetry}/> : loading || !data ? <LoadingState label={`Loading ${id}…`}/> : <>
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md" mb={24}>
        {[[data.observedScores, 'Scores observed', '/ 5 rounds'], [data.observedMethods, 'Methods recorded', '/ 5 rounds'], [data.observedChanges, 'Observed changes', 'adjacent rounds']].map(([value, label, detail]) => <Card key={label} withBorder className="stat-card"><Text className="stat-value">{value}</Text><Text size="xs" fw={600} c="dimmed">{label} <Text span fw={400}>{detail}</Text></Text></Card>)}
      </SimpleGrid>
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        <Card withBorder className="panel-card"><Group justify="space-between" mb="lg"><Box><Title order={3}>Mental health score</Title><Text size="xs" c="dimmed" mt={4}>Recorded scores only · 0–100 scale</Text></Box><Badge color="teal" variant="light">{id}</Badge></Group>
          {data.observedScores ? <Box h={300}><ResponsiveContainer width="100%" height="100%"><LineChart data={rounds} margin={{ top: 16, right: 18, left: -18, bottom: 8 }}><CartesianGrid stroke="#edf0ef" vertical={false}/><XAxis dataKey="round" tickFormatter={n => `R${n}`} tickLine={false} axisLine={false} tick={{ fill: '#78837f', fontSize: 12 }}/><YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: '#78837f', fontSize: 12 }}/><Tooltip formatter={(value) => [value, 'Score']} labelFormatter={n => `Round ${n}`}/><Line type="linear" dataKey="mentalHealthScore" stroke="#0c8874" strokeWidth={3} dot={{ r: 5, fill: '#0c8874', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 7 }} connectNulls={false}/></LineChart></ResponsiveContainer></Box> : <EmptyState title="No scores recorded" description="All five score values are missing for this synthetic participant."/>}
        </Card>
        <Card withBorder className="panel-card"><Title order={3}>Method by round</Title><Text size="xs" c="dimmed" mt={4} mb="lg">Missing is unrecorded; No use is a recorded answer.</Text>
          <Table verticalSpacing="md"><Table.Thead><Table.Tr><Table.Th>ROUND</Table.Th><Table.Th>METHOD RESPONSE</Table.Th><Table.Th>SCORE</Table.Th></Table.Tr></Table.Thead><Table.Tbody>{rounds.map(r => <Table.Tr key={r.round}><Table.Td><Text fw={700}>R{r.round}</Text></Table.Td><Table.Td>{displayMethod(r.method)}</Table.Td><Table.Td>{r.mentalHealthScore ?? <Text span c="dimmed">Missing</Text>}</Table.Td></Table.Tr>)}</Table.Tbody></Table>
        </Card>
      </SimpleGrid>
      <Card withBorder className="note-card" mt="lg"><Stack gap={6}><Group gap="xs"><IconArrowRight size={16} color="var(--mantine-color-teal-7)"/><Text fw={700} size="sm">How changes are counted</Text></Group><Text size="sm" c="dimmed">A change is counted only when two adjacent rounds both have a recorded method and their responses differ. A missing round does not imply a change. “No use” is a valid recorded response.</Text></Stack></Card>
    </>}
  </>;
}
