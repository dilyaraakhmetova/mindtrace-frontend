import type { ParticipantRow } from '../../shared/types';
import type { DatasetFilters } from './datasetApi';

export function filterParticipants(rows: ParticipantRow[], filters: DatasetFilters) {
    const search = filters.search.trim().toLowerCase();
    return rows.filter(row =>
        row.id.toLowerCase().includes(search)
        && (filters.region === 'all' || filters.region === row.region)
        && (filters.age === 'all' || filters.age === row.ageGroup)
        && (filters.method === 'all' || (filters.method === 'missing'
            ? row.latestMethod === null
            : filters.method === row.latestMethod))
    );
}
