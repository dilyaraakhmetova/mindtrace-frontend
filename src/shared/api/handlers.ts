import { accessError, currentUser, workspaceHandlers } from './workspaceMock';
import { http, HttpResponse, delay } from 'msw';
import { comparison, getTrajectory, participants } from '../data/synthetic';
import type { DatasetSummary, MethodValue, ParticipantPage, ParticipantRow } from '../types';
const rowOf = (p: typeof participants[number]): ParticipantRow => ({
    id: p.id, ageGroup: p.ageGroup, region: p.region,
    observedRounds: p.rounds.filter(r => r.mentalHealthScore !== null || r.method !== null).length,
    latestScore: [...p.rounds].reverse().find(r => r.mentalHealthScore !== null)?.mentalHealthScore ?? null,
    latestMethod: ([...p.rounds].reverse().find(r => r.method !== null)?.method ?? null) as MethodValue,
});
const maybeFail = (url: URL) => url.searchParams.get('demoError') === '1';
export const handlers = [
    ...workspaceHandlers,
    http.get('/api/dataset/summary', async ({ request }) => {
        const denied = accessError(['researcher', 'admin']);
        if (denied)
            return denied;
        await delay(280);
        if (maybeFail(new URL(request.url)))
            return HttpResponse.json({ message: 'Demo request failed' }, { status: 503 });
        const summary: DatasetSummary = {
            participantCount: participants.length,
            observationCount: participants.reduce((n, p) => n + p.rounds.filter(r => r.mentalHealthScore !== null || r.method !== null).length, 0),
            scoreCount: participants.reduce((n, p) => n + p.rounds.filter(r => r.mentalHealthScore !== null).length, 0),
            methodCount: participants.reduce((n, p) => n + p.rounds.filter(r => r.method !== null).length, 0),
            rounds: 5,
            note: 'Synthetic teaching data. Scores and method histories are invented.',
        };
        return HttpResponse.json(summary);
    }),
    http.get('/api/participants', async ({ request }) => {
        const denied = accessError(['researcher', 'admin']);
        if (denied)
            return denied;
        await delay(360);
        const url = new URL(request.url);
        if (maybeFail(url))
            return HttpResponse.json({ message: 'Demo request failed' }, { status: 503 });
        const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
        const region = url.searchParams.get('region') ?? 'all';
        const age = url.searchParams.get('age') ?? 'all';
        const method = url.searchParams.get('method') ?? 'all';
        const page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = Math.min(2000, Math.max(1, Number(url.searchParams.get('pageSize') || 10)));
        const rows = participants.map(rowOf).filter(p => p.id.toLowerCase().includes(search) && (region === 'all' || p.region === region) && (age === 'all' || p.ageGroup === age) && (method === 'all' || (method === 'missing' ? p.latestMethod === null : p.latestMethod === method)));
        const result: ParticipantPage = { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, page, pageSize };
        return HttpResponse.json(result);
    }),
    http.get('/api/participants/:id/trajectory', async ({ params, request }) => {
        const denied = accessError();
        if (denied)
            return denied;
        if (currentUser()!.role === 'participant' && currentUser()!.participantId !== params.id)
            return HttpResponse.json({}, { status: 403 });
        await delay(380);
        if (maybeFail(new URL(request.url)))
            return HttpResponse.json({ message: 'Demo request failed' }, { status: 503 });
        const participant = participants.find(p => p.id === params.id);
        return participant ? HttpResponse.json(getTrajectory(participant)) : HttpResponse.json({ message: 'Participant not found' }, { status: 404 });
    }),
    http.get('/api/models/comparison', async ({ request }) => {
        const denied = accessError(['researcher', 'admin']);
        if (denied)
            return denied;
        await delay(330);
        if (maybeFail(new URL(request.url)))
            return HttpResponse.json({ message: 'Demo request failed' }, { status: 503 });
        return HttpResponse.json(comparison);
    }),
];
