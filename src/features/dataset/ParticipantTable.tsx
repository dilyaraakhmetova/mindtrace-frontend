import { ActionIcon, Badge, Table, Text, Tooltip } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { memo, Profiler, useLayoutEffect, useRef, useState } from 'react';
import type { ParticipantRow } from '../../shared/types';
import { recordTableCommit } from './recordTableCommit';

type TableProps = { rows: ParticipantRow[]; rounds: number; onOpen: (id: string) => void };
const columns = ['Participant', 'Age', 'Region', 'Observed rounds', 'Latest score', 'Latest method', ''];

const ParticipantTableRow = memo(function ParticipantTableRow({ row, rounds, onOpen, index }: Omit<TableProps, 'rows'> & { row: ParticipantRow; index: number }) {
    return <Table.Tr data-participant-row aria-rowindex={index + 2}>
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
});

export function ParticipantTable({ rows, rounds, onOpen }: TableProps) {
    const rowHeight = 48;
    const viewportRows = 10;
    const overscan = 5;
    const scrollRef = useRef<HTMLDivElement>(null);
    const [first, setFirst] = useState(0);
    useLayoutEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        setFirst(0);
    }, [rows]);
    const start = Math.max(0, Math.min(first, rows.length - viewportRows) - overscan);
    const end = Math.min(rows.length, start + viewportRows + 2 * overscan);
    const spacer = (height: number) => height > 0 && <Table.Tr aria-hidden="true" className="participant-spacer">
        <Table.Td colSpan={columns.length} style={{ height }}/>
    </Table.Tr>;

    return <div ref={scrollRef} className="participant-scroll" data-testid="participant-scroll" tabIndex={0}
        aria-label="Participant directory" onScroll={event => setFirst(Math.floor(event.currentTarget.scrollTop / rowHeight))}>
        <Table stickyHeader highlightOnHover className="participant-table" aria-label="Participant records" aria-rowcount={rows.length + 1}>
            <Table.Thead><Table.Tr>{columns.map(label => <Table.Th key={label}>{label || <span className="sr-only">Action</span>}</Table.Th>)}</Table.Tr></Table.Thead>
            <Table.Tbody>
                {spacer(start * rowHeight)}
                <Profiler id="Participant rows" onRender={recordTableCommit}>
                    {rows.slice(start, end).map((row, offset) =>
                        <ParticipantTableRow key={row.id} row={row} rounds={rounds} onOpen={onOpen} index={start + offset}/>
                    )}
                </Profiler>
                {spacer((rows.length - end) * rowHeight)}
            </Table.Tbody>
        </Table>
    </div>;
}
