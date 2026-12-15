import { ActionIcon, Badge, Box, Button, Card, Group, Pagination, Select, SimpleGrid, Table, Text, TextInput, Title, Tooltip } from '@mantine/core';
import { IconArrowRight, IconSearch, IconTestPipe } from '@tabler/icons-react';
import { PageHeading } from '../../shared/components/PageHeading';
import { EmptyState, ErrorState, LoadingState } from '../../shared/components/States';
import type { DatasetSummary, MethodValue, ParticipantPage } from '../../shared/types';
import type { DatasetFilters } from './datasetApi';
type Props = {
    summary?: DatasetSummary;
    page?: ParticipantPage;
    loading: boolean;
    error: boolean;
    filters: DatasetFilters;
    onFiltersChange: (patch: Partial<DatasetFilters>) => void;
    onOpenParticipant: (id: string) => void;
    onDemoError: () => void;
    onRetry: () => void;
};
const methodText = (m: MethodValue) => m === null ? <Text span c="dimmed">Missing</Text> : m === 'No use' ? <Badge color="gray" variant="light">No use</Badge> : <Text span>{m}</Text>;
export function DatasetPresenter({ summary, page, loading, error, filters, onFiltersChange, onOpenParticipant, onDemoError, onRetry }: Props) {
    return <><PageHeading eyebrow="01 / DATASET EXPLORER" title="Explore the dataset" description="Inspect the cohort, find participant IDs, and move into an individual trajectory."/>
    {error ? <ErrorState onRetry={onRetry}/> : loading || !summary || !page ? <LoadingState label="Preparing the synthetic cohort…"/> : <>
      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md" mb={24}>
        {[[summary.participantCount, 'Participants'], [summary.observationCount, 'Observed rounds'], [summary.scoreCount, 'Scores recorded'], [summary.rounds, 'Study rounds']].map(([value, label]) => <Card key={label} className="stat-card" withBorder><Text className="stat-value">{value}</Text><Text c="dimmed" size="xs" fw={600}>{label}</Text></Card>)}
      </SimpleGrid>
      <Card withBorder className="panel-card" p={0}><Group justify="space-between" px="lg" py="md" className="panel-top"><Box><Title order={3}>Participant directory</Title><Text size="xs" c="dimmed" mt={3}>Search and filter {summary.participantCount} synthetic profiles</Text></Box><Tooltip label="Preview the error and retry state"><Button size="xs" variant="subtle" color="gray" leftSection={<IconTestPipe size={14}/>} onClick={onDemoError}>Test error</Button></Tooltip></Group>
        <Group px="lg" py="md" className="filters" grow align="end"><TextInput label="Participant ID" placeholder="Search MT-001" leftSection={<IconSearch size={16}/>} value={filters.search} onChange={e => onFiltersChange({ search: e.currentTarget.value })}/><Select label="Region" value={filters.region} onChange={v => onFiltersChange({ region: v ?? 'all' })} data={[{ value: 'all', label: 'All regions' }, ...['North', 'Central', 'South', 'West'].map(v => ({ value: v, label: v }))]}/><Select label="Age group" value={filters.age} onChange={v => onFiltersChange({ age: v ?? 'all' })} data={[{ value: 'all', label: 'All ages' }, ...['18–24', '25–34', '35–44'].map(v => ({ value: v, label: v }))]}/><Select label="Latest method" value={filters.method} onChange={v => onFiltersChange({ method: v ?? 'all' })} data={[{ value: 'all', label: 'All methods' }, ...['Pill', 'IUD', 'Implant', 'Injection', 'Condom', 'No use'].map(v => ({ value: v, label: v })), { value: 'missing', label: 'Missing' }]}/></Group>
        {page.rows.length ? <><Box className="table-scroll"><Table striped highlightOnHover verticalSpacing="md" horizontalSpacing="lg"><Table.Thead><Table.Tr><Table.Th>PARTICIPANT</Table.Th><Table.Th>AGE</Table.Th><Table.Th>REGION</Table.Th><Table.Th>OBSERVED ROUNDS</Table.Th><Table.Th>LATEST SCORE</Table.Th><Table.Th>LATEST METHOD</Table.Th><Table.Th></Table.Th></Table.Tr></Table.Thead><Table.Tbody>{page.rows.map(p => <Table.Tr key={p.id}><Table.Td><Text fw={700} size="sm">{p.id}</Text></Table.Td><Table.Td>{p.ageGroup}</Table.Td><Table.Td>{p.region}</Table.Td><Table.Td>{p.observedRounds} / {summary.rounds}</Table.Td><Table.Td>{p.latestScore ?? <Text span c="dimmed">Missing</Text>}</Table.Td><Table.Td>{methodText(p.latestMethod)}</Table.Td><Table.Td><Tooltip label={`Open ${p.id} trajectory`}><ActionIcon aria-label={`Open ${p.id} trajectory`} variant="subtle" color="teal" onClick={() => onOpenParticipant(p.id)}><IconArrowRight size={18}/></ActionIcon></Tooltip></Table.Td></Table.Tr>)}</Table.Tbody></Table></Box><Group justify="space-between" px="lg" py="md"><Text size="xs" c="dimmed">Showing {(page.page - 1) * page.pageSize + 1}–{Math.min(page.page * page.pageSize, page.total)} of {page.total}</Text><Pagination size="sm" total={Math.ceil(page.total / page.pageSize)} value={filters.page} onChange={value => onFiltersChange({ page: value })}/></Group></> : <Box p="lg"><EmptyState /></Box>}
      </Card>
      <Text size="xs" c="dimmed" mt="md">{summary.note} “Missing” means unrecorded; “No use” is a recorded method response.</Text>
    </>}
  </>;
}
