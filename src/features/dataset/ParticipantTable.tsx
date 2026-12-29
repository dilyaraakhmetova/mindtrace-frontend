import { ActionIcon, Badge, Table, Text, Tooltip } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { Profiler } from 'react';
import type { ParticipantRow } from '../../shared/types';
import { recordTableCommit } from './recordTableCommit';

type TableProps = { rows: ParticipantRow[]; rounds: number; onOpen: (id: string) => void };
const columns = ['Participant', 'Age', 'Region', 'Observed rounds', 'Latest score', 'Latest method', ''];

function ParticipantTableRow({ row, rounds, onOpen }: Omit<TableProps, 'rows'> & { row: ParticipantRow }) {
    return <Table.Tr data-participant-row>
        <Table.Td><Text fw={700} size="sm">{row.id}</Text></Table.Td>
        <Table.Td>{row.ageGroup}</Table.Td>
        <Table.Td>{row.region}</Table.Td>
        <Table.Td>{row.observedRounds} / {rounds}</Table.Td>
        <Table.Td>{row.latestScore ?? <Text span c="dimmed">Missing</Text>}</Table.Td>
        <Table.Td>{row.latestMethod === 'No use'
            ? <Badge color="gray" variant="light">No use</Badge>
            : row.latestMethod ?? <Text span c="dimmed">Missing</Text>}</Table.Td>
        <Table.Td>
            <Tooltip label={`Open ${row.id} trajectory`}>
                <ActionIcon aria-label={`Open ${row.id} trajectory`} variant="subtle" color="teal" onClick={() => onOpen(row.id)}>
                    <IconArrowRight size={18}/>
                </ActionIcon>
            </Tooltip>
        </Table.Td>
    </Table.Tr>;
}

export function ParticipantTable({ rows, rounds, onOpen }: TableProps) {
    return <div className="participant-scroll" data-testid="participant-scroll" tabIndex={0} aria-label="Participant directory">
        <Table stickyHeader highlightOnHover className="participant-table" aria-label="Participant records">
            <Table.Thead><Table.Tr>{columns.map(label => <Table.Th key={label}>{label || <span className="sr-only">Action</span>}</Table.Th>)}</Table.Tr></Table.Thead>
            <Table.Tbody>
                <Profiler id="Participant rows" onRender={recordTableCommit}>
                    {rows.map(row => <ParticipantTableRow key={row.id} row={row} rounds={rounds} onOpen={onOpen}/>)}
                </Profiler>
            </Table.Tbody>
        </Table>
    </div>;
}
